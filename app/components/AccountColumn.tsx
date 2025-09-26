"use client";

import type { ReactNode } from "react";
import { formatTokenAmount } from "../lib/utils";
import type { ClassifiedAccount } from "../lib/types";

interface Props {
  title: string;
  subtitle: string;
  accentClass: string;
  children?: ReactNode;
  accounts: ClassifiedAccount[];
}

export function AccountColumn({ title, subtitle, accentClass, accounts, children }: Props) {
  return (
    <section className="flex flex-col rounded-xl border border-white/10 bg-zinc-900/60 p-4 shadow-lg">
      <header className="mb-3 flex items-center justify-between">
        <div>
          <h2 className={`text-xl font-semibold ${accentClass}`}>{title}</h2>
          <p className="text-sm text-zinc-400">{subtitle}</p>
        </div>
        {children}
      </header>
      <div className="space-y-3 overflow-y-auto">
        {accounts.length === 0 ? (
          <p className="text-sm text-zinc-500">Nothing here yet.</p>
        ) : (
          accounts.map((account) => (
            <article
              key={account.pubkey.toBase58()}
              className="rounded-lg border border-white/5 bg-black/30 p-3 text-sm"
            >
              <p className="font-mono text-xs text-zinc-400 break-all">{account.pubkey.toBase58()}</p>
              <p className="mt-1 font-medium">
                {account.symbol ?? account.mint.toBase58().slice(0, 6)} • {formatTokenAmount(account.amount, account.decimals)}
              </p>
              {"reason" in account && (
                <p className="text-xs text-zinc-500">{account.reason}</p>
              )}
            </article>
          ))
        )}
      </div>
    </section>
  );
}
