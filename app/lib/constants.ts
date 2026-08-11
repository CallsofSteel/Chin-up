import { PublicKey } from "@solana/web3.js";

export const PHOENIX_PROGRAM_ID = new PublicKey("YourProgramIdHere11111111111111111111111111111");
export const CONFIG_PDA = new PublicKey("ConfigAddressToReplace111111111111111111111111");
export const TREASURY_ADDRESS = new PublicKey("TreasuryAddressToReplace11111111111111111111");
export const FEE_LAMPORTS_PER_ACTION = 1_000_000; // 0.001 SOL
export const FEE_CAP_LAMPORTS = 500_000_000; // 0.5 SOL
