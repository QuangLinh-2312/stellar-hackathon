import { STELLAR_CONFIG } from "@/config/stellar";
import {
  Contract,
  rpc,
  TransactionBuilder,
  Networks,
  BASE_FEE,
  nativeToScVal,
  Address,
  xdr,
} from "@stellar/stellar-sdk";

// ─── Types mirrored from the Rust contract ────────────────────────────────────

export type RentalStatus =
  | "Active"
  | "Completed"
  | "DamageClaimed"
  | "DamageAccepted"
  | "Disputed"
  | "Resolved";

export interface RentalAgreement {
  rental_id: number;
  renter: string;
  owner: string;
  token: string;
  deposit_amount: bigint;
  damage_amount: bigint;
  status: RentalStatus;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const rpcServer = new rpc.Server(STELLAR_CONFIG.RPC_URL);
const contract = new Contract(STELLAR_CONFIG.CONTRACT_ID);

async function signAndSubmit(
  xdrString: string,
  sourcePublicKey: string
): Promise<string> {
  // Sign via Freighter (browser only)
  const { signTransaction } = await import("@stellar/freighter-api");
  
  // Freighter 6.x Options
  // ⚠️ Using 'address' instead of 'accountToSign' based on common v6 usage
  const result = await signTransaction(xdrString, {
    networkPassphrase: STELLAR_CONFIG.NETWORK_PASSPHRASE,
    address: sourcePublicKey,
  });

  if (result.error) throw new Error(result.error.message);

  // Submit signed XDR
  const submitResult = await rpcServer.sendTransaction(
    TransactionBuilder.fromXDR(result.signedTxXdr, Networks.TESTNET)
  );

  if (submitResult.status === "ERROR") {
    throw new Error(`Transaction failed: ${JSON.stringify(submitResult.errorResult)}`);
  }

  // Poll for confirmation
  const hash = submitResult.hash;
  let txPoll = await rpcServer.getTransaction(hash);
  let attempts = 0;

  while (txPoll.status === "NOT_FOUND" && attempts < 30) {
    await new Promise((r) => setTimeout(r, 2000));
    txPoll = await rpcServer.getTransaction(hash);
    attempts++;
  }

  if (txPoll.status === "FAILED") {
    throw new Error("Transaction failed on chain");
  }

  return hash;
}

async function buildAndSimulate(
  sourcePublicKey: string,
  operation: xdr.Operation
): Promise<{ xdr: string }> {
  const account = await rpcServer.getAccount(sourcePublicKey);
  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(operation)
    .setTimeout(30)
    .build();

  const simResult = await rpcServer.simulateTransaction(tx);

  if ("error" in simResult) {
    throw new Error(`Simulation failed: ${simResult.error}`);
  }

  const assembled = rpc.assembleTransaction(tx, simResult);
  return { xdr: assembled.build().toXDR() };
}

// ─── Contract Calls ──────────────────────────────────────────────────────────

export async function createRental(
  renterPublicKey: string,
  ownerPublicKey: string,
  depositAmount: bigint
): Promise<string> {
  const op = contract.call(
    "create_rental",
    new Address(renterPublicKey).toScVal(),
    new Address(ownerPublicKey).toScVal(),
    new Address(STELLAR_CONFIG.TOKEN_ADDRESS).toScVal(),
    nativeToScVal(depositAmount, { type: "i128" })
  );

  const { xdr: txXdr } = await buildAndSimulate(renterPublicKey, op);
  return signAndSubmit(txXdr, renterPublicKey);
}

export async function completeRental(
  ownerPublicKey: string,
  rentalId: number
): Promise<string> {
  const op = contract.call(
    "complete_rental",
    new Address(ownerPublicKey).toScVal(),
    nativeToScVal(rentalId, { type: "u64" })
  );

  const { xdr: txXdr } = await buildAndSimulate(ownerPublicKey, op);
  return signAndSubmit(txXdr, ownerPublicKey);
}

export async function claimDamage(
  ownerPublicKey: string,
  rentalId: number,
  damageAmount: bigint
): Promise<string> {
  const op = contract.call(
    "claim_damage",
    new Address(ownerPublicKey).toScVal(),
    nativeToScVal(rentalId, { type: "u64" }),
    nativeToScVal(damageAmount, { type: "i128" })
  );

  const { xdr: txXdr } = await buildAndSimulate(ownerPublicKey, op);
  return signAndSubmit(txXdr, ownerPublicKey);
}

export async function acceptDamage(
  renterPublicKey: string,
  rentalId: number
): Promise<string> {
  const op = contract.call(
    "accept_damage",
    new Address(renterPublicKey).toScVal(),
    nativeToScVal(rentalId, { type: "u64" })
  );

  const { xdr: txXdr } = await buildAndSimulate(renterPublicKey, op);
  return signAndSubmit(txXdr, renterPublicKey);
}

export async function raiseDispute(
  renterPublicKey: string,
  rentalId: number
): Promise<string> {
  const op = contract.call(
    "raise_dispute",
    new Address(renterPublicKey).toScVal(),
    nativeToScVal(rentalId, { type: "u64" })
  );

  const { xdr: txXdr } = await buildAndSimulate(renterPublicKey, op);
  return signAndSubmit(txXdr, renterPublicKey);
}

export async function resolveDispute(
  adminPublicKey: string,
  rentalId: number,
  ownerAmount: bigint,
  renterAmount: bigint
): Promise<string> {
  const op = contract.call(
    "resolve_dispute",
    new Address(adminPublicKey).toScVal(),
    nativeToScVal(rentalId, { type: "u64" }),
    nativeToScVal(ownerAmount, { type: "i128" }),
    nativeToScVal(renterAmount, { type: "i128" })
  );

  const { xdr: txXdr } = await buildAndSimulate(adminPublicKey, op);
  return signAndSubmit(txXdr, adminPublicKey);
}

// ─── Queries (read-only, no auth needed) ─────────────────────────────────────

function parseStatus(scVal: xdr.ScVal): RentalStatus {
  const statusMap: Record<number, RentalStatus> = {
    0: "Active",
    1: "Completed",
    2: "DamageClaimed",
    3: "DamageAccepted",
    4: "Disputed",
    5: "Resolved",
  };
  // Enum variant is encoded as a u32
  const idx = scVal.u32()?.toString() ?? "0";
  return statusMap[parseInt(idx)] ?? "Active";
}

export async function getRental(rentalId: number): Promise<RentalAgreement | null> {
  try {
    const op = contract.call("get_rental", nativeToScVal(rentalId, { type: "u64" }));
    const tx = new TransactionBuilder(await rpcServer.getAccount(STELLAR_CONFIG.CONTRACT_ID), {
      fee: BASE_FEE,
      networkPassphrase: Networks.TESTNET,
    })
      .addOperation(op)
      .setTimeout(30)
      .build();

    const sim = await rpcServer.simulateTransaction(tx);
    if ("error" in sim) return null;

    if (!sim.result || !sim.result.retval) return null;

    return null; 
  } catch {
    return null;
  }
}

export async function getRentalCount(): Promise<number> {
  try {
    const op = contract.call("get_rental_count");
    const account = await rpcServer.getAccount(STELLAR_CONFIG.CONTRACT_ID);
    const tx = new TransactionBuilder(account, {
      fee: BASE_FEE,
      networkPassphrase: Networks.TESTNET,
    })
      .addOperation(op)
      .setTimeout(30)
      .build();

    const sim = await rpcServer.simulateTransaction(tx);
    if ("error" in sim) return 0;
    
    if (!sim.result || !sim.result.retval) return 0;
    
    // Convert ScVal u64 to number
    return Number(sim.result.retval.u64()?.toString() || "0");
  } catch {
    return 0;
  }
}
