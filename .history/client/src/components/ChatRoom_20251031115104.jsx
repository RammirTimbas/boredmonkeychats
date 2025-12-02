import React from "react";
import { motion } from "framer-motion";
import { Send, User, LogOut, Sun, Moon } from "lucide-react";

export default function ChatRoom({
  username,
  messages,
  msg,
  setMsg,
  sendMessage,
  endChat,
  theme,
  setTheme,
}) {
  return (
    <div 
      className={`min-h-screen w-full flex flex-col ${
        theme === 'dark'
          ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white'
          : 'bg-gradient-to-br from-yellow-200 via-orange-100 to-yellow-50'
      }`}>
      {/* 🟡 Header */}
      <div className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-yellow-500'} text-white p-4 flex flex-col items-center shadow-md`}>
        <div className="w-full max-w-4xl relative px-4">
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className={`absolute right-4 top-0 p-2.5 rounded-full transition-colors ${
              theme === 'dark' 
                ? 'bg-gray-700 hover:bg-gray-600 text-yellow-400' 
                : 'bg-yellow-400 hover:bg-yellow-300 text-white'
            }`}
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-bold flex items-center justify-center gap-2"
          >
            🐵 BoredMonkey
          </motion.h1>
          <p className="text-sm mt-1 text-white/90 text-center">
            You are talking to a monkey named{" "}
            <span className="font-semibold">{username}</span>
          </p>
        </div>
      </div>

      {/* 🟡 Chat Area */}
      <div className={`flex-1 overflow-y-auto p-4 space-y-3 flex flex-col ${
        theme === 'dark' 
          ? 'bg-gray-900' 
          : 'bg-gradient-to-b from-yellow-50 to-white'
      }`}>
        {messages.length === 0 && (
          <p className={`text-center text-sm mt-10 ${
            theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
          }`}>
            Say hello 👋 — your conversation starts here!
          </p>
        )}

        {messages.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm break-words ${
              m.sender === username
                ? "bg-yellow-400 text-white self-end ml-auto"
                : theme === 'dark'
                  ? "bg-gray-700 text-gray-100 self-start"
                  : "bg-gray-100 text-gray-800 self-start"
            }`}
          >
            <p className="text-xs font-semibold opacity-70 mb-1">{m.sender}</p>
            <p>{m.message}</p>
          </motion.div>
        ))}
      </div>

      {/* 🟡 Footer — fixed at bottom */}
      <div className={`p-3 flex items-center gap-2 border-t backdrop-blur-sm sticky bottom-0 w-full ${
        theme === 'dark'
          ? 'bg-gray-800/80 border-gray-700'
          : 'bg-white/80 border-gray-200'
      }`}>
        <button
          onClick={endChat}
          className={`flex items-center gap-1 px-3 py-2 rounded-xl text-sm font-semibold transition-all ${
            theme === 'dark'
              ? 'text-red-400 border border-red-500 hover:bg-red-500 hover:text-white'
              : 'text-red-500 border border-red-400 hover:bg-red-500 hover:text-white'
          }`}
        >
          <LogOut size={16} /> End
        </button>

        <input
          type="text"
          placeholder="Say something..."
          className={`flex-1 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-yellow-400 outline-none ${
            theme === 'dark'
              ? 'bg-gray-700 border border-gray-600 text-white placeholder-gray-400'
              : 'border border-yellow-200 text-gray-800'
          }`}
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />

        <button
          onClick={sendMessage}
          className="bg-yellow-500 hover:bg-yellow-600 text-white p-3 rounded-xl flex items-center justify-center shadow-sm hover:shadow-md transition-all"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
