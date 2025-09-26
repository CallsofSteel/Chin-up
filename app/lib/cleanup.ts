import { Buffer } from "buffer";
import { Connection, PublicKey, SystemProgram, Transaction } from "@solana/web3.js";
import {
  TOKEN_PROGRAM_ID,
  createCloseAccountInstruction,
  createBurnInstruction
} from "@solana/spl-token";
import type { WalletContextState } from "@solana/wallet-adapter-react";
import { AnchorProvider, BN, Idl, Program } from "@coral-xyz/anchor";
import bs58 from "bs58";
import phoenixIdl from "../idl/phoenix_clean.json";
import {
  CONFIG_PDA,
  FEE_CAP_LAMPORTS,
  FEE_LAMPORTS_PER_ACTION,
  PHOENIX_PROGRAM_ID,
  TREASURY_ADDRESS
} from "./constants";
import type { CleanupPlan, SimulationOutcome, ExecutionOutcome } from "./types";

function buildInstructions(plan: CleanupPlan, owner: PublicKey) {
  const instructions = [];

  for (const account of plan.safe) {
    instructions.push(
      createCloseAccountInstruction(account.pubkey, owner, owner, [], TOKEN_PROGRAM_ID)
    );
  }

  for (const account of plan.spam) {
    const amount = Number(account.amount);
    if (amount > 0) {
      instructions.push(
        createBurnInstruction(account.pubkey, account.mint, owner, amount, [], TOKEN_PROGRAM_ID)
      );
    }
    instructions.push(
      createCloseAccountInstruction(account.pubkey, owner, owner, [], TOKEN_PROGRAM_ID)
    );
  }

  const totalActions = plan.safe.length + plan.spam.length;
  const feeLamports = Math.min(totalActions * FEE_LAMPORTS_PER_ACTION, FEE_CAP_LAMPORTS);
  if (feeLamports > 0) {
    instructions.push(
      SystemProgram.transfer({ fromPubkey: owner, toPubkey: TREASURY_ADDRESS, lamports: feeLamports })
    );
  }

  return { instructions, totalActions };
}

export async function simulateCleanup(
  connection: Connection,
  owner: PublicKey,
  plan: CleanupPlan
): Promise<SimulationOutcome> {
  const { instructions } = buildInstructions(plan, owner);
  const { blockhash } = await connection.getLatestBlockhash();
  const tx = new Transaction({ feePayer: owner });
  tx.recentBlockhash = blockhash;
  instructions.forEach((ix) => tx.add(ix));
  const result = await connection.simulateTransaction(tx, undefined, { sigVerify: false });
  return {
    success: !result.value.err,
    logs: result.value.logs ?? []
  };
}

async function recordCleanup(
  connection: Connection,
  wallet: WalletContextState,
  actions: number,
  signature: string
) {
  if (!wallet.publicKey || !wallet.signTransaction) return;
  const provider = new AnchorProvider(connection, wallet as unknown as any, {
    commitment: "confirmed"
  });
  const program = new Program(phoenixIdl as Idl, PHOENIX_PROGRAM_ID, provider);
  const decoded = bs58.decode(signature);
  const proof = new Uint8Array(32);
  proof.set(decoded.slice(0, 32));

  await program.methods
    .recordCleanup(new BN(actions), Array.from(proof) as number[])
    .accounts({
      config: CONFIG_PDA,
      user: wallet.publicKey,
      treasury: TREASURY_ADDRESS,
      userEntry: PublicKey.findProgramAddressSync([
        Buffer.from("user-entry"),
        wallet.publicKey.toBuffer()
      ], PHOENIX_PROGRAM_ID)[0],
      systemProgram: SystemProgram.programId
    })
    .rpc();
}

export async function executeCleanup(
  connection: Connection,
  wallet: WalletContextState,
  plan: CleanupPlan
): Promise<ExecutionOutcome> {
  if (!wallet.publicKey) {
    return { error: "Wallet not connected" };
  }
  const owner = wallet.publicKey;
  const { instructions, totalActions } = buildInstructions(plan, owner);
  if (instructions.length === 0) {
    return { error: "No actions to execute" };
  }

  const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();
  const tx = new Transaction({ feePayer: owner });
  tx.recentBlockhash = blockhash;
  instructions.forEach((ix) => tx.add(ix));

  const signature = await wallet.sendTransaction(tx, connection);
  await connection.confirmTransaction({
    signature,
    blockhash,
    lastValidBlockHeight
  });

  await recordCleanup(connection, wallet, totalActions, signature);
  return { signature };
}
