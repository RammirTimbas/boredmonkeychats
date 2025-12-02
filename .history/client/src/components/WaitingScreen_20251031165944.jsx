import React, { useEffect, useState } from "react";
import "../css/WaitingScreen.css";
import Lottie from "lottie-react";
import loadingMonkey from "../assets/loading-monkey.json";
import slowMatch from "../assets/slow-match.json";

export default function WaitingScreen({ interests, theme, onFindRandom, onCancel }) {
  const [showSuggestion, setShowSuggestion] = useState(false);
  const [monkeyThinking, setMonkeyThinking] = useState(false);
  const [warningIndex, setWarningIndex] = useState(0);

  const warnings = [
    "Be kind and respectful. Avoid sharing personal, explicit, or illegal content.",
    "Remember: No personal details, explicit talk, or illegal activities. Keep it safe! Don’t share private info or anything explicit or illegal.",
    "Chat responsibly — no personal info, explicit content, or illegal material.",
    "Respect your partner. Stay polite and avoid sharing sensitive or illegal stuff."
  ];

  useEffect(() => {
    const iv = setInterval(() => {
      setWarningIndex((i) => (i + 1) % warnings.length);
    }, 5000); // rotate every 5 seconds
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    // Support interests as either an array of tags or a comma/string
    const hasInterests = Array.isArray(interests)
      ? interests.length > 0
      : Boolean(interests && String(interests).trim());

    // Show suggestion after 15 seconds if interests exist
    if (hasInterests) {
      const timer1 = setTimeout(() => setMonkeyThinking(true), 10000); // Monkey scratches head first
      const timer2 = setTimeout(() => setShowSuggestion(true), 15000); // Then show suggestion
      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    }

    // If there are no interests, ensure suggestion is hidden
    setMonkeyThinking(false);
    setShowSuggestion(false);
    return undefined;
  }, [interests]);

  return (
    <div className={`waiting-screen ${theme}`}>
      <div className={`monkey ${monkeyThinking ? "thinking" : ""}`}>
        {
          (() => {
            const defaultStyle = { pointerEvents: "none", height: "auto" };
            // loading animation (normal match) - keep large
            const loadingSize = { width: "min(80vmin, 95vw, 1000px)" };
            // slow-match animation should be noticeably smaller to avoid overwhelming the UI
            const slowMatchSize = { width: "min(38vmin, 60vw, 640px)" };
            const lottieStyle = Object.assign(
              {},
              defaultStyle,
              showSuggestion ? slowMatchSize : loadingSize
            );

            return (
              <Lottie
                animationData={showSuggestion ? slowMatch : loadingMonkey}
                loop
                autoplay
                className="monkey-lottie"
                style={lottieStyle}
                rendererSettings={{ preserveAspectRatio: "xMidYMid meet" }}
              />
            );
          })()
        }
      </div>
      <h2 className="waiting-text">
        Looking for someone who likes{" "}
        <span className="highlight">{interests || "anything"}</span>...
      </h2>
      <p className="subtext">This may take a few seconds ⏳</p>

      <div key={warningIndex} className="warning-banner" role="status" aria-live="polite">
        {warnings[warningIndex]}
      </div>

      <button
        className="cancel-btn"
        onClick={() => {
          if (typeof onCancel === "function") onCancel();
        }}
      >
        ✖ Cancel
      </button>

      {showSuggestion && (
        <div className="long-wait-message">
          <p>
            Hmm... it’s taking a bit longer to find someone who likes{" "}
            <span className="highlight">
              {Array.isArray(interests) ? interests.join(", ") : interests}
            </span>
            .
          </p>
          <p>Would you like to find a random match instead?</p>
          <button
            className="find-random-btn"
            onClick={() => {
              if (typeof onFindRandom === "function") onFindRandom();
            }}
          >
            🎲 Find Random Chat
          </button>
        </div>
      )}
    </div>
  );
}
