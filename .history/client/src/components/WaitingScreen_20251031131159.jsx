import React from "react";
import "../css/WaitingScreen.css"; // Import the new CSS file

export default function WaitingScreen({ interests, theme }) {
  return (
    <div className={`waiting-screen ${theme}`}>
      <div className="monkey">🐒</div>
      <h2 className="waiting-text">
        Looking for someone who likes{" "}
        <span className="highlight">{interests || "anything"}</span>...
      </h2>
      <p className="subtext">This may take a few seconds ⏳</p>
    </div>
  );
}
