import React from "react";
import { motion } from "framer-motion";
import { MessageSquare, Sun, Moon } from "lucide-react";

export default function StartScreen({ username, interests, setUsername, setInterests, findPartner, theme, setTheme }) {
  return (
    <div className={`min-h-screen flex items-center justify-center px-4 ${
      theme === 'dark' 
        ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900' 
        : 'bg-gradient-to-br from-yellow-100 via-orange-50 to-yellow-200'
    }`}>
      <button
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        className={`fixed top-6 right-6 p-2.5 rounded-full transition-colors ${
          theme === 'dark' 
            ? 'bg-gray-700 hover:bg-gray-600 text-yellow-400' 
            : 'bg-yellow-400 hover:bg-yellow-300 text-white'
        }`}
      >
        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
      </button>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className={`backdrop-blur-md p-8 rounded-3xl shadow-lg w-full max-w-sm md:max-w-md flex flex-col gap-5 text-center ${
          theme === 'dark'
            ? 'bg-gray-800/90 border border-gray-700'
            : 'bg-white/90 border border-yellow-100'
        }`}
      >
        <h1 className={`text-3xl font-bold flex justify-center items-center gap-2 ${
          theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'
        }`}>
          <MessageSquare className="w-7 h-7" /> BoredMonkey 🐒
        </h1>
        <p className={theme === 'dark' ? 'text-gray-400 text-sm' : 'text-gray-500 text-sm'}>
          Meet random people who share your interests.
        </p>

        <div className="flex flex-col gap-3">
          <input
            placeholder="Your nickname"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className={`w-full px-4 py-3 rounded-xl text-sm focus:ring-2 focus:ring-yellow-400 outline-none ${
              theme === 'dark'
                ? 'bg-gray-700 border border-gray-600 text-white placeholder-gray-400'
                : 'border border-yellow-200 text-gray-800'
            }`}
          />
          <input
            placeholder="Interests (e.g. music, movies)"
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
            className={`w-full px-4 py-3 rounded-xl text-sm focus:ring-2 focus:ring-yellow-400 outline-none ${
              theme === 'dark'
                ? 'bg-gray-700 border border-gray-600 text-white placeholder-gray-400'
                : 'border border-yellow-200 text-gray-800'
            }`}
          />
          <button
            onClick={findPartner}
            className={`w-full py-3 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg ${
              theme === 'dark'
                ? 'bg-yellow-500 hover:bg-yellow-600 text-white'
                : 'bg-yellow-500 hover:bg-yellow-600 text-white'
            }`}
          >
            Get Started
          </button>
        </div>
      </motion.div>
    </div>
  );
}
