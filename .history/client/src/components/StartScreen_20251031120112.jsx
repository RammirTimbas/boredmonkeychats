import React from "react";
import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import logo from "../assets/logo.png"; // make sure your logo.png is inside src/assets/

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
    <div className="min-h-screen w-full flex items-center justify-center px-6 sm:px-10 bg-gradient-to-br from-yellow-200 via-yellow-100 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-500">
      {/* Theme Toggle */}
      <button
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        className="fixed top-6 right-6 p-3 rounded-full transition-all bg-yellow-400 hover:bg-yellow-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-white dark:text-yellow-400 shadow-md hover:scale-110"
      >
        {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
      </button>

      {/* Main Card */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg bg-white/90 dark:bg-gray-800/90 rounded-3xl shadow-2xl border border-yellow-200 dark:border-gray-700 backdrop-blur-md flex flex-col items-center p-8 md:p-10 text-center space-y-6"
      >
        {/* Logo */}
        <div className="flex flex-col items-center">
          <img
            src={logo}
            alt="BoredMonkey Logo"
            className="w-24 h-24 object-contain drop-shadow-lg"
          />
          <h1 className="mt-3 text-3xl md:text-4xl font-bold text-yellow-600 dark:text-yellow-400 tracking-wide">
            BoredMonkey 🐒
          </h1>
          <p className="text-sm md:text-base text-gray-600 dark:text-gray-400 mt-1">
            Meet random monkeys who share your interests 🍌
          </p>
        </div>

        {/* Input Fields */}
        <div className="w-full flex flex-col gap-4">
          <input
            placeholder="Your nickname"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-4 py-3 rounded-xl text-sm focus:ring-2 focus:ring-yellow-400 outline-none border border-yellow-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white dark:placeholder-gray-400 transition-all"
          />
          <input
            placeholder="Your interests (e.g. music, memes, movies)"
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
            className="w-full px-4 py-3 rounded-xl text-sm focus:ring-2 focus:ring-yellow-400 outline-none border border-yellow-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white dark:placeholder-gray-400 transition-all"
          />
        </div>

        {/* Start Button */}
        <button
          onClick={findPartner}
          className="w-full py-3 mt-2 rounded-xl font-semibold bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
        >
          🍌 Find a Chat Partner
        </button>

        {/* Fun Footer */}
        <div className="text-xs text-gray-500 dark:text-gray-400 mt-4">
          <p>Chat like a monkey. Stay curious. 🍌</p>
        </div>
      </motion.div>
    </div>
  );
}
