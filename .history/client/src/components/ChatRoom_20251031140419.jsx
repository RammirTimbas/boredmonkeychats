import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Send, LogOut, Sun, Moon } from "lucide-react";
import "../css/ChatRoom.css";

export default function ChatRoom({
  username,
  messages,
  msg,
  setMsg,
  sendMessage,
  endChat,
  theme,
  setTheme,
  socket,
  findPartner, // 👈 add this prop to allow finding another partner
}) {
  const [chatEnded, setChatEnded] = useState(false);

  useEffect(() => {
    if (!socket) return;

    socket.on("partner_left", () => {
      setChatEnded(true);
    });

    return () => socket.off("partner_left");
  }, [socket]);

  return (
    <div className={`chatroom-container ${theme}`}>
      {/* Header */}
      <div className={`chatroom-header ${theme}`}>
        <div className="chatroom-header-inner">
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className={`theme-toggle ${theme}`}
          >
            {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="chatroom-title"
          >
            🐵 BoredMonkey
          </motion.h1>

          <p className="chatroom-subtitle">
            You are talking to a monkey named{" "}
            <span className="chatroom-username">{username}</span>
          </p>
        </div>
      </div>

      {/* Chat Area */}
      <div className={`chatroom-body ${theme}`}>
        {messages.length === 0 && (
          <p className={`empty-chat ${theme}`}>
            Say hello 👋 — your conversation starts here!
          </p>
        )}

        {messages.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className={`chat-bubble ${
              m.sender === username ? "sent" : "received"
            } ${theme}`}
          >
            <p className="bubble-sender">{m.sender}</p>
            <p className="bubble-message">{m.message}</p>
          </motion.div>
        ))}

        {/* 🚨 Show notice when partner leaves */}
        {chatEnded && (
          <motion.div
            className="partner-left-notice"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className="partner-left-text">
              😢 Your chat partner has left the conversation.
            </p>
            <button
              className="find-new-btn"
              onClick={() => {
                // 🚪 Leave the old room first
                socket.emit("leave_room", { roomId });

                // 🧹 Reset chat state
                setChatEnded(false);
                setMsg("");
                setMessages([]);

                // 🔁 Now look for a new partner (either interest or random)
                findPartner(username, []); // or socket.emit("find_random", { username });
              }}
            >
              🍌 Find Another Monkey
            </button>
          </motion.div>
        )}
      </div>

      {/* Footer (hide when partner leaves) */}
      {!chatEnded && (
        <div className={`chatroom-footer ${theme}`}>
          <button onClick={endChat} className="end-chat-btn">
            <LogOut size={16} /> End
          </button>

          <input
            type="text"
            placeholder="Say something..."
            className="chat-input"
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />

          <button onClick={sendMessage} className="send-btn">
            <Send size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
