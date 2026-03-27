import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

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

interface AnalyticsProps {
  analytics: AnalyticsData | null;
}

const STATUS_COLORS = ['#22c55e', '#f59e0b', '#ef4444'];

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-dark-800/95 backdrop-blur-md border border-white/10 rounded-xl px-4 py-2.5 shadow-xl">
      <p className="text-white text-sm font-semibold">{payload[0].name}</p>
      <p className="text-white/60 text-xs">{payload[0].value} transactions</p>
    </div>
  );
};

const BarTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-dark-800/95 backdrop-blur-md border border-white/10 rounded-xl px-4 py-2.5 shadow-xl">
      <p className="text-white text-sm font-semibold">{label}</p>
      <p className="text-teal-400 text-xs">{payload[0].value} triggers</p>
    </div>
  );
};

export default function Analytics({ analytics }: AnalyticsProps) {
  if (!analytics) {
    return (
      <div className="glass-card p-6 opacity-0 animate-slide-up stagger-5">
        <h2 className="text-lg font-semibold text-white mb-4">Analytics</h2>
        <div className="flex items-center justify-center py-12 text-white/30">
          <div className="w-8 h-8 border-2 border-teal-500/30 border-t-teal-500 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  const pieData = [
    { name: 'Approved', value: analytics.approvedCount },
    { name: 'Flagged', value: analytics.flaggedCount },
    { name: 'Blocked', value: analytics.blockedCount },
  ].filter((d) => d.value > 0);

  const ruleData = analytics.ruleBreakdown
    ? Object.entries(analytics.ruleBreakdown)
        .map(([name, count]) => ({
          name: name
            .replace(/_/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase()),
          count,
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8)
    : [];

  const renderCustomizedLabel = ({
    cx, cy, midAngle, innerRadius, outerRadius, percent,
  }: any) => {
    if (percent < 0.05) return null;
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    return (
      <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={600}>
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Status Distribution Pie */}
      <div className="glass-card p-6 opacity-0 animate-slide-up stagger-4">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
          </svg>
          Status Distribution
        </h2>
        {pieData.length === 0 ? (
          <div className="flex items-center justify-center h-[250px] text-white/30 text-sm">
            No data available
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={4}
                dataKey="value"
                labelLine={false}
                label={renderCustomizedLabel}
                stroke="none"
              >
                {pieData.map((_entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={STATUS_COLORS[index % STATUS_COLORS.length]}
                    style={{ filter: `drop-shadow(0 0 8px ${STATUS_COLORS[index % STATUS_COLORS.length]}40)` }}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                formatter={(value) => <span style={{ color: '#94a3b8', fontSize: 12 }}>{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Rules Triggered Bar */}
      <div className="glass-card p-6 opacity-0 animate-slide-up stagger-5">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          Fraud Rules Triggered
        </h2>
        {ruleData.length === 0 ? (
          <div className="flex items-center justify-center h-[250px] text-white/30 text-sm">
            No rules triggered yet
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={ruleData} layout="vertical" margin={{ left: 20, right: 20 }}>
              <XAxis type="number" tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis
                type="category"
                dataKey="name"
                width={120}
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<BarTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Bar
                dataKey="count"
                radius={[0, 6, 6, 0]}
                fill="url(#barGradient)"
                barSize={20}
              />
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#0d9488" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
