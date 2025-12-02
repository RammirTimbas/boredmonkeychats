import React from "react";
import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import logo from "../assets/logo.png";

export default function StartScreen({
  username,
  interests,
  setUsername,
  setInterests,
  findPartner,
  theme,
  setTheme,
}) {
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center px-6 bg-gradient-to-br from-yellow-100 via-yellow-50 to-white dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-500 overflow-hidden">

      {/* 🌙 Theme Toggle */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        className="absolute top-5 right-5 p-3 rounded-full bg-yellow-400 hover:bg-yellow-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-white dark:text-yellow-400 shadow-md transition-all duration-300 hover:rotate-12"
      >
        {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
      </motion.button>

      {/* 💫 Main Card */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-sm sm:max-w-md bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl border border-yellow-200/50 dark:border-gray-700/50 rounded-3xl shadow-2xl p-8 flex flex-col items-center text-center space-y-8"
      >
        {/* 🐒 Logo Section */}
        <div className="flex flex-col items-center space-y-2">
          <img
            src={logo}
            alt="BoredMonkey Logo"
            className="drop-shadow-lg"
            style={{
              width: "140px",
              height: "140px",
              objectFit: "contain",
            }}
          />
          <h1 className="text-3xl sm:text-4xl font-extrabold text-yellow-600 dark:text-yellow-400 tracking-tight">
            BoredMonkey
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 italic">
            Where bored minds go bananas 🍌
          </p>
        </div>

        {/* ✏️ Inputs */}
        <div className="w-full flex flex-col gap-5">
          <div className="relative">
            <input
              type="text"
              id="nickname"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="peer w-full px-4 pt-5 pb-2 rounded-xl text-sm sm:text-base bg-white/60 dark:bg-gray-700/60 border border-yellow-300 dark:border-gray-600 focus:ring-2 focus:ring-yellow-400 dark:focus:ring-yellow-500 outline-none text-gray-800 dark:text-white transition-all"
              placeholder=" "
            />
            <label
              htmlFor="nickname"
              className="absolute left-4 top-2.5 text-gray-500 dark:text-gray-400 text-xs transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-placeholder-shown:text-gray-400 peer-focus:top-1 peer-focus:text-xs peer-focus:text-yellow-500"
            >
              Your Nickname
            </label>
          </div>

          <div className="relative">
            <input
              type="text"
              id="interests"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              className="peer w-full px-4 pt-5 pb-2 rounded-xl text-sm sm:text-base bg-white/60 dark:bg-gray-700/60 border border-yellow-300 dark:border-gray-600 focus:ring-2 focus:ring-yellow-400 dark:focus:ring-yellow-500 outline-none text-gray-800 dark:text-white transition-all"
              placeholder=" "
            />
            <label
              htmlFor="interests"
              className="absolute left-4 top-2.5 text-gray-500 dark:text-gray-400 text-xs transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-placeholder-shown:text-gray-400 peer-focus:top-1 peer-focus:text-xs peer-focus:text-yellow-500"
            >
              Your Interests (e.g. music, memes, movies)
            </label>
          </div>
        </div>

        {/* 🚀 Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={findPartner}
          className="w-full py-3 mt-2 rounded-xl font-semibold bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-white shadow-lg hover:shadow-yellow-300/40 transition-all text-base tracking-wide"
        >
          🍌 Find a Chat Partner
        </motion.button>

        {/* 💬 Footer */}
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Chat like a monkey. Stay curious. 🍌
        </p>
      </motion.div>
    </div>
  );
}
