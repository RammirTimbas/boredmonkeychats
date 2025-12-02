import React from "react";
import { motion } from "framer-motion";

export default function WaitingScreen({ interests, theme }) {
  return (
    <div className={`min-h-screen flex flex-col items-center justify-center text-center px-4 ${
      theme === 'dark'
        ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900'
        : 'bg-gradient-to-br from-yellow-100 via-orange-50 to-yellow-200'
    }`}>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1.3, ease: "linear" }}
        className="text-6xl mb-4"
      >
        🐒
      </motion.div>
      <h2 className={`text-lg md:text-xl font-medium ${
        theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
      }`}>
        Looking for someone who likes{" "}
        <span className={`font-semibold ${
          theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'
        }`}>
          {interests || "anything"}
        </span>
        ...
      </h2>
      <p className={`text-sm mt-2 ${
        theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
      }`}>
        This may take a few seconds ⏳
      </p>
    </div>
  );
}
