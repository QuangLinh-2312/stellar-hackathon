"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useWallet } from "@/context/WalletContext";
import {
  contractService,
  type RentalAgreement,
} from "@/services/contractService";
import { parseRentalStatus } from "@/lib/utils";

export type RentalFilter = "owner" | "renter" | "disputed" | "all";

const REFRESH_INTERVAL_MS = 15_000;

export function useRentals(filter: RentalFilter = "all") {
  const { publicKey, isConnected } = useWallet();
  const [allRentals, setAllRentals] = useState<RentalAgreement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!publicKey) return;
    try {
      const rentals = await contractService.fetchAllRentals();
      setAllRentals(rentals);
      setError(null);
    } catch (e) {
      console.error(e);
      setError("Failed to load rentals from blockchain.");
    }
  }, [publicKey]);

  useEffect(() => {
    if (!isConnected || !publicKey) {
      setAllRentals([]);
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    async function initialLoad() {
      setIsLoading(true);
      await refresh();
      if (!cancelled) setIsLoading(false);
    }

    initialLoad();

    const interval = setInterval(() => {
      refresh();
    }, REFRESH_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [isConnected, publicKey, refresh]);

  const rentals = useMemo(() => {
    if (!publicKey) return [];

    switch (filter) {
      case "owner":
        return allRentals.filter((r) => r.owner === publicKey);
      case "renter":
        return allRentals.filter((r) => r.renter === publicKey);
      case "disputed":
        return allRentals.filter(
          (r) => parseRentalStatus(r.status) === "Disputed"
        );
      default:
        return allRentals;
    }
  }, [allRentals, filter, publicKey]);

  return { rentals, allRentals, isLoading, error, refresh, setError };
}
