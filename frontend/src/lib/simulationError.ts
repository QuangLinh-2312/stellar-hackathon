export function parseSimulationError(raw: string): string {
  const lower = raw.toLowerCase();

  if (lower.includes("insufficient balance") || lower.includes("underfunded")) {
    return (
      "Insufficient XLM balance for this deposit. " +
      "Get free testnet XLM: https://laboratory.stellar.org/#account-creator?network=testnet"
    );
  }

  if (lower.includes("trustline entry is missing")) {
    return "Token trustline error — app should use native XLM. Check NEXT_PUBLIC_TOKEN_ADDRESS in .env.local.";
  }

  if (lower.includes("deposit must be positive")) {
    return "Deposit amount must be greater than zero.";
  }

  if (lower.includes("caller is not the owner")) {
    return "Only the car owner can perform this action.";
  }

  if (lower.includes("caller is not the renter")) {
    return "Only the renter can perform this action.";
  }

  if (raw.length > 280) {
    return `Transaction simulation failed: ${raw.slice(0, 280)}…`;
  }

  return `Transaction simulation failed: ${raw}`;
}
