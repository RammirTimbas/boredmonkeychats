import React, { useEffect, useState } from "react";
import "../css/WaitingScreen.css";

export default function WaitingScreen({ interests, theme, onFindRandom }) {
  const [showSuggestion, setShowSuggestion] = useState(false);
  const [monkeyThinking, setMonkeyThinking] = useState(false);

  useEffect(() => {
    // Show suggestion after 15 seconds if interests exist
    if (interests) {
      const timer1 = setTimeout(() => setMonkeyThinking(true), 10000); // Monkey scratches head first
      const timer2 = setTimeout(() => setShowSuggestion(true), 15000); // Then show suggestion
      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    }
  }, [interests]);

  return (
    <div className={`waiting-screen ${theme}`}>
      <div className={`monkey ${monkeyThinking ? "thinking" : ""}`}>🐒</div>
      <h2 className="waiting-text">
        Looking for someone who likes{" "}
        <span className="highlight">{interests || "anything"}</span>...
      </h2>
      <p className="subtext">This may take a few seconds ⏳</p>

      {showSuggestion && interests && (
        <div className="long-wait-message">
          <p>
            Hmm... it’s taking a bit longer to find someone who likes{" "}
            <span className="highlight">{interests}</span>.
          </p>
          <p>Would you like to find a random match instead?</p>
          <button className="find-random-btn" onClick={onFindRandom}>
            🎲 Find Random Chat
          </button>
        </div>
      )}
    </div>
  );
}
