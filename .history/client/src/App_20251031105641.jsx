import { useEffect, useState } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

function App() {
  const [connected, setConnected] = useState(false);
  const [matched, setMatched] = useState(false);
  const [roomId, setRoomId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");

  useEffect(() => {
    socket.on("connect", () => setConnected(true));

    socket.on("matched", ({ roomId }) => {
      setMatched(true);
      setRoomId(roomId);
    });

    socket.on("receive_message", ({ sender, message }) => {
      setMessages(prev => [...prev, { sender, message }]);
    });

    return () => socket.disconnect();
  }, []);

  const findPartner = () => {
    socket.emit("find_partner");
  };

  const sendMessage = () => {
    if (text.trim() !== "") {
      socket.emit("send_message", { roomId, message: text });
      setMessages(prev => [...prev, { sender: "You", message: text }]);
      setText("");
    }
  };

  return (
    <div className="p-6">
      <h1>Anonymous Chat</h1>
      {connected ? (
        matched ? (
          <>
            <div className="chat-box">
              {messages.map((m, i) => (
                <p key={i}><b>{m.sender}:</b> {m.message}</p>
              ))}
            </div>
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type a message..."
            />
            <button onClick={sendMessage}>Send</button>
          </>
        ) : (
          <button onClick={findPartner}>Find a Partner</button>
        )
      ) : (
        <p>Connecting...</p>
      )}
    </div>
  );
}

export default App;
