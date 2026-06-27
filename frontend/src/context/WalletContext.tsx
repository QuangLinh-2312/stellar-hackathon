"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";

interface WalletContextType {
  publicKey: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  truncatedAddress: string | null;
}

const WalletContext = createContext<WalletContextType>({
  publicKey: null,
  isConnected: false,
  isConnecting: false,
  error: null,
  connect: async () => {},
  disconnect: () => {},
  truncatedAddress: null,
});

export function WalletProvider({ children }: { children: ReactNode }) {
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Restore session from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("stellar_wallet_key");
    if (saved) setPublicKey(saved);
  }, []);

  const connect = useCallback(async () => {
    setIsConnecting(true);
    setError(null);

    try {
      // Dynamic import — Freighter API only available in browser
      const freighter = await import("@stellar/freighter-api");

      const connResult = await freighter.isConnected();
      if (!connResult.isConnected) {
        setError(
          "Freighter wallet not found. Please install the Freighter extension."
        );
        return;
      }

      // Request access
      await freighter.requestAccess();

      const keyResult = await freighter.getAddress();
      if (keyResult.error) {
        setError(keyResult.error.message ?? "Could not get wallet address");
        return;
      }

      setPublicKey(keyResult.address);
      localStorage.setItem("stellar_wallet_key", keyResult.address);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to connect wallet";
      setError(msg);
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setPublicKey(null);
    localStorage.removeItem("stellar_wallet_key");
  }, []);

  const truncatedAddress = publicKey
    ? `${publicKey.slice(0, 4)}...${publicKey.slice(-4)}`
    : null;

  return (
    <WalletContext.Provider
      value={{
        publicKey,
        isConnected: !!publicKey,
        isConnecting,
        error,
        connect,
        disconnect,
        truncatedAddress,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export const useWallet = () => useContext(WalletContext);
