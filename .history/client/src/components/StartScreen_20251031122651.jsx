import React from "react";
import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import logo from "../assets/logo.png"; // logo in assets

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
    <div className="relative min-h-screen w-full flex items-center justify-center px-6 sm:px-10 bg-gradient-to-br from-yellow-50 via-yellow-100 to-yellow-200 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-500">

      {/* Card: responsive two-column on wide screens, stacked on small */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="w-full max-w-4xl h-[86vh] bg-white/95 dark:bg-gray-800/95 rounded-3xl shadow-2xl border border-yellow-100/50 dark:border-gray-700/50 backdrop-blur-md overflow-hidden grid grid-cols-1 md:grid-cols-2"
      >
        {/* Left: visual/logo */}
        <div className="hidden md:flex flex-col items-center justify-center p-8 bg-gradient-to-b from-yellow-50 to-yellow-100 dark:from-gray-900 dark:to-gray-800">
          <div className="w-full max-w-xs text-center">
            <div className="relative mx-auto w-40 h-40 sm:w-48 sm:h-48 mb-4">
              <div className="absolute inset-0 rounded-full bg-gradient-to-b from-yellow-200 to-yellow-400 dark:from-yellow-500 dark:to-yellow-600 blur-2xl opacity-30"></div>
              <img
                src={logo}
                alt="BoredMonkey"
                className="relative w-full h-full object-contain drop-shadow-2xl rounded-full p-1 bg-white/60 dark:bg-gray-800/60"
              />
            </div>
            <h2 className="text-2xl font-extrabold text-yellow-600 dark:text-yellow-400">BoredMonkeyChats</h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">Where bored minds go bananas 🍌 — meet people who share your vibe.</p>
          </div>
        </div>

        {/* Right: form */}
        <div className="flex flex-col justify-center p-8 md:p-10">
          <div className="w-full max-w-lg mx-auto">
            {/* Mobile: show logo + title when left panel is hidden */}
            <div className="md:hidden flex flex-col items-center mb-4">
              <img src={logo} alt="BoredMonkey" className="w-20 h-20 object-contain rounded-full drop-shadow-md mb-2 bg-white/70 dark:bg-gray-800/60 p-1" />
              <h2 className="text-xl font-extrabold text-yellow-600 dark:text-yellow-400">BoredMonkeyChats</h2>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Where bored minds go bananas 🍌</p>
            </div>

            <h3 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-gray-100">Find a random chat partner</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Enter a nickname and a few interests to increase the chance of a good match.</p>

            <form className="mt-6 space-y-4" onSubmit={(e) => { e.preventDefault(); findPartner(); }}>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nickname</label>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. MonkeyKing"
                  className="w-full rounded-xl border-2 border-yellow-100 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-sm text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-400/40 transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Interests</label>
                <input
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  placeholder="music, movies, memes"
                  className="w-full rounded-xl border-2 border-yellow-100 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-sm text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-400/40 transition"
                />
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Tip: comma-separated interests increase match relevance.</p>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  onClick={findPartner}
                  className="w-full rounded-xl py-3 bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-white font-semibold shadow-xl transform hover:-translate-y-0.5 transition-all relative overflow-hidden"
                >
                  <span className="relative z-10">🍌 Find a Chat Partner</span>
                </button>
              </div>
            </form>

            <div className="mt-6 text-xs text-gray-500 dark:text-gray-400">
              <p>Chat like a monkey. Be kind. Stay curious.</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
