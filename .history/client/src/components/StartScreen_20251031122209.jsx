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
    <div className="relative min-h-screen w-full flex items-center justify-center px-6 sm:px-8 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-yellow-200 via-yellow-100 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-500">

      {/* 🌞 Theme Toggle */}
      <button
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        className="absolute top-6 right-6 p-3 rounded-xl transition-all bg-white/90 hover:bg-white dark:bg-gray-800/90 dark:hover:bg-gray-800 text-yellow-500 dark:text-yellow-400 shadow-lg hover:shadow-xl backdrop-blur-sm border border-yellow-100/50 dark:border-gray-700/50 hover:scale-105"
      >
        {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
      </button>

      {/* 🦧 Main Card */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-sm sm:max-w-md bg-white/95 dark:bg-gray-800/95 rounded-[2rem] shadow-2xl border border-yellow-100/50 dark:border-gray-700/50 backdrop-blur-md flex flex-col items-center p-8 sm:p-10 text-center space-y-8 overflow-hidden"
      >
        {/* 🐒 Logo + Title */}
        <div className="flex flex-col items-center -mt-2">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-b from-yellow-200 to-yellow-400 dark:from-yellow-400 dark:to-yellow-600 rounded-full blur-2xl opacity-20 dark:opacity-30"></div>
            <img
              src={logo}
              alt="BoredMonkey Logo"
              className="relative drop-shadow-xl mx-auto transform hover:scale-105 transition-transform duration-500"
              style={{
                width: "160px",   
                height: "160px",
                maxWidth: "160px",
                maxHeight: "160px",
                objectFit: "contain",
              }}
            />
          </div>
          <h1 className="mt-6 text-2xl sm:text-3xl font-black text-yellow-600 dark:text-yellow-400 tracking-tight">
            BoredMonkeyChats
          </h1>
          <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 mt-2 font-medium">
            Where bored minds go bananas 🍌
          </p>
        </div>

        {/* 🧾 Input Fields */}
        <div className="w-full flex flex-col gap-4 sm:gap-5 mt-4">
          <div className="space-y-2">
            <label className="block text-left text-sm font-medium text-gray-600 dark:text-gray-400 px-1">
              Nickname
            </label>
            <input
              placeholder="What should we call you?"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-5 py-3 sm:py-3.5 rounded-xl text-sm sm:text-base focus:ring-2 focus:ring-yellow-400/50 outline-none border-2 border-yellow-100 dark:border-gray-600/50 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 transition-all hover:border-yellow-200 dark:hover:border-gray-600"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-left text-sm font-medium text-gray-600 dark:text-gray-400 px-1">
              Interests
            </label>
            <input
              placeholder="What are you passionate about?"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              className="w-full px-5 py-3 sm:py-3.5 rounded-xl text-sm sm:text-base focus:ring-2 focus:ring-yellow-400/50 outline-none border-2 border-yellow-100 dark:border-gray-600/50 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 transition-all hover:border-yellow-200 dark:hover:border-gray-600"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 px-1">
              e.g. music, memes, movies, games, art
            </p>
          </div>
        </div>

        {/* 🍌 Button */}
        <button
          onClick={findPartner}
          className="w-full py-3.5 sm:py-4 mt-6 rounded-xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-white shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-0.5 text-base relative overflow-hidden group"
        >
          <span className="absolute inset-0 bg-white/20 translate-y-12 group-hover:translate-y-0 transition-transform duration-300"></span>
          🍌 Let's Go Bananas!
        </button>

        {/* 💬 Footer */}
        <div className="text-xs text-gray-400 dark:text-gray-500">
          <p>Chat like a monkey. Stay curious. 🍌</p>
        </div>
      </motion.div>
    </div>
  );
}
