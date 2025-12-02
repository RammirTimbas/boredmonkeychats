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

  // 🟡 START SCREEN
  if (!matched && !waiting) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-yellow-100 via-orange-50 to-yellow-200 px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/90 backdrop-blur-md p-8 rounded-3xl shadow-lg w-full max-w-sm md:max-w-md flex flex-col gap-5 text-center border border-yellow-100"
        >
          <h1 className="text-3xl font-bold text-yellow-600 flex justify-center items-center gap-2">
            <MessageSquare className="w-7 h-7" /> BoredMonkey 🐒
          </h1>
          <p className="text-gray-500 text-sm">
            Meet random people who share your interests.
          </p>

          <div className="flex flex-col gap-3">
            <input
              placeholder="Your nickname"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full border border-yellow-200 px-4 py-3 rounded-xl text-sm focus:ring-2 focus:ring-yellow-400 outline-none"
            />
            <input
              placeholder="Interests (e.g. music, movies)"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              className="w-full border border-yellow-200 px-4 py-3 rounded-xl text-sm focus:ring-2 focus:ring-yellow-400 outline-none"
            />
            <button
              onClick={findPartner}
              className="bg-yellow-500 hover:bg-yellow-600 text-white w-full py-3 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg"
            >
              Get Started
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // 🟡 WAITING SCREEN
  if (waiting && !matched) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-yellow-100 via-orange-50 to-yellow-200 text-center px-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.3, ease: "linear" }}
          className="text-6xl mb-4"
        >
          🐒
        </motion.div>
        <h2 className="text-lg md:text-xl font-medium text-gray-700">
          Looking for someone who likes{" "}
          <span className="font-semibold text-yellow-600">
            {interests || "anything"}
          </span>
          ...
        </h2>
        <p className="text-sm text-gray-500 mt-2">
          This may take a few seconds ⏳
        </p>
      </div>
    );
  }

  // 🟡 CHAT ROOM
  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-200 via-orange-100 to-yellow-50 flex flex-col items-center justify-center px-4 py-6">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white/90 backdrop-blur-sm rounded-3xl shadow-lg flex flex-col overflow-hidden border border-yellow-100"
      >
        <div className="bg-yellow-500 text-white p-4 flex items-center gap-2 text-xl font-bold justify-center">
          <MessageSquare /> Chat Room 🐵
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-yellow-50 to-white">
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-3 rounded-2xl max-w-[80%] break-words ${
                m.sender === username
                  ? "bg-yellow-400 text-white ml-auto"
                  : "bg-gray-100 text-gray-800"
              }`}
            >
              <p className="text-xs font-semibold opacity-80 mb-1">
                {m.sender}
              </p>
              <p className="text-sm">{m.message}</p>
            </motion.div>
          ))}
        </div>

        <div className="p-3 border-t flex gap-2 bg-white/70">
          <input
            className="flex-1 border border-yellow-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-yellow-400 outline-none"
            placeholder="Say something..."
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          <button
            className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 rounded-xl flex items-center justify-center transition-all shadow-sm hover:shadow-md"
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
