import React from "react";
import { motion } from "framer-motion";
import { Send, MessageSquare, User } from "lucide-react";

export default function ChatRoom({ username, messages, msg, setMsg, sendMessage }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-200 via-orange-100 to-yellow-50 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md h-[90vh] bg-white/90 backdrop-blur-sm rounded-3xl shadow-lg flex flex-col overflow-hidden border border-yellow-100"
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
              <p className="text-xs font-semibold opacity-80 mb-1">{m.sender}</p>
              <p className="text-sm">{m.message}</p>
            </motion.div>
          ))}
        </div>

        <div className="sticky bottom-0 p-3 border-t flex gap-2 bg-white/70 backdrop-blur-sm">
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

      <div className="text-xs text-gray-500 mt-3 flex items-center gap-1 fixed bottom-4">
        <User size={14} /> {username}
      </div>
    </div>
  );
}
