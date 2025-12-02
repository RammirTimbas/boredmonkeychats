import express from "express";
import http from "http";
import { Server } from "socket.io";
import mongoose from "mongoose";
import dotenv from "dotenv";
import Redis from "ioredis";
import cors from "cors";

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
    let userInterests = [];
    if (Array.isArray(interests)) {
      userInterests = interests.map(i => String(i).toLowerCase().trim()).filter(Boolean);
    } else if (typeof interests === "string") {
      userInterests = interests.toLowerCase().split(",").map(i => i.trim()).filter(Boolean);
    }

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

      const stored = await redis.hgetall(`user:${id}`) || {};
      const otherRaw = stored.interests || "";
      const otherInterests = otherRaw === "" ? [] : otherRaw.split(",").map(i => i.trim()).filter(Boolean);

      // If both have no interests, match them.
      if (userInterests.length === 0 && otherInterests.length === 0) {
        matchedUser = id;
        break;
      }

      // Otherwise, check for at least one common interest.
      const hasCommon = userInterests.some(i => otherInterests.includes(i));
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
      const otherStored = await redis.hgetall(`user:${matchedUser}`) || {};
      const otherName = otherStored?.username || "Anonymous";
      const otherRaw = otherStored.interests || "";
      const otherInterests = otherRaw === "" ? [] : otherRaw.split(",").map(i => i.trim()).filter(Boolean);

      // compute shared interests (may be empty)
      const sharedInterests = userInterests.filter(i => otherInterests.includes(i));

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
      await redis.hset(`user:${socket.id}`, {
        username,
        interests: userInterests.join(","),
      });
      console.log(`🕒 ${socket.id} waiting (interests: ${userInterests.join(", ")})`);
    }
  });


  socket.on("find_random", async ({ username }) => {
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
      const otherStored = await redis.hgetall(`user:${matchedUser}`) || {};
      const otherName = otherStored?.username || "Anonymous";
      const otherRaw = otherStored.interests || "";
      const otherInterests = otherRaw === "" ? [] : otherRaw.split(",").map(i => i.trim()).filter(Boolean);

      // compute shared interests (may be empty) — useful if they were waiting in interest queue
      const selfStored = await redis.hgetall(`user:${socket.id}`) || {};
      const selfRaw = selfStored.interests || "";
      const selfInterests = selfRaw === "" ? [] : selfRaw.split(",").map(i => i.trim()).filter(Boolean);
      const computedShared = selfInterests.filter(i => otherInterests.includes(i));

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


});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
