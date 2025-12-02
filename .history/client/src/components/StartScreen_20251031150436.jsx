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
  const [showModal, setShowModal] = useState(false);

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

      <div className="start-content">
        {/* Left: Logo / branding */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="logo-section left"
        >
          <img src={logo} alt="BoredMonkey Logo" className="logo" />
          <h1 className="title">BoredMonkeyChats</h1>
          <p className="subtitle">Where bored minds go bananas 🍌</p>
        </motion.div>

        {/* Right: form */}
        <div className="right">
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
              I agree to BoredMonkeyChat’s terms and conditions.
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
            <button onClick={() => setShowModal(true)} className="footer-link">
              Terms and Conditions
            </button>
            <button onClick={() => setShowModal(true)} className="footer-link">
              Disclaimer
            </button>
          </div>
        </div>
      </div>

      {/* 🪩 Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <motion.div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <h2>Terms and Conditions & Disclaimer</h2>
            <div className="modal-body">
              <p>
                By using <strong>BoredMonkeyChats</strong>, you agree to the following terms
                and conditions:
              </p>
              <ul>
                <li>
                  You must be at least 18 years old to use BoredMonkeyChats. By checking
                  the box below, you confirm that you are over 18 years old.
                </li>
                <li>
                  You are solely responsible for your interactions and the messages you
                  send on BoredMonkeyChats.
                </li>
                <li>
                  Do not send any illegal, harmful, threatening, abusive, harassing,
                  defamatory, vulgar, obscene, hateful, or racially, ethnically, or
                  otherwise objectionable messages on BoredMonkeyChats.
                </li>
                <li>Do not impersonate any other person or entity on BoredMonkeyChats.</li>
                <li>
                  We reserve the right to terminate access to BoredMonkeyChats for users
                  who violate our community guidelines.
                </li>
              </ul>

              <h3>Disclaimer of Liability</h3>
              <p>
                BoredMonkeyChats is provided on an "as is" basis. We make no warranties,
                express or implied, about the operation of BoredMonkeyChats or the
                information, content, materials, or products included on BoredMonkeyChats.
                You expressly agree that your use of BoredMonkeyChats is at your sole
                risk.
              </p>
              <p>
                To the fullest extent permitted by law, we disclaim all liability for any
                direct, indirect, incidental, special, consequential, or exemplary damages
                arising out of or in connection with your use of BoredMonkeyChats, whether
                based on contract, tort, strict liability, or otherwise.
              </p>

            </div>
            <button className="close-modal" onClick={() => setShowModal(false)}>
              Close
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
