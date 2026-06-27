const STROOP_DECIMALS = 7;
export const ASSET_SYMBOL = "XLM";

export function formatXlm(amount: bigint | number | string): string {
  const n = typeof amount === "bigint" ? Number(amount) : Number(amount);
  if (Number.isNaN(n)) return "0";
  const value = n / 10 ** STROOP_DECIMALS;
  return value % 1 === 0 ? value.toString() : value.toFixed(2);
}

/** @deprecated use formatXlm */
export const formatUSDC = formatXlm;

export function toStroops(xlm: number): bigint {
  return BigInt(Math.round(xlm * 10 ** STROOP_DECIMALS));
}

export function truncateAddress(address: string, chars = 4): string {
  if (address.length <= chars * 2 + 3) return address;
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

export function parseRentalStatus(status: unknown): string {
  if (typeof status === "string") return status;
  if (typeof status === "object" && status !== null) {
    const keys = Object.keys(status);
    if (keys.length > 0) return keys[0];
  }
  return "Unknown";
}

export const STATUS_STYLES: Record<string, string> = {
  Active: "bg-green-500/15 text-green-400 border-green-500/25",
  Completed: "bg-blue-500/15 text-blue-400 border-blue-500/25",
  DamageClaimed: "bg-orange-500/15 text-orange-400 border-orange-500/25",
  "Damage Claimed": "bg-orange-500/15 text-orange-400 border-orange-500/25",
  DamageAccepted: "bg-purple-500/15 text-purple-400 border-purple-500/25",
  "Damage Accepted": "bg-purple-500/15 text-purple-400 border-purple-500/25",
  Disputed: "bg-red-500/15 text-red-400 border-red-500/25",
  Resolved: "bg-gray-500/15 text-gray-400 border-gray-500/25",
};

export const CAR_GRADIENTS = [
  "from-violet-600/40 to-indigo-900/60",
  "from-cyan-600/40 to-blue-900/60",
  "from-emerald-600/40 to-teal-900/60",
  "from-amber-600/40 to-orange-900/60",
  "from-rose-600/40 to-pink-900/60",
  "from-sky-600/40 to-indigo-900/60",
];
