// Stellar network configuration for StellarDrive
// ⚠️  Update CONTRACT_ID after deploying to Testnet

export const STELLAR_CONFIG = {
  // Network
  NETWORK: "TESTNET" as const,
  RPC_URL: "https://soroban-testnet.stellar.org:443",
  NETWORK_PASSPHRASE: "Test SDF Network ; September 2015",
  HORIZON_URL: "https://horizon-testnet.stellar.org",

  // Contract — replace with actual deployed Contract ID
  CONTRACT_ID:
    process.env.NEXT_PUBLIC_CONTRACT_ID ??
    "CAFGQHDUN42MJGPJU5SNXED5KAQKI3ISOHR7ZQXULIXVBJ3FYR6CIVEP",

  // Testnet USDC-like token (use Testnet USDC or deploy own)
  TOKEN_ADDRESS:
    process.env.NEXT_PUBLIC_TOKEN_ADDRESS ??
    "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA",

  // Stellar Explorer
  EXPLORER_URL: "https://stellar.expert/explorer/testnet",
};

export const RENTAL_STATUS_LABELS: Record<number, string> = {
  0: "Active",
  1: "Completed",
  2: "Damage Claimed",
  3: "Damage Accepted",
  4: "Disputed",
  5: "Resolved",
};

export const RENTAL_STATUS_COLORS: Record<number, string> = {
  0: "#22c55e",  // green - active
  1: "#3b82f6",  // blue - completed
  2: "#f97316",  // orange - damage claimed
  3: "#8b5cf6",  // purple - damage accepted
  4: "#ef4444",  // red - disputed
  5: "#6b7280",  // gray - resolved
};
