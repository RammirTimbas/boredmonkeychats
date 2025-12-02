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

    const waitingUsers = await redis.lrange("waiting_users", 0, -1);

    let matchedUser = null;
    for (let id of waitingUsers) {
      if (id === socket.id) continue; // 🚫 prevent self-match

      // If the socket is no longer connected, remove stale queue entries and stored user data
      const otherSocket = io.sockets.sockets.get(id);
      if (!otherSocket) {
        await redis.lrem("waiting_users", 0, id);
        await redis.del(`user:${id}`);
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

    if (matchedUser) {
      await redis.lrem("waiting_users", 0, matchedUser);
      const roomId = `${matchedUser}_${socket.id}`;

      // Use the live socket object for the matched user (we validated it earlier)
      const otherSocket = io.sockets.sockets.get(matchedUser);
      if (otherSocket) otherSocket.join(roomId);
      socket.join(roomId);


      // Fetch stored usernames and interests so we can tell each client the other's name
      const otherStored = await redis.hgetall(`user:${matchedUser}`) || {};
      const otherName = otherStored?.username || "Anonymous";
      const otherRaw = otherStored.interests || "";
      const otherInterests = otherRaw === "" ? [] : otherRaw.split(",").map(i => i.trim()).filter(Boolean);

      // compute shared interests (may be empty)
      const sharedInterests = userInterests.filter(i => otherInterests.includes(i));

      // Notify both sockets individually with the partner's username and the shared interest(s)
      if (otherSocket) otherSocket.emit("matched", {
        roomId,
        partnerUsername: username || "Anonymous",
        sharedInterests,
      });
      socket.emit("matched", { roomId, partnerUsername: otherName, sharedInterests });

      // Mark both users as in-chat so we can report live stats
      try {
        await redis.sadd("in_chat_users", socket.id, matchedUser);
        const chatting = await redis.scard("in_chat_users");
        io.emit("stats", { chatting });
      } catch (err) {
        console.error("Redis error updating in_chat_users:", err);
      }

      console.log(`🤝 Matched ${socket.id} (${username}) with ${matchedUser} (${otherName})`);
    } else {
      // 🔁 Clean up duplicates before pushing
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
      const roomId = `${matchedUser}_${socket.id}`;
      const otherSocket = io.sockets.sockets.get(matchedUser);
      if (otherSocket) otherSocket.join(roomId);
      socket.join(roomId);

      // Fetch stored usernames and interests for both sides
      const otherStored = await redis.hgetall(`user:${matchedUser}`) || {};
      const otherName = otherStored?.username || "Anonymous";
      const otherRaw = otherStored.interests || "";
      const otherInterests = otherRaw === "" ? [] : otherRaw.split(",").map(i => i.trim()).filter(Boolean);

  // compute shared interests (may be empty) — useful if they were waiting in interest queue
  // try to get the current user's interests stored (if any)
      const selfStored = await redis.hgetall(`user:${socket.id}`) || {};
      const selfRaw = selfStored.interests || "";
      const selfInterests = selfRaw === "" ? [] : selfRaw.split(",").map(i => i.trim()).filter(Boolean);
      const computedShared = selfInterests.filter(i => otherInterests.includes(i));

      if (otherSocket) otherSocket.emit("matched", {
        roomId,
        partnerUsername: username || "Anonymous",
        sharedInterests: computedShared,
      });
      socket.emit("matched", { roomId, partnerUsername: otherName, sharedInterests: computedShared });

      // Mark both users as in-chat and broadcast stats
      try {
        await redis.sadd("in_chat_users", socket.id, matchedUser);
        const chatting = await redis.scard("in_chat_users");
        io.emit("stats", { chatting });
      } catch (err) {
        console.error("Redis error updating in_chat_users:", err);
      }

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
      try {
        // Remove the disconnected user and any remaining member of the room from in_chat set
        const members = io.sockets.adapter.rooms.get(roomId) || new Set();
        for (const id of members) {
          await redis.srem("in_chat_users", id);
        }
        await redis.srem("in_chat_users", socket.id);
        const chatting = await redis.scard("in_chat_users");
        io.emit("stats", { chatting });
      } catch (err) {
        console.error("Redis error cleaning in_chat_users on disconnect:", err);
      }
    }
  });


  socket.on("leave_room", ({ roomId }) => {
    // Notify everyone else in the room
    socket.to(roomId).emit("partner_left");
    socket.leave(roomId);
    console.log(`❌ ${socket.id} left room ${roomId}`);
    (async () => {
      try {
        // Try to remove both the leaver and any remaining member(s) from the in-chat set
        const members = io.sockets.adapter.rooms.get(roomId) || new Set();
        for (const id of members) {
          await redis.srem("in_chat_users", id);
        }
        await redis.srem("in_chat_users", socket.id);
        const chatting = await redis.scard("in_chat_users");
        io.emit("stats", { chatting });
      } catch (err) {
        console.error("Redis error updating in_chat_users on leave_room:", err);
      }
    })();
  });


});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
