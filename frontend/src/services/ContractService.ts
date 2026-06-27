import { 
  rpc, 
  Transaction, 
  TransactionBuilder, 
  xdr, 
  Address, 
  scValToNative, 
  nativeToScVal,
  Account,
  Operation
} from "@stellar/stellar-sdk";
import { STELLAR_CONFIG } from "../config/stellar";

export class ContractService {
  private server: rpc.Server;
  private networkPassphrase: string;
  private contractId: string;

  constructor() {
    this.server = new rpc.Server(STELLAR_CONFIG.RPC_URL);
    this.networkPassphrase = STELLAR_CONFIG.NETWORK_PASSPHRASE;
    this.contractId = STELLAR_CONFIG.CONTRACT_ID;
  }

  /**
   * Fetches all rental agreements from the contract
   */
  async fetchAllRentals() {
    try {
      // Simulate with a dummy account
      const source = new Account("GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF", "0");
      const tx = new TransactionBuilder(
        source,
        { fee: "100", networkPassphrase: this.networkPassphrase }
      )
      .addOperation(
        Operation.invokeContractFunction({
          contract: this.contractId,
          function: "get_all_rentals",
          args: []
        })
      )
      .setTimeout(30)
      .build();

      const response = await this.server.simulateTransaction(tx);

      if (rpc.Api.isSimulationSuccess(response) && response.result) {
        return scValToNative(response.result.retval);
      }
      return [];
    } catch (error) {
      console.error("Error fetching rentals:", error);
      return [];
    }
  }

  /**
   * Renter locks funds to create a new rental
   */
  async createRental(renter: string, owner: string, token: string, amount: number) {
    const account = await this.server.getAccount(renter);
    const tx = new TransactionBuilder(
      account,
      { fee: "1000", networkPassphrase: this.networkPassphrase }
    )
    .addOperation(
      Operation.invokeContractFunction({
        contract: this.contractId,
        function: "create_rental",
        args: [
          Address.fromString(renter).toScVal(),
          Address.fromString(owner).toScVal(),
          Address.fromString(token).toScVal(),
          nativeToScVal(amount, { type: "i128" }),
        ]
      })
    )
    .setTimeout(30)
    .build();

    return this.signAndSubmit(tx);
  }

  /**
   * Owner confirms car return and releases funds
   */
  async completeRental(owner: string, rentalId: number) {
    const account = await this.server.getAccount(owner);
    const tx = new TransactionBuilder(
      account,
      { fee: "1000", networkPassphrase: this.networkPassphrase }
    )
    .addOperation(
      Operation.invokeContractFunction({
        contract: this.contractId,
        function: "complete_rental",
        args: [
          Address.fromString(owner).toScVal(),
          nativeToScVal(rentalId, { type: "u64" }),
        ]
      })
    )
    .setTimeout(30)
    .build();

    return this.signAndSubmit(tx);
  }

  /**
   * Owner claims part of the deposit for damages
   */
  async claimDamage(owner: string, rentalId: number, amount: number) {
    const account = await this.server.getAccount(owner);
    const tx = new TransactionBuilder(
      account,
      { fee: "1000", networkPassphrase: this.networkPassphrase }
    )
    .addOperation(
      Operation.invokeContractFunction({
        contract: this.contractId,
        function: "claim_damage",
        args: [
          Address.fromString(owner).toScVal(),
          nativeToScVal(rentalId, { type: "u64" }),
          nativeToScVal(amount, { type: "i128" }),
        ]
      })
    )
    .setTimeout(30)
    .build();

    return this.signAndSubmit(tx);
  }

  /**
   * Renter accepts the damage claim
   */
  async acceptDamage(renter: string, rentalId: number) {
    const account = await this.server.getAccount(renter);
    const tx = new TransactionBuilder(
      account,
      { fee: "1000", networkPassphrase: this.networkPassphrase }
    )
    .addOperation(
      Operation.invokeContractFunction({
        contract: this.contractId,
        function: "accept_damage",
        args: [
          Address.fromString(renter).toScVal(),
          nativeToScVal(rentalId, { type: "u64" }),
        ]
      })
    )
    .setTimeout(30)
    .build();

    return this.signAndSubmit(tx);
  }

  /**
   * Signs and submits a transaction using Freighter
   */
  private async signAndSubmit(tx: Transaction) {
    const freighter = await import("@stellar/freighter-api");
    
    // signTransaction expects XDR string and returns XDR string
    const result = await freighter.signTransaction(tx.toXDR(), {
      networkPassphrase: this.networkPassphrase,
    });
    
    // result can be a string or an object with signedTxXdr
    const signedTxXdr = typeof result === 'string' ? result : (result as any).signedTxXdr;

    const res = await this.server.sendTransaction(new Transaction(signedTxXdr, this.networkPassphrase));
    
    if (res.status === "PENDING") {
      return this.pollTransaction(res.hash);
    }
    throw new Error(`Transaction failed: ${JSON.stringify(res)}`);
  }

  private async pollTransaction(hash: string): Promise<any> {
    for (let i = 0; i < 15; i++) {
      const res = await this.server.getTransaction(hash);
      if (res.status === rpc.Api.GetTransactionStatus.SUCCESS) {
        return res;
      }
      if (res.status === rpc.Api.GetTransactionStatus.FAILED) {
        throw new Error("Transaction failed on-chain");
      }
      await new Promise(r => setTimeout(r, 2000));
    }
    throw new Error("Timeout waiting for transaction confirmation");
  }
}

export const contractService = new ContractService();
