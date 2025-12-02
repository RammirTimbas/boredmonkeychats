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

      socket.join(roomId);
      io.sockets.sockets.get(matchedUser)?.join(roomId);

      // Fetch stored usernames so we can tell each client the other's name
      const otherStored = await redis.hgetall(`user:${matchedUser}`);
      const otherName = otherStored?.username || "Anonymous";

      // Notify both sockets individually with the partner's username
      io.sockets.sockets.get(matchedUser)?.emit("matched", {
        roomId,
        partnerUsername: username || "Anonymous",
      });
      socket.emit("matched", { roomId, partnerUsername: otherName });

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
    const waitingUsers = await redis.lrange("random_waiting_users", 0, -1);

    let matchedUser = null;
    if (waitingUsers.length > 0) {
      matchedUser = waitingUsers[0];
      await redis.lrem("random_waiting_users", 0, matchedUser);

      const roomId = `${matchedUser}_${socket.id}`;
      socket.join(roomId);
      io.sockets.sockets.get(matchedUser)?.join(roomId);


      // Fetch stored usernames for both sides
      const otherStored = await redis.hgetall(`user:${matchedUser}`);
      const otherName = otherStored?.username || "Anonymous";

      io.sockets.sockets.get(matchedUser)?.emit("matched", {
        roomId,
        partnerUsername: username || "Anonymous",
      });
      socket.emit("matched", { roomId, partnerUsername: otherName });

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
    await redis.lrem("waiting_users", 0, socket.id);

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
