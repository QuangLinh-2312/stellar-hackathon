"use client";

import { useWallet } from "@/context/WalletContext";
import { Wallet, LogOut } from "lucide-react";
import ActionIcon from "@/components/ui/ActionIcon";

export default function WalletButton() {
  const {
    isConnected,
    isConnecting,
    connect,
    disconnect,
    truncatedAddress,
    error,
  } = useWallet();

  if (!isConnected) {
    return (
      <div className="flex flex-col items-end gap-1">
        <button
          type="button"
          onClick={connect}
          disabled={isConnecting}
          className="btn-primary px-4 py-2 text-sm inline-flex items-center gap-2"
        >
          <ActionIcon loading={isConnecting} icon={Wallet} />
          <span className="hidden sm:inline">Connect Wallet</span>
          <span className="sm:hidden">Connect</span>
        </button>
        {error && (
          <p className="text-[10px] text-red-400 max-w-[180px] text-right leading-tight">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 card px-2 py-1.5 rounded-full">
      <span className="text-xs font-mono text-muted px-2">{truncatedAddress}</span>
      <button
        onClick={disconnect}
        className="p-1.5 rounded-full hover:bg-red-500/15 hover:text-red-400 transition-colors"
        title="Disconnect wallet"
      >
        <LogOut className="w-4 h-4" />
      </button>
    </div>
  );
}
