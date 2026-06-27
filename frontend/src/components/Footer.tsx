import { STELLAR_CONFIG } from "@/config/stellar";

export default function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted">
        <p>StellarDrive — Decentralized car rental escrow on Stellar Testnet</p>
        <a
          href={`${STELLAR_CONFIG.EXPLORER_URL}/contract/${STELLAR_CONFIG.CONTRACT_ID}`}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-accent transition-colors font-mono"
        >
          View Contract
        </a>
      </div>
    </footer>
  );
}
