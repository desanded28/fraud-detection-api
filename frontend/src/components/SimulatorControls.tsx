import { useState } from 'react';

interface SimulatorControlsProps {
  onAction: () => void;
}

export default function SimulatorControls({ onAction }: SimulatorControlsProps) {
  const [count, setCount] = useState(10);
  const [generating, setGenerating] = useState(false);
  const [attacking, setAttacking] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const generate = async () => {
    setGenerating(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/simulator/generate/${count}`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        const total = Array.isArray(data) ? data.length : count;
        setMessage({ text: `Generated ${total} transactions`, type: 'success' });
        onAction();
      } else {
        setMessage({ text: 'Generation failed', type: 'error' });
      }
    } catch {
      setMessage({ text: 'Network error', type: 'error' });
    } finally {
      setGenerating(false);
    }
  };

  const attack = async () => {
    setAttacking(true);
    setMessage(null);
    try {
      const res = await fetch('/api/simulator/attack', { method: 'POST' });
      if (res.ok) {
        setMessage({ text: 'Fraud attack simulated!', type: 'success' });
        onAction();
      } else {
        setMessage({ text: 'Attack simulation failed', type: 'error' });
      }
    } catch {
      setMessage({ text: 'Network error', type: 'error' });
    } finally {
      setAttacking(false);
    }
  };

  return (
    <div className="glass-card p-6 opacity-0 animate-slide-up stagger-4">
      <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
        <svg className="w-5 h-5 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        Simulator Controls
      </h2>

      {/* Generate section */}
      <div className="space-y-4">
        <div>
          <label className="block text-xs text-white/40 mb-2 uppercase tracking-wider">
            Generate Test Transactions
          </label>
          <div className="flex gap-3">
            <div className="flex items-center gap-2 flex-1">
              <input
                type="range"
                min={1}
                max={100}
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="flex-1 h-2 bg-white/10 rounded-full appearance-none cursor-pointer
                  [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
                  [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-teal-500
                  [&::-webkit-slider-thumb]:shadow-md
                  [&::-webkit-slider-thumb]:cursor-pointer"
              />
              <span className="text-sm font-mono text-teal-400 w-8 text-right">{count}</span>
            </div>
            <button
              onClick={generate}
              disabled={generating}
              className="px-5 py-2.5 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white rounded-xl text-sm font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-md hover:shadow-lg hover:opacity-90"
            >
              {generating ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              )}
              Generate
            </button>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-white/5" />

        {/* Attack simulation */}
        <div>
          <label className="block text-xs text-white/40 mb-2 uppercase tracking-wider">
            Simulate Fraud Attack
          </label>
          <button
            onClick={attack}
            disabled={attacking}
            className="w-full py-3 bg-gradient-to-r from-red-600/80 to-rose-600/80 hover:from-red-500 hover:to-rose-500 text-white rounded-xl text-sm font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md border border-red-500/20 hover:opacity-90"
          >
            {attacking ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            )}
            {attacking ? 'Simulating Attack...' : 'Trigger Fraud Attack'}
          </button>
          <p className="text-xs text-white/20 mt-2 text-center">
            Generates a burst of suspicious high-value transactions
          </p>
        </div>

        {/* Message */}
        {message && (
          <div
            className={`p-3 rounded-xl text-sm text-center animate-fade-in ${
              message.type === 'success'
                ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                : 'bg-red-500/10 text-red-400 border border-red-500/20'
            }`}
          >
            {message.text}
          </div>
        )}
      </div>
    </div>
  );
}
