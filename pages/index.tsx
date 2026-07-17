import React, { useState } from 'react';
import { useConnect } from 'wagmi';

export default function Home() {
  const [problem, setProblem] = useState('');
  const { connectAsync, connectors } = useConnect();

  const handleConnect = async () => {
    const coinbaseConnector = connectors.find((connector) => connector.id === 'coinbaseWalletSDK') ?? connectors[0];

    if (!coinbaseConnector) {
      return;
    }

    await connectAsync({ connector: coinbaseConnector });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-indigo-950 text-white font-sans selection:bg-indigo-500/30">
      {/* Header */}
      <header className="border-b border-white/5 backdrop-blur-xl bg-slate-950/20 fixed top-0 w-full z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center font-bold tracking-tighter text-lg shadow-lg shadow-indigo-500/20">
              P
            </div>
            <span className="font-semibold tracking-tight text-lg bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">Protocol Studio</span>
          </div>
          <button className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm font-medium hover:bg-white/10 transition-all duration-200 active:scale-98">
            Connect
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-32 max-w-4xl mx-auto px-6 pb-24">
        {/* Hero Section */}
        <div className="text-center space-y-6 mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-medium text-indigo-300">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
            Base Mainnet Core Infrastructure
          </div>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white via-slate-200 to-slate-500 max-w-2xl mx-auto leading-[1.1]">
            Turn systemic friction into hyper-scalable code.
          </h1>
          <p className="text-slate-400 text-lg max-w-xl mx-auto leading-relaxed">
            A specialized pipeline for deploying autonomous protocol modules, permissionless primitives, and resilient Web3 primitives.
          </p>
        </div>

        {/* Action Grid */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Drop a Problem Card */}
          <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-8 backdrop-blur-md relative overflow-hidden group hover:border-indigo-500/30 transition-all duration-300">
            <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 blur-3xl rounded-full" />
            <h3 className="text-xl font-semibold mb-3">Drop a Problem</h3>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed">
              Describe a high-impact architectural bottleneck, MEV issue, or smart contract exploit vector that needs immediate attention.
            </p>
            <div className="space-y-4">
              <textarea
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                placeholder="Paste code snippet or explain the structural exploit..."
                className="w-full h-32 bg-slate-950/50 border border-white/10 rounded-2xl p-4 text-sm text-slate-300 placeholder-slate-600 focus:outline-none focus:border-indigo-500/50 transition-colors duration-200 resize-none"
              />
              <button onClick={handleConnect} className="w-full py-3 rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-500 text-sm font-semibold shadow-lg shadow-indigo-500/20 hover:opacity-90 transition-all duration-200 active:scale-98">
                Drop a Problem
              </button>
            </div>
          </div>

          {/* Claim a Build Card */}
          <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-8 backdrop-blur-md relative overflow-hidden group hover:border-violet-500/30 transition-all duration-300 flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-48 h-48 bg-violet-500/5 blur-3xl rounded-full" />
            <div>
              <h3 className="text-xl font-semibold mb-3">Claim a Build</h3>
              <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                Review verified community specifications, claim open bounty contracts, and instantly push production-grade code directly into production.
              </p>
            </div>
            <div className="pt-4">
              <button onClick={handleConnect} className="w-full py-4 rounded-2xl bg-white text-slate-950 text-sm font-bold hover:bg-slate-100 transition-all duration-200 active:scale-98 shadow-xl shadow-white/5">
                Claim a Build
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
