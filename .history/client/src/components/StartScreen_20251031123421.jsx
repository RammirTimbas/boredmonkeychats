import React from "react";
import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import logo from "../assets/logo.png";

export default function StartScreen({ findPartner, theme, setTheme }) {
  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-b from-yellow-50 via-yellow-100 to-yellow-200 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 transition-colors duration-500 text-center px-6">
      
      {/* 🌗 Theme Toggle */}
      <button
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        className="absolute top-5 right-5 p-3 rounded-full transition-all bg-yellow-400 hover:bg-yellow-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-white dark:text-yellow-400 shadow-md hover:scale-110"
      >
        {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      {/* 🐒 Logo + Title Section */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col items-center space-y-3 mb-10"
      >
        <img
          src={logo}
          alt="BoredMonkey Logo"
          className="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow-md"
        />
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-800 dark:text-yellow-300">
          BoredMonkeyChats
        </h1>
        <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400 italic">
          Where bored minds go bananas 🍌
        </p>
      </motion.div>

      {/* 🚀 Start Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={findPartner}
        className="px-8 py-3 rounded-full bg-yellow-400 hover:bg-yellow-300 dark:bg-yellow-500 dark:hover:bg-yellow-400 text-gray-900 font-semibold text-base sm:text-lg shadow-lg hover:shadow-yellow-300/30 transition-all"
      >
        Start a Chat
      </motion.button>

      {/* 💬 Feature Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-12 w-full max-w-3xl">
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
            className="bg-white/80 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-md p-4 sm:p-6 backdrop-blur-sm"
          >
            <h3 className="text-sm sm:text-base text-gray-500 dark:text-gray-400">
              {feature.title}
            </h3>
            <p className="text-lg sm:text-xl font-bold text-gray-800 dark:text-yellow-300">
              {feature.subtitle}
            </p>
          </motion.div>
        ))}
      </div>

      {/* 📜 Footer */}
      <div className="mt-10 flex flex-wrap justify-center gap-6 text-sm text-gray-500 dark:text-gray-400">
        <a href="#" className="hover:text-yellow-500 transition-colors">
          Terms of Service
        </a>
        <a href="#" className="hover:text-yellow-500 transition-colors">
          Privacy Policy
        </a>
      </div>
    </div>
  );
}
