import { STELLAR_CONFIG } from "@/config/stellar";
import { parseSimulationError } from "@/lib/simulationError";
import {
  rpc,
  TransactionBuilder,
  Networks,
  BASE_FEE,
  nativeToScVal,
  Address,
  scValToNative,
  xdr,
  Account,
  Operation,
} from "@stellar/stellar-sdk";

const DUMMY_ACCOUNT =
  "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF";

export type RentalStatus =
  | "Active"
  | "Completed"
  | "DamageClaimed"
  | "DamageAccepted"
  | "Disputed"
  | "Resolved";

export interface RentalAgreement {
  rental_id: number | bigint;
  renter: string;
  owner: string;
  token: string;
  deposit_amount: bigint | number;
  damage_amount: bigint | number;
  car_id?: number | bigint;
  status: RentalStatus | Record<string, unknown> | string;
}

export interface TxResult {
  hash: string;
  returnValue?: unknown;
}

class StellarContractService {
  private server = new rpc.Server(STELLAR_CONFIG.RPC_URL);
  private passphrase = STELLAR_CONFIG.NETWORK_PASSPHRASE;

  private async signAndSubmit(
    xdrString: string,
    sourcePublicKey: string
  ): Promise<string> {
    const { signTransaction } = await import("@stellar/freighter-api");

    const result = await signTransaction(xdrString, {
      networkPassphrase: this.passphrase,
      address: sourcePublicKey,
    });

    if (result.error) throw new Error(result.error.message);

    const submitResult = await this.server.sendTransaction(
      TransactionBuilder.fromXDR(result.signedTxXdr, Networks.TESTNET)
    );

    if (submitResult.status === "ERROR") {
      throw new Error(
        `Transaction failed: ${JSON.stringify(submitResult.errorResult)}`
      );
    }

    const hash = submitResult.hash;
    let txPoll = await this.server.getTransaction(hash);
    let attempts = 0;

    while (txPoll.status === "NOT_FOUND" && attempts < 30) {
      await new Promise((r) => setTimeout(r, 2000));
      txPoll = await this.server.getTransaction(hash);
      attempts++;
    }

    if (txPoll.status === "FAILED") {
      throw new Error("Transaction failed on chain");
    }

    return hash;
  }

  private async simulateRead<T>(
    functionName: string,
    args: xdr.ScVal[] = []
  ): Promise<T | null> {
    try {
      const source = new Account(DUMMY_ACCOUNT, "0");
      const tx = new TransactionBuilder(source, {
        fee: BASE_FEE,
        networkPassphrase: this.passphrase,
      })
        .addOperation(
          Operation.invokeContractFunction({
            contract: STELLAR_CONFIG.CONTRACT_ID,
            function: functionName,
            args,
          })
        )
        .setTimeout(30)
        .build();

      const sim = await this.server.simulateTransaction(tx);
      if (!rpc.Api.isSimulationSuccess(sim) || !sim.result?.retval) return null;
      return scValToNative(sim.result.retval) as T;
    } catch {
      return null;
    }
  }

  private async invokeMutation(
    sourcePublicKey: string,
    functionName: string,
    scValArgs: xdr.ScVal[]
  ): Promise<TxResult> {
    const account = await this.server.getAccount(sourcePublicKey);
    const tx = new TransactionBuilder(account, {
      fee: BASE_FEE,
      networkPassphrase: this.passphrase,
    })
      .addOperation(
        Operation.invokeContractFunction({
          contract: STELLAR_CONFIG.CONTRACT_ID,
          function: functionName,
          args: scValArgs,
        })
      )
      .setTimeout(30)
      .build();

    const sim = await this.server.simulateTransaction(tx);

    if (!rpc.Api.isSimulationSuccess(sim)) {
      const err =
        "error" in sim && sim.error ? String(sim.error) : "Unknown simulation error";
      throw new Error(parseSimulationError(err));
    }

    const returnValue = sim.result?.retval
      ? scValToNative(sim.result.retval)
      : undefined;

    const assembled = rpc.assembleTransaction(tx, sim);
    const hash = await this.signAndSubmit(
      assembled.build().toXDR(),
      sourcePublicKey
    );

    return { hash, returnValue };
  }

  async fetchAllRentals(): Promise<RentalAgreement[]> {
    const result = await this.simulateRead<RentalAgreement[]>("get_all_rentals");
    return result ?? [];
  }

  async getRental(rentalId: number): Promise<RentalAgreement | null> {
    return this.simulateRead<RentalAgreement>("get_rental", [
      nativeToScVal(rentalId, { type: "u64" }),
    ]);
  }

  async getRentalCount(): Promise<number> {
    const count = await this.simulateRead<number>("get_rental_count");
    return count ?? 0;
  }

  async getAdmin(): Promise<string | null> {
    return this.simulateRead<string>("get_admin");
  }

  async createRental(
    renterPublicKey: string,
    ownerPublicKey: string,
    carId: number,
    depositAmount: bigint
  ): Promise<TxResult> {
    const baseArgs = [
      new Address(renterPublicKey).toScVal(),
      new Address(ownerPublicKey).toScVal(),
      new Address(STELLAR_CONFIG.TOKEN_ADDRESS).toScVal(),
    ];

    const args = STELLAR_CONFIG.CONTRACT_HAS_CAR_ID
      ? [
          ...baseArgs,
          nativeToScVal(carId, { type: "u64" }),
          nativeToScVal(depositAmount, { type: "i128" }),
        ]
      : [...baseArgs, nativeToScVal(depositAmount, { type: "i128" })];

    return this.invokeMutation(renterPublicKey, "create_rental", args);
  }

  async completeRental(
    ownerPublicKey: string,
    rentalId: number
  ): Promise<TxResult> {
    return this.invokeMutation(ownerPublicKey, "complete_rental", [
      new Address(ownerPublicKey).toScVal(),
      nativeToScVal(rentalId, { type: "u64" }),
    ]);
  }

  async claimDamage(
    ownerPublicKey: string,
    rentalId: number,
    damageAmount: bigint
  ): Promise<TxResult> {
    return this.invokeMutation(ownerPublicKey, "claim_damage", [
      new Address(ownerPublicKey).toScVal(),
      nativeToScVal(rentalId, { type: "u64" }),
      nativeToScVal(damageAmount, { type: "i128" }),
    ]);
  }

  async acceptDamage(
    renterPublicKey: string,
    rentalId: number
  ): Promise<TxResult> {
    return this.invokeMutation(renterPublicKey, "accept_damage", [
      new Address(renterPublicKey).toScVal(),
      nativeToScVal(rentalId, { type: "u64" }),
    ]);
  }

  async raiseDispute(
    renterPublicKey: string,
    rentalId: number
  ): Promise<TxResult> {
    return this.invokeMutation(renterPublicKey, "raise_dispute", [
      new Address(renterPublicKey).toScVal(),
      nativeToScVal(rentalId, { type: "u64" }),
    ]);
  }

  async resolveDispute(
    adminPublicKey: string,
    rentalId: number,
    ownerAmount: bigint,
    renterAmount: bigint
  ): Promise<TxResult> {
    return this.invokeMutation(adminPublicKey, "resolve_dispute", [
      new Address(adminPublicKey).toScVal(),
      nativeToScVal(rentalId, { type: "u64" }),
      nativeToScVal(ownerAmount, { type: "i128" }),
      nativeToScVal(renterAmount, { type: "i128" }),
    ]);
  }
}

export const contractService = new StellarContractService();
