import React from "react";
import { motion } from "framer-motion";

export default function WaitingScreen({ interests }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-yellow-100 via-orange-50 to-yellow-200 text-center px-4">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1.3, ease: "linear" }}
        className="text-6xl mb-4"
      >
        🐒
      </motion.div>
      <h2 className="text-lg md:text-xl font-medium text-gray-700">
        Looking for someone who likes{" "}
        <span className="font-semibold text-yellow-600">
          {interests || "anything"}
        </span>
        ...
      </h2>
      <p className="text-sm text-gray-500 mt-2">
        This may take a few seconds ⏳
      </p>
    </div>
  );
}
