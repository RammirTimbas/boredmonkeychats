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
  roomId,
  setMessages,
  setMatched,
  interests,
  partnerName,
  sharedInterests,
}) {
  const [chatEnded, setChatEnded] = useState(false);
  const [leftBySelf, setLeftBySelf] = useState(false);

  useEffect(() => {
    if (!socket) return;

    socket.on("partner_left", () => {
      setChatEnded(true);
    });

    return () => socket.off("partner_left");
  }, [socket]);

  const handleEndClick = () => {
    // Show the local "You left the room" notice first, then notify server/parent.
    // This avoids the parent immediately unmounting the component before the
    // notice can render. We still emit leave_room so the partner is notified.
    setChatEnded(false);
    setLeftBySelf(true);
    setMsg("");

    // Inform server we're leaving (so partner receives 'partner_left')
    if (socket && roomId) socket.emit("leave_room", { roomId });

    // Call parent cleanup after a short delay so the notice has time to render.
    if (typeof endChat === "function") {
      setTimeout(() => endChat(), 300);
    }
  };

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
            🐵 BoredMonkeyChats
          </motion.h1>

          <p className="chatroom-subtitle">
            You are talking to a monkey named <span className="chatroom-username">{partnerName || "Someone"}</span>
          </p>
          {sharedInterests && sharedInterests.length > 0 && (
            <p className="chatroom-shared">
              Both like <span className="shared-interest">{sharedInterests.join(", ")}</span>
            </p>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className={`chatroom-body ${theme}`}>
        {messages.length === 0 && (
          <p className={`empty-chat ${theme}`}>
            Say hello👋 (or whatever monkeys say) — your conversation starts here!
          </p>
        )}

        {messages.map((m, i) => {
          const isSent = m.sender === username;
          return (
            <div
              key={i}
              className={`message-row ${isSent ? "sent" : "received"}`}
            >
              <p className="bubble-sender">{m.sender}</p>

              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`chat-bubble ${isSent ? "sent" : "received"} ${theme}`}
              >
                <p className="bubble-message">{m.message}</p>
              </motion.div>
            </div>
          );
        })}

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
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                <button
                  className="find-new-btn"
                  onClick={() => {
                    // Notify server we're leaving current room (if we have one)
                    if (socket && roomId) socket.emit("leave_room", { roomId });

                    // Reset local/chat state
                    setChatEnded(false);
                    setMsg("");
                    if (typeof setMessages === "function") setMessages([]);

                    // Update parent matched state and request a new partner with same interests
                    if (typeof setMatched === "function") setMatched(false);

                    // Trigger finding a new partner. Pass current interests so the server
                    // can try matching on the same topics. App.findPartner will also set
                    // waiting=true and emit the find_partner event.
                    findPartner(username, interests || "");
                  }}
                >
                  🍌 Find Another Monkey
                </button>

                <button
                  className="find-new-btn"
                  onClick={() => {
                    // Return to start: clear matched and messages
                    if (typeof setMatched === "function") setMatched(false);
                    setChatEnded(false);
                    setMsg("");
                    if (typeof setMessages === "function") setMessages([]);
                  }}
                >
                  🏠 Back to Start
                </button>
              </div>
          </motion.div>
        )}

          {leftBySelf && (
            <motion.div
              className="partner-left-notice"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <p className="partner-left-text">👋 You left the room.</p>
              <p className="partner-left-text">Would you like to find another monkey?</p>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                <button
                  className="find-new-btn"
                  onClick={() => {
                    // Reset local/chat state
                    setLeftBySelf(false);
                    setMsg("");
                    if (typeof setMessages === "function") setMessages([]);

                    // Update parent matched state and request a new partner with same interests
                    if (typeof setMatched === "function") setMatched(false);

                    findPartner(username, interests || "");
                  }}
                >
                  🍌 Find Another Monkey
                </button>

                <button
                  className="find-new-btn"
                  onClick={() => {
                    // Send back to start: clear matched and messages
                    if (typeof setMatched === "function") setMatched(false);
                    setLeftBySelf(false);
                    setMsg("");
                    if (typeof setMessages === "function") setMessages([]);
                  }}
                >
                  🏠 Back to Start
                </button>
              </div>
            </motion.div>
          )}
      </div>

      {/* Footer (hide when partner leaves or when user left by self) */}
      {!chatEnded && !leftBySelf && (
        <div className={`chatroom-footer ${theme}`}>
          <button onClick={handleEndClick} className="end-chat-btn">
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
