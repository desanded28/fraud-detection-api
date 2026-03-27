import React, { useEffect, useState } from 'react';

interface Transaction {
  id: number;
  cardNumber: string;
  amount: number;
  merchantName: string;
  merchantCategory: string;
  country: string;
  currency: string;
  status: 'APPROVED' | 'FLAGGED' | 'BLOCKED' | 'PENDING';
  fraudScore: number;
  fraudReason: string | null;
  timestamp: string;
}

interface TransactionFeedProps {
  transactions: Transaction[];
  loading: boolean;
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { bg: string; text: string; glow: string }> = {
    APPROVED: {
      bg: 'bg-green-500/15',
      text: 'text-green-400',
      glow: 'glow-green',
    },
    FLAGGED: {
      bg: 'bg-amber-500/15',
      text: 'text-amber-400',
      glow: 'glow-amber',
    },
    BLOCKED: {
      bg: 'bg-red-500/15',
      text: 'text-red-400',
      glow: 'glow-red',
    },
  };
  const c = config[status] || config.APPROVED;

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${c.bg} ${c.text} ${c.glow}`}>
      {status}
    </span>
  );
}

function FraudScoreGauge({ score }: { score: number }) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setWidth(score), 100);
    return () => clearTimeout(timer);
  }, [score]);

  const getColor = () => {
    if (score < 30) return 'bg-green-500';
    if (score < 60) return 'bg-amber-500';
    return 'bg-red-500';
  };

  return (
    <div className="flex items-center gap-2 min-w-[120px]">
      <div className="flex-1 h-1.5 bg-white/[0.06] rounded-full overflow-hidden ring-1 ring-white/[0.03]">
        <div
          className={`h-full rounded-full gauge-fill ${getColor()}`}
          style={{ width: `${width}%` }}
        />
      </div>
      <span className="text-xs text-white/50 w-8 text-right">{score}</span>
    </div>
  );
}

export default function TransactionFeed({ transactions, loading }: TransactionFeedProps) {
  const [filter, setFilter] = useState<string>('ALL');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const filtered = filter === 'ALL'
    ? transactions
    : transactions.filter((t) => t.status === filter);

  return (
    <div className="glass-card p-6 opacity-0 animate-slide-up stagger-2">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-green-400 live-pulse" />
          <h2 className="text-lg font-semibold text-white">Live Transaction Feed</h2>
          <span className="text-xs text-white/30">({filtered.length} shown)</span>
        </div>
        <div className="flex gap-1">
          {['ALL', 'APPROVED', 'FLAGGED', 'BLOCKED'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                filter === f
                  ? 'bg-teal-600 text-white'
                  : 'bg-white/[0.04] text-white/40 hover:bg-white/[0.08] hover:text-white/60'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-auto max-h-[400px]">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-2 border-teal-500/30 border-t-teal-500 rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-white/30">
            <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <p>No transactions found</p>
            <p className="text-xs mt-1">Use the simulator to generate some test data</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-white/30 text-xs uppercase tracking-wider border-b border-white/5">
                <th className="text-left pb-3 pl-2">Amount</th>
                <th className="text-left pb-3">Merchant</th>
                <th className="text-left pb-3">Country</th>
                <th className="text-left pb-3">Status</th>
                <th className="text-left pb-3">Fraud Score</th>
                <th className="text-left pb-3">Time</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, 50).map((tx, i) => {
                const isExpanded = expandedId === tx.id;
                const reasons = tx.fraudReason
                  ? tx.fraudReason.split('; ').filter(Boolean)
                  : [];
                return (
                  <React.Fragment key={tx.id}>
                    <tr
                      className="border-b border-white/5 hover:bg-white/5 transition-colors duration-150 cursor-pointer"
                      style={{ animationDelay: `${i * 30}ms` }}
                      onClick={() => setExpandedId(isExpanded ? null : tx.id)}
                    >
                      <td className="py-3 pl-2">
                        <span className="font-mono font-semibold text-white">
                          ${tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                      </td>
                      <td className="py-3">
                        <div>
                          <div className="text-white/80">{tx.merchantName}</div>
                          <div className="text-xs text-white/30">{tx.merchantCategory}</div>
                        </div>
                      </td>
                      <td className="py-3">
                        <span className="text-white/60">{tx.country}</span>
                      </td>
                      <td className="py-3">
                        <StatusBadge status={tx.status} />
                      </td>
                      <td className="py-3">
                        <FraudScoreGauge score={Math.round((tx.fraudScore ?? 0) * 100)} />
                      </td>
                      <td className="py-3 text-xs text-white/30">
                        {tx.timestamp
                          ? new Date(tx.timestamp).toLocaleTimeString()
                          : '-'}
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr className="border-b border-white/5 bg-white/[0.02]">
                        <td colSpan={6} className="px-6 py-3">
                          {reasons.length > 0 ? (
                            <div>
                              <p className="text-xs font-semibold text-white/50 mb-2">Triggered Rules:</p>
                              <ul className="list-disc list-inside space-y-1">
                                {reasons.map((reason, idx) => (
                                  <li key={idx} className="text-sm text-amber-300/80">{reason}</li>
                                ))}
                              </ul>
                            </div>
                          ) : (
                            <p className="text-xs text-white/30 italic">No fraud rules triggered.</p>
                          )}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
