import { Connection, PublicKey } from "@solana/web3.js";
import { ALLOWLIST } from "./allowlist";
import type { CleanupPlan, SafeAccount, SpamAccount, ProtectedAccount } from "./types";

const PYTH_PRICE_MINTS = new Set<string>([
  "J83w4HKmS4B6j6YhjEAVv5K5qh3bT6z9x2nPR9LF8iPi",
  "9wFFm1vWk7M3aAsbsX7RzjB9Rt6oDRo5uQCBqMiy6vK9"
]);

export async function classifyAccounts(connection: Connection, owner: PublicKey): Promise<CleanupPlan> {
  const response = await connection.getParsedTokenAccountsByOwner(owner, {
    programId: new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA")
  });

  const safe: SafeAccount[] = [];
  const spam: SpamAccount[] = [];
  const protectedAccounts: ProtectedAccount[] = [];

  for (const { pubkey, account } of response.value) {
    const data = account.data as any;
    const parsedInfo = data?.parsed?.info;
    if (!parsedInfo) continue;

    const mint = new PublicKey(parsedInfo.mint);
    const amountRaw = BigInt(parsedInfo.tokenAmount.amount ?? "0");
    const decimals = Number(parsedInfo.tokenAmount.decimals ?? 0);
    const symbol = parsedInfo.tokenAmount.uiAmountString as string | undefined;

    if (amountRaw === 0n) {
      safe.push({ pubkey, mint, amount: amountRaw, decimals, symbol, category: "safe" });
      continue;
    }

    if (ALLOWLIST.has(mint.toBase58())) {
      protectedAccounts.push({
        pubkey,
        mint,
        amount: amountRaw,
        decimals,
        symbol,
        category: "protected",
        reason: "Allowlisted token"
      });
      continue;
    }

    if (PYTH_PRICE_MINTS.has(mint.toBase58())) {
      protectedAccounts.push({
        pubkey,
        mint,
        amount: amountRaw,
        decimals,
        symbol,
        category: "protected",
        reason: "Tracked by Pyth price feed"
      });
      continue;
    }

    spam.push({
      pubkey,
      mint,
      amount: amountRaw,
      decimals,
      symbol,
      category: "spam",
      reason: "Not in allowlist and non-zero balance"
    });
  }

  return { safe, spam, protected: protectedAccounts };
}
