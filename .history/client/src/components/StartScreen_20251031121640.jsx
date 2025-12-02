import React from "react";
import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import logo from "../assets/logo.png"; // your logo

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
    <div className="relative min-h-screen w-full flex items-center justify-center px-6 sm:px-8 bg-gradient-to-br from-yellow-200 via-yellow-100 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-500">

      {/* 🌞 Theme Toggle */}
      <button
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        className="absolute top-5 right-5 p-2 sm:p-3 rounded-full transition-all bg-yellow-400 hover:bg-yellow-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-white dark:text-yellow-400 shadow-md hover:scale-110"
      >
        {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      {/* 🦧 Main Card */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm sm:max-w-md bg-white/95 dark:bg-gray-800/90 rounded-3xl shadow-2xl border border-yellow-200 dark:border-gray-700 backdrop-blur-md flex flex-col items-center p-6 sm:p-8 text-center space-y-6 overflow-hidden"
      >
        {/* 🐒 Logo + Title */}
        <div className="flex flex-col items-center">
          <img
            src={logo}
            alt="BoredMonkey Logo"
            className="drop-shadow-md mx-auto"
            style={{
              width: "70px",       // ✅ controlled size
              height: "70px",
              maxWidth: "70px",
              maxHeight: "70px",
              objectFit: "contain",
            }}
          />
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-yellow-600 dark:text-yellow-400 tracking-tight">
            BoredMonkeyChats
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1 font-medium italic">
            Where bored minds go bananas 🍌
          </p>
        </div>

        {/* 🧾 Input Fields */}
        <div className="w-full flex flex-col gap-3 sm:gap-4">
          <input
            placeholder="Your nickname"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-4 py-2.5 sm:py-3 rounded-xl text-sm sm:text-base focus:ring-2 focus:ring-yellow-400 outline-none border border-yellow-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white dark:placeholder-gray-400 transition-all"
          />
          <input
            placeholder="Your interests (e.g. music, memes, movies)"
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
            className="w-full px-4 py-2.5 sm:py-3 rounded-xl text-sm sm:text-base focus:ring-2 focus:ring-yellow-400 outline-none border border-yellow-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white dark:placeholder-gray-400 transition-all"
          />
        </div>

        {/* 🍌 Button */}
        <button
          onClick={findPartner}
          className="w-full py-2.5 sm:py-3 mt-2 rounded-xl font-semibold bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105 text-sm sm:text-base"
        >
          🍌 Find a Chat Partner
        </button>

        {/* 💬 Footer */}
        <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-4">
          <p>Chat like a monkey. Stay curious. 🍌</p>
        </div>
      </motion.div>
    </div>
  );
}
