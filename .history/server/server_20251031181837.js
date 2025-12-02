import express from "express";
import http from "http";
import { Server } from "socket.io";
import mongoose from "mongoose";
import dotenv from "dotenv";
import Redis from "ioredis";
import cors from "cors";
import cron from "node-cron";
import axios from "axios";

const SELF_URL = process.env.RENDER_SELF_URL;

dotenv.config();

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

// Socket.io setup
const io = new Server(server, {
  cors: {
    origin: "*", // allow all for dev
  },
});

// Utility: simple Redis-based lock (safe release via token)
const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

async function acquireLock(redisClient, key, { ttl = 2000, retryDelay = 50, attempts = 40 } = {}) {
  const token = `${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  for (let i = 0; i < attempts; i++) {
    const ok = await redisClient.set(key, token, "PX", ttl, "NX");
    if (ok) return token;
    await sleep(retryDelay);
  }
  return null;
}

async function releaseLock(redisClient, key, token) {
  // release only if token matches (atomic)
  const script = `if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end`;
  try {
    await redisClient.eval(script, 1, key, token);
  } catch (err) {
    console.error("Error releasing lock", err);
  }
}

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error(err));

// Redis setup
const redis = new Redis(process.env.REDIS_URL);

redis.on("connect", () => console.log("✅ Redis connected"));
redis.on("error", (err) => console.error("Redis error:", err));

// Handle socket connections
io.on("connection", (socket) => {
  console.log(`🟢 User connected: ${socket.id}`);
  socket.on("find_partner", async ({ username, interests }) => {
    try {
      let userInterests = [];
      if (Array.isArray(interests)) {
        userInterests = interests.map((i) => String(i).toLowerCase().trim()).filter(Boolean);
      } else if (typeof interests === "string") {
        userInterests = interests.toLowerCase().split(",").map((i) => i.trim()).filter(Boolean);
      }

      const lockKey = "lock:matching";
      const token = await acquireLock(redis, lockKey, { ttl: 2000, retryDelay: 50, attempts: 30 });
      if (!token) {
        // Couldn't acquire lock in time — fall back to enqueueing to avoid blocking
  console.warn(`Could not acquire matching lock for ${socket.id}, enqueueing`);
  await redis.lrem("waiting_users", 0, socket.id);
  await redis.rpush("waiting_users", socket.id);
  // defensively normalize interests to lowercase on write
  const interestsToStore = (userInterests || []).map(i => String(i).trim().toLowerCase()).filter(Boolean).join(",");
  await redis.hset(`user:${socket.id}`, { username, interests: interestsToStore });
        socket.emit("server_info", { message: "Queued for matching" });
        return;
      }

      try {
        // Read the queue and try to find a connected, valid partner.
        const waitingUsers = await redis.lrange("waiting_users", 0, -1);

        let matchedUser = null;
        for (let id of waitingUsers) {
          if (!id || id === socket.id) continue; // skip empty or self entries

          // If the socket is no longer connected, remove stale queue entries and stored user data
          const otherSocket = io.sockets.sockets.get(id);
          if (!otherSocket) {
            await redis.lrem("waiting_users", 0, id);
            await redis.del(`user:${id}`);
            console.log(`🧹 Removed stale waiting user ${id}`);
            continue;
          }

          const stored = (await redis.hgetall(`user:${id}`)) || {};
          const otherRaw = stored.interests || "";
          // normalize stored interests to lowercase when reading so matching is case-insensitive
          const otherInterests = otherRaw === "" ? [] : otherRaw.split(",").map((i) => i.trim().toLowerCase()).filter(Boolean);

          // If both have no interests, match them.
          if (userInterests.length === 0 && otherInterests.length === 0) {
            matchedUser = id;
            break;
          }

          // Otherwise, check for at least one common interest.
          const hasCommon = userInterests.some((i) => otherInterests.includes(i));
          if (hasCommon) {
            matchedUser = id;
            break;
          }
        }

        // If we found a candidate, double-check it's not the same socket and it's still connected
        if (matchedUser) {
          if (matchedUser === socket.id) {
            console.warn(`⚠️ Prevented self-match for ${socket.id}`);
            matchedUser = null;
          }
        }

        if (matchedUser) {
          const otherSocket = io.sockets.sockets.get(matchedUser);
          if (!otherSocket) {
            // If other socket vanished between list/read, remove and fall back to waiting
            await redis.lrem("waiting_users", 0, matchedUser);
            await redis.del(`user:${matchedUser}`);
            matchedUser = null;
          }
        }

        if (matchedUser) {
          // Finalize match
          await redis.lrem("waiting_users", 0, matchedUser);
          const roomId = `${matchedUser}_${socket.id}`;

          const otherSocket = io.sockets.sockets.get(matchedUser);
          otherSocket.join(roomId);
          socket.join(roomId);

          // Fetch stored usernames and interests so we can tell each client the other's name
          const otherStored = (await redis.hgetall(`user:${matchedUser}`)) || {};
          const otherName = otherStored?.username || "Anonymous";
          const otherRaw = otherStored.interests || "";
          const otherInterests = otherRaw === "" ? [] : otherRaw.split(",").map((i) => i.trim().toLowerCase()).filter(Boolean);

          // compute shared interests (may be empty)
          const sharedInterests = userInterests.filter((i) => otherInterests.includes(i));

          // Notify both sockets individually with the partner's username and the shared interest(s)
          otherSocket.emit("matched", {
            roomId,
            partnerUsername: username || "Anonymous",
            sharedInterests,
          });
          socket.emit("matched", { roomId, partnerUsername: otherName, sharedInterests });

          console.log(`🤝 Matched ${socket.id} (${username}) with ${matchedUser} (${otherName})`);
        } else {
          // No valid match found: enqueue current socket (clean duplicates first)
          await redis.lrem("waiting_users", 0, socket.id);
          await redis.rpush("waiting_users", socket.id);
          // defensively normalize interests to lowercase on write
          const interestsToStore = (userInterests || []).map(i => String(i).trim().toLowerCase()).filter(Boolean).join(",");
          await redis.hset(`user:${socket.id}`, {
            username,
            interests: interestsToStore,
          });
          console.log(`🕒 ${socket.id} waiting (interests: ${userInterests.join(", ")})`);
        }
      } finally {
        await releaseLock(redis, lockKey, token);
      }
    } catch (err) {
      console.error("Error in find_partner handler:", err);
      try {
        socket.emit("server_error", { message: "Matching failed" });
      } catch (emitErr) {
        console.error("Failed to notify socket about error", emitErr);
      }
    }
  });


  socket.on("find_random", async ({ username }) => {
    try {
      const lockKey = "lock:matching";
      const token = await acquireLock(redis, lockKey, { ttl: 2000, retryDelay: 50, attempts: 30 });
      if (!token) {
        console.warn(`Could not acquire matching lock for random match ${socket.id}, enqueueing`);
        await redis.rpush("random_waiting_users", socket.id);
        await redis.hset(`user:${socket.id}`, { username });
        socket.emit("server_info", { message: "Queued for random matching" });
        return;
      }

      try {
        // Clean up stale entries and find the first connected waiting user
        let waitingUsers = await redis.lrange("random_waiting_users", 0, -1);
        let matchedUser = null;
        // First try the random queue
        for (let id of waitingUsers) {
          if (id === socket.id) continue;
          const otherSocket = io.sockets.sockets.get(id);
          if (!otherSocket) {
            await redis.lrem("random_waiting_users", 0, id);
            await redis.del(`user:${id}`);
            continue;
          }
          matchedUser = id;
          // remove it from the queue
          await redis.lrem("random_waiting_users", 0, matchedUser);
          break;
        }

        // If none found in random queue, try the interest waiting queue so random
        // users can match with people who used find_partner (including those with no interests).
        if (!matchedUser) {
          const interestWaiters = await redis.lrange("waiting_users", 0, -1);
          for (let id of interestWaiters) {
            if (id === socket.id) continue;
            const otherSocket = io.sockets.sockets.get(id);
            if (!otherSocket) {
              await redis.lrem("waiting_users", 0, id);
              await redis.del(`user:${id}`);
              continue;
            }
            matchedUser = id;
            // remove them from the interest queue so they aren't matched twice
            await redis.lrem("waiting_users", 0, matchedUser);
            break;
          }
        }

        if (matchedUser) {
          // Guard against accidental self-match and ensure other socket is live
          if (matchedUser === socket.id) {
            console.warn(`⚠️ Prevented self-random-match for ${socket.id}`);
            matchedUser = null;
          }
        }

        if (matchedUser) {
          const otherSocket = io.sockets.sockets.get(matchedUser);
          if (!otherSocket) {
            await redis.lrem("random_waiting_users", 0, matchedUser);
            await redis.del(`user:${matchedUser}`);
            matchedUser = null;
          }
        }

        if (matchedUser) {
          const roomId = `${matchedUser}_${socket.id}`;
          const otherSocket = io.sockets.sockets.get(matchedUser);
          otherSocket.join(roomId);
          socket.join(roomId);

          // Fetch stored usernames and interests for both sides
          const otherStored = (await redis.hgetall(`user:${matchedUser}`)) || {};
          const otherName = otherStored?.username || "Anonymous";
          const otherRaw = otherStored.interests || "";
          const otherInterests = otherRaw === "" ? [] : otherRaw.split(",").map((i) => i.trim().toLowerCase()).filter(Boolean);

          // compute shared interests (may be empty) — useful if they were waiting in interest queue
      const selfStored = (await redis.hgetall(`user:${socket.id}`)) || {};
      const selfRaw = selfStored.interests || "";
      const selfInterests = selfRaw === "" ? [] : selfRaw.split(",").map((i) => i.trim().toLowerCase()).filter(Boolean);
          const computedShared = selfInterests.filter((i) => otherInterests.includes(i));

          otherSocket.emit("matched", {
            roomId,
            partnerUsername: username || "Anonymous",
            sharedInterests: computedShared,
          });
          socket.emit("matched", { roomId, partnerUsername: otherName, sharedInterests: computedShared });

          console.log(`🎲 Random match: ${socket.id} (${username}) with ${matchedUser} (${otherName})`);
        } else {
          await redis.rpush("random_waiting_users", socket.id);
          await redis.hset(`user:${socket.id}`, { username });
          console.log(`🕒 ${socket.id} waiting for random match`);
        }
      } finally {
        await releaseLock(redis, lockKey, token);
      }
    } catch (err) {
      console.error("Error in find_random handler:", err);
      try {
        socket.emit("server_error", { message: "Random matching failed" });
      } catch (emitErr) {
        console.error("Failed to notify socket about error", emitErr);
      }
    }
  });

  // Allow client to cancel waiting/matching
  socket.on("cancel_find", async () => {
    try {
      await redis.lrem("waiting_users", 0, socket.id);
      await redis.lrem("random_waiting_users", 0, socket.id);
      await redis.del(`user:${socket.id}`);
      socket.emit("cancelled");
      console.log(`❌ ${socket.id} cancelled matching and was removed from queues`);
    } catch (err) {
      console.error(`Error handling cancel_find for ${socket.id}:`, err);
      try {
        socket.emit("server_error", { message: "Cancel failed" });
      } catch (e) {
        console.error("Failed to send server_error during cancel_find", e);
      }
    }
  });



  socket.on("send_message", ({ roomId, message, username }) => {
    // Broadcast the message to everyone else in the room (exclude sender)
    // The client already adds the local copy, so we avoid double-rendering by
    // not sending the message back to the original sender.
    const senderName = username || socket.id;
    socket.to(roomId).emit("receive_message", { sender: senderName, message });
  });

  socket.on("disconnect", async () => {
    console.log(`🔴 ${socket.id} disconnected`);
    // Remove user from both queues and delete their stored profile to avoid stale data
    await redis.lrem("waiting_users", 0, socket.id);
    await redis.lrem("random_waiting_users", 0, socket.id);
    await redis.del(`user:${socket.id}`);

    // Notify their room partner if they were in a room
    const rooms = Array.from(socket.rooms).filter(r => r !== socket.id);
    for (const roomId of rooms) {
      socket.to(roomId).emit("partner_left");
      console.log(`⚠️ Notified partner in ${roomId} about disconnect`);
    }
  });


  socket.on("leave_room", ({ roomId }) => {
    // Notify everyone else in the room
    socket.to(roomId).emit("partner_left");
    socket.leave(roomId);
    console.log(`❌ ${socket.id} left room ${roomId}`);
  });

  // Generic error handler for socket-level errors
  socket.on("error", (err) => {
    console.error(`Socket error from ${socket.id}:`, err);
    try {
      socket.emit("server_error", { message: "Socket error occurred" });
    } catch (e) {
      console.error("Failed to send server_error to socket", e);
    }
  });


});

// Global process-level error handlers to avoid server crash and to log diagnostics
process.on("uncaughtException", (err) => {
  console.error("Uncaught exception:", err);
  // optionally: perform cleanup or alerting here
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
  // optionally: perform cleanup or alerting here
});

cron.schedule("*/5 * * * *", async () => {
  try {
    await axios.get(SELF_URL);
    console.log(`💤 Self-ping sent to ${SELF_URL} to keep Render alive`);
  } catch (err) {
    console.error("❌ Self-ping failed:", err.message);
  }
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
