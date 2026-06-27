"use client";

import { useWallet } from "@/context/WalletContext";
import { Wallet, LogOut, Loader2 } from "lucide-react";

export default function WalletButton() {
  const {
    publicKey,
    isConnected,
    isConnecting,
    connect,
    disconnect,
    truncatedAddress,
  } = useWallet();

  if (!isConnected) {
    return (
      <button
        onClick={connect}
        disabled={isConnecting}
        className="stellar-gradient px-5 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2 glow-hover disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isConnecting ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Wallet className="w-4 h-4" />
        )}
        Connect Wallet
      </button>
    );
  }

  return (
    <div className="flex items-center gap-3 glassmorphism px-1 py-1 rounded-full border border-white/20">
      <div className="bg-white/10 px-4 py-1.5 rounded-full text-xs font-mono text-gray-300">
        {truncatedAddress}
      </div>
      <button
        onClick={disconnect}
        className="p-1.5 hover:bg-red-500/20 hover:text-red-400 rounded-full transition-colors"
        title="Disconnect"
      >
        <LogOut className="w-4 h-4" />
      </button>
    </div>
  );
}
