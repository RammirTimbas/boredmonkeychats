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
        aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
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
        <button onClick={() => setShowModal(true)} className="footer-link">
          Privacy Policy
        </button>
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

              <h3>Privacy Policy</h3>
              <p>
                BoredMonkeyChats respects your privacy. This Privacy Policy explains how
                we collect, use, and protect your information when you use our service.
              </p>
              <h4>Information we collect</h4>
              <p>
                We may collect the username and interests you provide to match you with
                other users. We also collect minimal connection metadata (e.g., socket
                id for session management). We do not require personally-identifying
                information to use the service.
              </p>
              <h4>How we use your data</h4>
              <p>
                Data is used only to facilitate matching, manage sessions, and improve
                the service. We do not sell your personal data to third parties.
              </p>
              <h4>Retention & deletion</h4>
              <p>
                Temporary profile data used for matching is stored in Redis and is
                removed when you disconnect or cancel matching. If you have concerns
                about retained data, contact us (see contact details below).
              </p>
              <h4>Third-party services</h4>
              <p>
                We may use third-party services (e.g., analytics) which have their own
                privacy policies. We strive to minimize external data sharing.
              </p>
              <h4>Contact & rights</h4>
              <p>
                If you wish to request deletion of your data or have privacy questions,
                contact us via the project repository or the support channel. You have
                the right to request access to or deletion of your personal data where
                applicable.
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
