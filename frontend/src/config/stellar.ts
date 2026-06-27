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

  // Native XLM (SAC) on Testnet — no trustline required
  TOKEN_ADDRESS:
    process.env.NEXT_PUBLIC_TOKEN_ADDRESS ??
    "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC",

  // Stellar Explorer
  EXPLORER_URL: "https://stellar.expert/explorer/testnet",

  // Admin address (from deployment)
  ADMIN_ADDRESS:
    process.env.NEXT_PUBLIC_ADMIN_ADDRESS ??
    "GASOYDH5B6ISMGEYRK5JNAC2WTADMTPP544SMP2XWHNHEKZGMW223KYV",

  // Set to true after redeploying contract with car_id support
  CONTRACT_HAS_CAR_ID:
    process.env.NEXT_PUBLIC_CONTRACT_HAS_CAR_ID === "true",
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
