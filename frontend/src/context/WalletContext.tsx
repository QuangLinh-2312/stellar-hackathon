"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { STELLAR_CONFIG } from "@/config/stellar";

interface WalletContextType {
  publicKey: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  isValidating: boolean;
  error: string | null;
  isAdmin: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  truncatedAddress: string | null;
}

const WalletContext = createContext<WalletContextType>({
  publicKey: null,
  isConnected: false,
  isConnecting: false,
  isValidating: true,
  error: null,
  isAdmin: false,
  connect: async () => {},
  disconnect: () => {},
  truncatedAddress: null,
});

export function WalletProvider({ children }: { children: ReactNode }) {
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isValidating, setIsValidating] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const disconnect = useCallback(() => {
    setPublicKey(null);
    localStorage.removeItem("stellar_wallet_key");
  }, []);

  // Restore and validate session with Freighter
  useEffect(() => {
    async function validateSession() {
      const saved = localStorage.getItem("stellar_wallet_key");
      if (!saved) {
        setIsValidating(false);
        return;
      }

      try {
        const freighter = await import("@stellar/freighter-api");
        const connResult = await freighter.isConnected();

        if (!connResult.isConnected) {
          localStorage.removeItem("stellar_wallet_key");
          setIsValidating(false);
          return;
        }

        const keyResult = await freighter.getAddress();
        if (keyResult.error || keyResult.address !== saved) {
          localStorage.removeItem("stellar_wallet_key");
          setIsValidating(false);
          return;
        }

        setPublicKey(keyResult.address);
      } catch {
        localStorage.removeItem("stellar_wallet_key");
      } finally {
        setIsValidating(false);
      }
    }

    validateSession();
  }, []);

  const connect = useCallback(async () => {
    setIsConnecting(true);
    setError(null);

    try {
      const freighter = await import("@stellar/freighter-api");

      const connResult = await freighter.isConnected();
      if (!connResult.isConnected) {
        setError(
          "Freighter wallet not found. Please install the Freighter extension."
        );
        return;
      }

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

  const truncatedAddress = publicKey
    ? `${publicKey.slice(0, 4)}...${publicKey.slice(-4)}`
    : null;

  const isAdmin = publicKey === STELLAR_CONFIG.ADMIN_ADDRESS;

  return (
    <WalletContext.Provider
      value={{
        publicKey,
        isConnected: !!publicKey,
        isConnecting,
        isValidating,
        error,
        isAdmin,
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
