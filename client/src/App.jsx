import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";
import StartScreen from "./components/StartScreen";
import WaitingScreen from "./components/WaitingScreen";
import ChatRoom from "./components/ChatRoom";

const socket = io(import.meta.env.VITE_SERVER_URL);

// Get theme from localStorage or default to light
const getInitialTheme = () => localStorage.getItem("theme") || "light";

// Initialize theme on page load
const initializeTheme = () => {
  const theme = getInitialTheme();
  document.documentElement.className = theme;
  return theme;
};

export default function App() {
  const [username, setUsername] = useState("");
  const [interests, setInterests] = useState("");
  const [waiting, setWaiting] = useState(false);
  const [matched, setMatched] = useState(false);
  const [roomId, setRoomId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [msg, setMsg] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [sharedInterests, setSharedInterests] = useState([]);
  const [theme, setTheme] = useState(initializeTheme);

  // Update theme in localStorage and document when it changes
  useEffect(() => {
    document.documentElement.className = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {

    // Connection/debug helpers
    socket.on("connect", () => {
      console.info("Socket connected", socket.id);
    });
    socket.on("disconnect", (reason) => {
      console.warn("Socket disconnected", reason);
    });

    socket.on("matched", (payload) => {
      console.info("matched event received:", payload);
      try {
        const { roomId, partnerUsername, sharedInterests } = payload || {};
        setMatched(true);
        setWaiting(false);
        setRoomId(roomId);
        setPartnerName(partnerUsername || "Anonymous");
        setSharedInterests(sharedInterests || []);
      } catch (err) {
        console.error("Error handling matched payload:", err, payload);
      }
    });

    socket.on("server_info", (data) => {
      console.info("server_info:", data);
    });
    socket.on("server_error", (err) => {
      console.error("server_error:", err);
      alert(err?.message || "Server error");
    });

    socket.on("receive_message", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    // Server emits 'partner_left' when the other socket leaves or disconnects.
    // ChatRoom already shows a notice, but we keep a lightweight alert here.
    socket.on("partner_left", () => {
      alert("Your partner disconnected 😢");
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("matched");
      socket.off("receive_message");
      socket.off("partner_left");
      socket.off("server_info");
      socket.off("server_error");
    };
    }, []);

  // findPartner can be called with optional params from child components
  const findPartner = (u, i) => {
    const name = typeof u === "string" ? u : username;
    const ints = typeof i === "string" || Array.isArray(i) ? i : interests;
    if (!name || !name.trim()) return alert("Please enter a username first!");
    // persist the values in App state
    setUsername(name);
    setInterests(
      typeof ints === "string"
        ? ints
        : Array.isArray(ints)
        ? ints.join(", ")
        : ""
    );
    setWaiting(true);
    // send the values we have (name and interests string)
    const interestsToSend =
      typeof ints === "string"
        ? ints
        : Array.isArray(ints)
        ? ints.join(", ")
        : "";
    socket.emit("find_partner", { username: name, interests: interestsToSend });
  };

  function onFindRandom() {
    if (socket && username) {
      socket.emit("find_random", { username });
    }
  }

  // Cancel current waiting/matching and return to StartScreen
  const cancelFind = () => {
    try {
      socket.emit("cancel_find");
    } catch (e) {
      console.error("Failed to emit cancel_find", e);
    }
    setWaiting(false);
  };

  const sendMessage = () => {
    if (msg.trim()) {
      socket.emit("send_message", { roomId, message: msg, username });
      setMessages((prev) => [...prev, { sender: username, message: msg }]);
      setMsg("");
    }
  };

  if (!matched && !waiting)
    return (
      <StartScreen
        username={username}
        interests={interests}
        setUsername={setUsername}
        setInterests={setInterests}
        findPartner={findPartner}
        theme={theme}
        setTheme={setTheme}
      />
    );

  if (waiting && !matched)
    return (
      <WaitingScreen
        interests={interests}
        theme={theme}
        onFindRandom={onFindRandom}
        onCancel={cancelFind}
      />
    );

  return (
    <ChatRoom
      username={username}
      messages={messages}
      msg={msg}
      setMsg={setMsg}
      sendMessage={sendMessage}
      theme={theme}
      setTheme={setTheme}
      socket={socket} // ✅ pass the socket here
      findPartner={findPartner}
      roomId={roomId}
      setMessages={setMessages}
      setMatched={setMatched}
      interests={interests}
      partnerName={partnerName}
      sharedInterests={sharedInterests}
      endChat={() => {
        // Notify server we left, but keep `matched` true so ChatRoom can show a
        // "You left the room" notice and offer to find another partner.
        socket.emit("leave_room", { roomId }); // send roomId as object
        // clear the roomId locally; ChatRoom will keep rendering until setMatched(false)
        setRoomId(null);
      }}
    />
  );
}
