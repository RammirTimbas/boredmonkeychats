import express from "express";
import http from "http";
import { Server } from "socket.io";
import mongoose from "mongoose";
import dotenv from "dotenv";
import Redis from "ioredis";
import cors from "cors";
import messageService from './services/messageService.js';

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

  socket.on("find_partner", async () => {
    const waitingUser = await redis.lpop("waiting_users");

    if (waitingUser) {
      const roomId = `${waitingUser}_${socket.id}`;
      socket.join(roomId);
      io.to(waitingUser).socketsJoin(roomId);

      io.to(roomId).emit("matched", { roomId });
      console.log(`🤝 Matched ${socket.id} with ${waitingUser}`);
    } else {
      await redis.rpush("waiting_users", socket.id);
      console.log(`🕒 ${socket.id} waiting for partner...`);
    }
  });

  socket.on("send_message", async ({ roomId, message }) => {
    try {
      const savedMessage = await messageService.saveMessage(roomId, socket.id, message);
      io.to(roomId).emit("receive_message", { 
        sender: socket.id, 
        message,
        timestamp: savedMessage.timestamp 
      });
    } catch (error) {
      console.error('Error handling message:', error);
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  socket.on("disconnect", async () => {
    console.log(`🔴 ${socket.id} disconnected`);
    await redis.lrem("waiting_users", 0, socket.id); // remove from waiting queue
  });

});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
