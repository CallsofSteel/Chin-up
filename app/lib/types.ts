import type { PublicKey } from "@solana/web3.js";

export type CleanupCategory = "safe" | "spam" | "protected";

export interface ClassifiedAccountBase {
  pubkey: PublicKey;
  mint: PublicKey;
  amount: bigint;
  decimals: number;
  symbol?: string;
}

export interface SafeAccount extends ClassifiedAccountBase {
  category: "safe";
}

export interface SpamAccount extends ClassifiedAccountBase {
  category: "spam";
  reason: string;
}

export interface ProtectedAccount extends ClassifiedAccountBase {
  category: "protected";
  reason: string;
}

export type ClassifiedAccount = SafeAccount | SpamAccount | ProtectedAccount;

export interface CleanupPlan {
  safe: SafeAccount[];
  spam: SpamAccount[];
  protected: ProtectedAccount[];
}

export interface SimulationOutcome {
  success: boolean;
  logs: string[];
}

export interface ExecutionOutcome {
  signature?: string;
  error?: string;
}
