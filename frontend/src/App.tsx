import { useEffect, useState, useCallback } from 'react';
import StatsBar from './components/StatsBar';
import TransactionFeed from './components/TransactionFeed';
import TransactionForm from './components/TransactionForm';
import SimulatorControls from './components/SimulatorControls';
import Analytics from './components/Analytics';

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

interface AnalyticsData {
  totalTransactions: number;
  approvedCount: number;
  flaggedCount: number;
  blockedCount: number;
  approvedPercentage: number;
  flaggedPercentage: number;
  blockedPercentage: number;
  overallFraudRate: number;
  ruleBreakdown?: Record<string, number>;
}

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = useCallback(async () => {
    try {
      const res = await fetch('/api/transactions');
      if (res.ok) {
        const data = await res.json();
        setTransactions(data);
        setError(null);
      }
    } catch (err) {
      console.error('Failed to fetch transactions:', err);
      setError('Failed to fetch transactions. The backend may be unavailable.');
    }
  }, []);

  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await fetch('/api/transactions/analytics');
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
        setError(null);
      }
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
      setError('Failed to fetch analytics. The backend may be unavailable.');
    }
  }, []);

  const refreshAll = useCallback(async () => {
    await Promise.all([fetchTransactions(), fetchAnalytics()]);
  }, [fetchTransactions, fetchAnalytics]);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await refreshAll();
      setLoading(false);
    };
    init();

    // Auto-refresh every 10 seconds
    const interval = setInterval(refreshAll, 10000);
    return () => clearInterval(interval);
  }, [refreshAll]);

  return (
    <div className="min-h-screen bg-dark-900 text-white">
      {/* Background gradient mesh */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-teal-600/[0.05] rounded-full blur-[120px]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Error Banner */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-5 py-4 flex items-center justify-between animate-fade-in backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-red-500/15 flex items-center justify-center">
                <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
              </div>
              <span className="text-sm text-red-300/90">{error}</span>
            </div>
            <button
              onClick={() => { setError(null); refreshAll(); }}
              className="px-4 py-1.5 rounded-lg bg-red-500/15 text-red-300 text-xs font-semibold hover:bg-red-500/25 transition-all duration-200 border border-red-500/20"
            >
              Retry
            </button>
          </div>
        )}

        {/* Header */}
        <header className="flex items-center justify-between opacity-0 animate-fade-in">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-600 to-cyan-500 flex items-center justify-center shadow-md">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">
                Fraud Detection
              </h1>
              <p className="text-white/30 text-sm mt-0.5">Real-time transaction monitoring</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2.5 glass-card">
              <div className="w-2 h-2 rounded-full bg-green-400 live-pulse" />
              <span className="text-xs text-white/50 font-medium">System Active</span>
            </div>
          </div>
        </header>

        {/* Stats Bar */}
        <StatsBar analytics={analytics} />

        {/* Main Content - Transaction Feed */}
        <TransactionFeed transactions={transactions} loading={loading} />

        {/* Form + Simulator Side by Side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TransactionForm onSubmit={refreshAll} />
          <SimulatorControls onAction={refreshAll} />
        </div>

        {/* Analytics Section */}
        <Analytics analytics={analytics} />

        {/* Footer */}
        <footer className="text-center text-white/15 text-xs pb-4 pt-8 border-t border-white/5">
          <span className="text-white/20">
            Fraud Detection Dashboard &mdash; Spring Boot + React + Tailwind
          </span>
        </footer>
      </div>
    </div>
  );
}
