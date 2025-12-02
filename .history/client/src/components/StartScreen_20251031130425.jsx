import React, { useState } from "react";
import { motion } from "framer-motion";
import { Sun, Moon, X } from "lucide-react";
import logo from "../assets/logo.png";
import "../css/StartScreen.css";

export default function StartScreen({ findPartner, theme, setTheme }) {
  const [username, setUsername] = useState("");
  const [interestInput, setInterestInput] = useState("");
  const [interests, setInterests] = useState([]);
  const [isOver18, setIsOver18] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && interestInput.trim() !== "") {
      e.preventDefault();
      if (!interests.includes(interestInput.trim())) {
        setInterests([...interests, interestInput.trim()]);
      }
      setInterestInput("");
    }
  };

  const removeInterest = (tag) => {
    setInterests(interests.filter((i) => i !== tag));
  };

  const isButtonDisabled = !isOver18 || !agreedToTerms;

  return (
    <div className={`start-screen ${theme}`}>
      {/* 🌗 Theme Toggle */}
      <button
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        className="theme-toggle"
      >
        {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      {/* 🐒 Logo + Title Section */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="logo-section"
      >
        <img src={logo} alt="BoredMonkey Logo" className="logo" />
        <h1 className="title">BoredMonkeyChats</h1>
        <p className="subtitle">Where bored minds go bananas 🍌</p>
      </motion.div>

      {/* 🧍 Username & Interests */}
      <div className="input-group">
        <input
          type="text"
          placeholder="Enter your nickname"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="input-field"
        />

        <div className="interest-container">
          {interests.map((tag, index) => (
            <div key={index} className="interest-tag">
              {tag}
              <button
                onClick={() => removeInterest(tag)}
                className="remove-tag"
                aria-label="Remove"
              >
                <X size={12} />
              </button>
            </div>
          ))}
          <input
            type="text"
            placeholder={
              interests.length ? "Add more interests..." : "Type interests & press Enter"
            }
            value={interestInput}
            onChange={(e) => setInterestInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="interest-input"
          />
        </div>
      </div>

      {/* ✅ Confirmations */}
      <div className="confirmations">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={isOver18}
            onChange={(e) => setIsOver18(e.target.checked)}
          />
          I confirm that I am over 18 years old.
        </label>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={agreedToTerms}
            onChange={(e) => setAgreedToTerms(e.target.checked)}
          />
          I agree to <a href="#">BoredMonkeyChat’s terms and conditions</a>.
        </label>
      </div>

      {/* 🚀 Start Button */}
      <motion.button
        whileHover={{ scale: !isButtonDisabled ? 1.05 : 1 }}
        whileTap={{ scale: !isButtonDisabled ? 0.95 : 1 }}
        onClick={() => findPartner(username, interests)}
        className={`start-button ${isButtonDisabled ? "disabled" : ""}`}
        disabled={isButtonDisabled}
      >
        🍌 Find a Chat Partner
      </motion.button>

      {/* 📜 Footer */}
      <div className="footer">
        <a href="#">Terms of Service</a>
        <a href="#">Privacy Policy</a>
      </div>
    </div>
  );
}
