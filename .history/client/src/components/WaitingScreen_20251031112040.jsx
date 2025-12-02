import React from 'react';
import { Loader2 } from 'lucide-react';

const WaitingScreen = () => {
  return (
    <div className="flex flex-col items-center justify-center space-y-4">
      <Loader2 className="w-12 h-12 animate-spin text-yellow-500" />
      <p className="text-gray-600 text-lg">Finding you a chat partner...</p>
      <p className="text-sm text-gray-400">This usually takes less than a minute</p>
    </div>
  );
};

export default WaitingScreen;