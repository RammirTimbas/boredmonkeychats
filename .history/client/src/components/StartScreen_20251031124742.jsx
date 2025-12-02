import React from "react";
import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import logo from "../assets/logo.png";
import "./StartScreen.css"; // <-- our custom CSS

export default function StartScreen({ findPartner, theme, setTheme }) {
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

      {/* 🚀 Start Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={findPartner}
        className="start-button"
      >
        Start a Chat
      </motion.button>

      {/* 💬 Feature Cards */}
      <div className="features">
        {[
          { title: "Completely Anonymous", subtitle: "No Sign-Up" },
          { title: "Instant Connection", subtitle: "No Waiting" },
          { title: "Safe & Secure", subtitle: "Encrypted" },
        ].map((feature, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + index * 0.1 }}
            className="feature-card"
          >
            <h3 className="feature-title">{feature.title}</h3>
            <p className="feature-subtitle">{feature.subtitle}</p>
          </motion.div>
        ))}
      </div>

      {/* 📜 Footer */}
      <div className="footer">
        <a href="#">Terms of Service</a>
        <a href="#">Privacy Policy</a>
      </div>
    </div>
  );
}
