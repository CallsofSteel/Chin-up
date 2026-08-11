"use client";

import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { useMemo, useState } from "react";
import { AccountColumn } from "../components/AccountColumn";
import { classifyAccounts } from "../lib/classifier";
import { executeCleanup, simulateCleanup } from "../lib/cleanup";
import type { CleanupPlan } from "../lib/types";

const emptyPlan: CleanupPlan = { safe: [], spam: [], protected: [] };

export default function Home() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [plan, setPlan] = useState<CleanupPlan>(emptyPlan);
  const [scanState, setScanState] = useState<string>("");
  const [simulationLogs, setSimulationLogs] = useState<string[]>([]);
  const [executionResult, setExecutionResult] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);

  const totalActions = plan.safe.length + plan.spam.length;
  const totalProtected = plan.protected.length;

  const canExecute = useMemo(() => wallet.connected && totalActions > 0 && !isProcessing, [wallet.connected, totalActions, isProcessing]);

  async function handleScan() {
    if (!wallet.publicKey) {
      setScanState("Connect your wallet to begin.");
      return;
    }
    setIsProcessing(true);
    setSimulationLogs([]);
    setExecutionResult("");
    try {
      const result = await classifyAccounts(connection, wallet.publicKey);
      setPlan(result);
      setScanState(`Scan complete. ${result.safe.length} safe, ${result.spam.length} spam, ${result.protected.length} protected.`);
    } catch (error) {
      console.error(error);
      setScanState("Failed to scan wallet accounts.");
    } finally {
      setIsProcessing(false);
    }
  }

  async function handleSimulate() {
    if (!wallet.publicKey) {
      setSimulationLogs(["Wallet not connected"]);
      return;
    }
    setIsProcessing(true);
    try {
      const result = await simulateCleanup(connection, wallet.publicKey, plan);
      setSimulationLogs(result.logs.length ? result.logs : [result.success ? "Simulation succeeded" : "Simulation failed"]);
    } catch (error) {
      console.error(error);
      setSimulationLogs(["Simulation error. Check console for details."]);
    } finally {
      setIsProcessing(false);
    }
  }

  async function handleExecute() {
    setIsProcessing(true);
    try {
      const outcome = await executeCleanup(connection, wallet, plan);
      if (outcome.error) {
        setExecutionResult(outcome.error);
      } else if (outcome.signature) {
        setExecutionResult(`Cleanup executed. Signature: ${outcome.signature}`);
      }
    } catch (error) {
      console.error(error);
      setExecutionResult("Execution failed. Check console for details.");
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-10 px-6 py-12">
      <header className="flex flex-col items-start gap-6 rounded-2xl border border-white/10 bg-black/30 p-8 shadow-xl md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-phoenix-orange to-amber-500 text-2xl font-bold">
            🔥
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight">Phoenix Clean</h1>
            <p className="text-lg text-zinc-300">Rise from the ashes. Reclaim your SOL.</p>
          </div>
        </div>
        <div className="flex flex-col items-start gap-3 md:items-end">
          <WalletMultiButton className="wallet-adapter-button !bg-phoenix-orange !text-black" />
          <button
            onClick={handleScan}
            disabled={isProcessing || !wallet.connected}
            className="rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isProcessing ? "Scanning..." : "Scan Wallet"}
          </button>
          {scanState && <p className="text-xs text-zinc-400">{scanState}</p>}
        </div>
      </header>

      <section className="grid gap-6 md:grid-cols-3">
        <AccountColumn
          title="Safe to Close"
          subtitle="Empty token accounts ready to purge."
          accentClass="text-emerald-400"
          accounts={plan.safe}
        />
        <AccountColumn
          title="Spam Burnable"
          subtitle="Tokens flagged for burning."
          accentClass="text-amber-400"
          accounts={plan.spam}
        />
        <AccountColumn
          title="Protected"
          subtitle="Allowlisted or Pyth-protected assets."
          accentClass="text-sky-400"
          accounts={plan.protected}
        />
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-black/30 p-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="rounded-lg border border-white/5 bg-white/5 px-4 py-2 text-sm">
            <span className="text-zinc-400">Actions queued:</span> <span className="font-semibold">{totalActions}</span>
          </div>
          <div className="rounded-lg border border-white/5 bg-white/5 px-4 py-2 text-sm">
            <span className="text-zinc-400">Protected accounts:</span> <span className="font-semibold">{totalProtected}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-4">
          <button
            onClick={handleSimulate}
            disabled={!wallet.connected || isProcessing || totalActions === 0}
            className="rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isProcessing ? "Processing..." : "Simulate"}
          </button>
          <button
            onClick={handleExecute}
            disabled={!canExecute}
            className="rounded-lg bg-phoenix-orange px-6 py-2 text-sm font-semibold text-black transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Execute Cleanup
          </button>
        </div>
        {simulationLogs.length > 0 && (
          <div className="rounded-lg border border-white/5 bg-black/40 p-4">
            <h3 className="text-sm font-semibold text-zinc-200">Simulation Logs</h3>
            <ul className="mt-2 space-y-1 text-xs text-zinc-400">
              {simulationLogs.map((log, idx) => (
                <li key={idx}>{log}</li>
              ))}
            </ul>
          </div>
        )}
        {executionResult && (
          <p className="text-sm text-emerald-400">{executionResult}</p>
        )}
      </section>
    </main>
  );
}
