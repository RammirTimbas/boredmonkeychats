import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { motion } from "framer-motion";
import { Send, MessageSquare, User, Search } from "lucide-react";
import WaitingScreen from "./components/WaitingScreen";

const socket = io(import.meta.env.VITE_SERVER_URL);

function App() {
  const [messages, setMessages] = useState([]);
  const [msg, setMsg] = useState("");
  const [username, setUsername] = useState(`Monkey${Math.floor(Math.random() * 1000)}`);
  const [isMatching, setIsMatching] = useState(false);
  const [currentRoom, setCurrentRoom] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    socket.on("connect", () => setIsConnected(true));
    socket.on("disconnect", () => setIsConnected(false));

    socket.on("matched", ({ roomId }) => {
      setCurrentRoom(roomId);
      setIsMatching(false);
      setMessages([]);
    });

    socket.on("receive_message", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    socket.on("partner_left", () => {
      setMessages(prev => [...prev, { system: true, message: "Your chat partner has disconnected." }]);
      setCurrentRoom(null);
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("matched");
      socket.off("receive_message");
      socket.off("partner_left");
    };
  }, []);

  const sendMessage = () => {
    if (msg.trim() && currentRoom) {
      socket.emit("send_message", { roomId: currentRoom, message: msg });
      setMsg("");
    }
  };

  const startMatching = () => {
    setIsMatching(true);
    socket.emit("find_partner");
  };

  const leaveChat = () => {
    if (currentRoom) {
      socket.emit("leave_room", { roomId: currentRoom });
      setCurrentRoom(null);
      setMessages([]);
    }
  };

  return (
    <div className="h-screen bg-gradient-to-br from-yellow-200 via-orange-100 to-yellow-50 flex flex-col justify-center items-center">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg flex flex-col overflow-hidden"
      >
        <div className="bg-yellow-500 text-white p-4 flex items-center gap-2 text-xl font-bold">
          <MessageSquare /> BoredMonkeyChats 🐒
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-gradient-to-b from-yellow-50 to-white">
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-3 rounded-xl max-w-[80%] ${
                m.user === username ? "bg-yellow-400 text-white self-end ml-auto" : "bg-gray-100 text-gray-800"
              }`}
            >
              <p className="text-sm font-semibold">{m.user}</p>
              <p>{m.text}</p>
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
        <User size={14} /> Logged in as <strong>{username}</strong>
      </div>
    </div>
  );
}

export default App;
