import React from "react";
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
}) {
  useEffect(() => {
    socket.on("partner_left", () => {
      setChatEnded(true); // trigger UI update
    });

    return () => socket.off("partner_left");
  }, []);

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
      </div>

      {/* Footer */}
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
    </div>
  );
}
