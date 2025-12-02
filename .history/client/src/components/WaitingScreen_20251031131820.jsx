import React, { useEffect, useState } from "react";
import "../css/WaitingScreen.css"; // Import the new CSS file

export default function WaitingScreen({ interests, theme, onFindRandom }) {
  // Show a helpful message if searching by interest takes too long
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    // Reset timeout when interests change
    setTimedOut(false);

    // Only start the timer when there is a non-empty interest
    if (!interests) return undefined;

    const timer = setTimeout(() => setTimedOut(true), 8000); // 8s
    return () => clearTimeout(timer);
  }, [interests]);

  return (
    <div className={`waiting-screen ${theme}`}>
      <div className="monkey">🐒</div>
      <h2 className="waiting-text">
        Looking for someone who likes{" "}
        <span className="highlight">{interests || "anything"}</span>...
      </h2>
      <p className="subtext">This may take a few seconds ⏳</p>

      {timedOut && interests && (
        <div className="timeout-message">
          <p>
            Finding someone who likes <strong>{interests}</strong> is taking
            longer than expected.
          </p>
          <div className="timeout-actions">
            <button
              className="btn-random"
              onClick={() => {
                if (typeof onFindRandom === "function") onFindRandom();
              }}
            >
              Find someone random
            </button>
            <button
              className="btn-keep"
              onClick={() => setTimedOut(false)}
            >
              Keep searching
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
