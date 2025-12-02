import React, { useEffect, useState } from "react";
import "../css/WaitingScreen.css"; // Import your existing CSS

export default function WaitingScreen({ interests, theme, onFindRandom }) {
  const [showSuggestion, setShowSuggestion] = useState(false);

  useEffect(() => {
    // Show suggestion after 15 seconds if user has an interest
    if (interests) {
      const timer = setTimeout(() => setShowSuggestion(true), 15000);
      return () => clearTimeout(timer);
    }
  }, [interests]);

  return (
    <div className={`waiting-screen ${theme}`}>
      <div className="monkey">🐒</div>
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
