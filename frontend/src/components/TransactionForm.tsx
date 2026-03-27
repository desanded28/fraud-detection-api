import { useState } from 'react';

interface TransactionFormProps {
  onSubmit: () => void;
}

export default function TransactionForm({ onSubmit }: TransactionFormProps) {
  const [form, setForm] = useState({
    cardNumber: '',
    amount: '',
    merchantName: '',
    merchantCategory: '',
    country: '',
    city: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ status: string; fraudScore: number } | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          amount: parseFloat(form.amount),
        }),
      });
      const data = await res.json();
      setResult({ status: data.status, fraudScore: data.fraudScore });
      onSubmit();
    } catch (err) {
      console.error('Failed to submit transaction:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const categories = [
    'ELECTRONICS', 'GROCERIES', 'DINING', 'TRAVEL', 'ENTERTAINMENT',
    'HEALTHCARE', 'CLOTHING', 'GAS_STATION', 'ONLINE_SHOPPING', 'OTHER',
  ];

  const statusColor: Record<string, string> = {
    APPROVED: 'text-green-400',
    FLAGGED: 'text-amber-400',
    BLOCKED: 'text-red-400',
  };

  return (
    <div className="glass-card p-6 opacity-0 animate-slide-up stagger-3">
      <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
        <svg className="w-5 h-5 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
        Submit Transaction
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-white/40 mb-1.5 uppercase tracking-wider">Card Number</label>
            <input
              type="text"
              name="cardNumber"
              value={form.cardNumber}
              onChange={handleChange}
              placeholder="4111111111111111"
              required
              className="w-full px-4 py-2.5 bg-white/[0.03] border border-white/[0.08] rounded-xl text-white placeholder-white/20 text-sm transition-all duration-200"
            />
          </div>
          <div>
            <label className="block text-xs text-white/40 mb-1.5 uppercase tracking-wider">Amount ($)</label>
            <input
              type="number"
              name="amount"
              value={form.amount}
              onChange={handleChange}
              placeholder="99.99"
              step="0.01"
              min="0"
              required
              className="w-full px-4 py-2.5 bg-white/[0.03] border border-white/[0.08] rounded-xl text-white placeholder-white/20 text-sm transition-all duration-200"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-white/40 mb-1.5 uppercase tracking-wider">Merchant Name</label>
            <input
              type="text"
              name="merchantName"
              value={form.merchantName}
              onChange={handleChange}
              placeholder="Amazon"
              required
              className="w-full px-4 py-2.5 bg-white/[0.03] border border-white/[0.08] rounded-xl text-white placeholder-white/20 text-sm transition-all duration-200"
            />
          </div>
          <div>
            <label className="block text-xs text-white/40 mb-1.5 uppercase tracking-wider">Category</label>
            <select
              name="merchantCategory"
              value={form.merchantCategory}
              onChange={handleChange}
              required
              className="w-full px-4 py-2.5 bg-white/[0.03] border border-white/[0.08] rounded-xl text-white text-sm transition-all duration-200 appearance-none cursor-pointer"
            >
              <option value="" className="bg-dark-800">Select category...</option>
              {categories.map((c) => (
                <option key={c} value={c} className="bg-dark-800">
                  {c.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-white/40 mb-1.5 uppercase tracking-wider">Country</label>
            <input
              type="text"
              name="country"
              value={form.country}
              onChange={handleChange}
              placeholder="US"
              required
              className="w-full px-4 py-2.5 bg-white/[0.03] border border-white/[0.08] rounded-xl text-white placeholder-white/20 text-sm transition-all duration-200"
            />
          </div>
          <div>
            <label className="block text-xs text-white/40 mb-1.5 uppercase tracking-wider">City</label>
            <input
              type="text"
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder="New York"
              className="w-full px-4 py-2.5 bg-white/[0.03] border border-white/[0.08] rounded-xl text-white placeholder-white/20 text-sm transition-all duration-200"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white rounded-xl font-semibold text-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md hover:shadow-lg hover:opacity-90"
        >
          {submitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              Analyze Transaction
            </>
          )}
        </button>
      </form>

      {/* Result display */}
      {result && (
        <div className="mt-4 p-4 rounded-xl bg-white/5 border border-white/10 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-white/40">Verdict:</span>
              <span className={`ml-2 font-bold ${statusColor[result.status] || 'text-white'}`}>
                {result.status}
              </span>
            </div>
            <div>
              <span className="text-xs text-white/40">Fraud Score:</span>
              <span className="ml-2 font-mono font-bold text-white">{result.fraudScore}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
