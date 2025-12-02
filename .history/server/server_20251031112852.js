import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { motion } from "framer-motion";
import { Send, MessageSquare, User } from "lucide-react";

const socket = io(import.meta.env.VITE_SERVER_URL);

function App() {
  const [username, setUsername] = useState("");
  const [interests, setInterests] = useState("");
  const [waiting, setWaiting] = useState(false);
  const [matched, setMatched] = useState(false);
  const [roomId, setRoomId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    socket.on("matched", ({ roomId }) => {
      setMatched(true);
      setWaiting(false);
      setRoomId(roomId);
    });

    socket.on("receive_message", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    socket.on("partner_disconnected", () => {
      setMatched(false);
      setMessages([]);
      alert("Your partner disconnected 😢");
    });

    return () => {
      socket.off("matched");
      socket.off("receive_message");
      socket.off("partner_disconnected");
    };
  }, []);

  const findPartner = () => {
    if (!username.trim()) return alert("Please enter a username first!");
    setWaiting(true);
    socket.emit("find_partner", { username, interests });
  };

  const sendMessage = () => {
    if (msg.trim()) {
      socket.emit("send_message", { roomId, message: msg, username });
      setMessages((prev) => [...prev, { sender: username, message: msg }]);
      setMsg("");
    }
  };

  if (!matched && !waiting) {
    // Step 1 — Input form
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-yellow-100 via-orange-50 to-yellow-200">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-2xl shadow-md w-full max-w-sm space-y-4"
        >
          <h1 className="text-2xl font-bold text-yellow-600 flex items-center gap-2">
            <MessageSquare /> BoredMonkey 🐒
          </h1>
          <input
            placeholder="Your nickname"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full border px-3 py-2 rounded-lg focus:ring-2 focus:ring-yellow-400 outline-none"
          />
          <input
            placeholder="Interests (e.g. music, movies)"
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
            className="w-full border px-3 py-2 rounded-lg focus:ring-2 focus:ring-yellow-400 outline-none"
          />
          <button
            onClick={findPartner}
            className="bg-yellow-500 hover:bg-yellow-600 text-white w-full py-2 rounded-lg font-semibold"
          >
            Get Started
          </button>
        </motion.div>
      </div>
    );
  }

  if (waiting && !matched) {
    // Step 2 — Waiting screen
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-yellow-100">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
          className="text-5xl"
        >
          🐒
        </motion.div>
        <p className="mt-4 text-lg font-medium text-gray-700">
          Looking for someone who likes {interests || "anything"}...
        </p>
      </div>
    );
  }

  // Step 3 — Chat room
  return (
    <div className="h-screen bg-gradient-to-br from-yellow-200 via-orange-100 to-yellow-50 flex flex-col justify-center items-center">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg flex flex-col overflow-hidden"
      >
        <div className="bg-yellow-500 text-white p-4 flex items-center gap-2 text-xl font-bold">
          <MessageSquare /> Chat Room 🐵
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-gradient-to-b from-yellow-50 to-white">
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-3 rounded-xl max-w-[80%] ${
                m.sender === username ? "bg-yellow-400 text-white ml-auto" : "bg-gray-100 text-gray-800"
              }`}
            >
              <p className="text-sm font-semibold">{m.sender}</p>
              <p>{m.message}</p>
            </motion.div>
          ))}
        </div>

        <div className="p-4 flex gap-2 border-t">
          <input
            className="flex-1 border rounded-xl px-3 py-2 focus:ring-2 focus:ring-yellow-400 outline-none"
            placeholder="Say something..."
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          <button
            className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 rounded-xl flex items-center justify-center"
            onClick={sendMessage}
          >
            <Send size={18} />
          </button>
        </div>
      </motion.div>
      <div className="text-xs text-gray-500 mt-3 flex items-center gap-1">
        <User size={14} /> {username}
      </div>
    </div>
  );
}

export default App;
