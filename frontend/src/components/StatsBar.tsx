import { useEffect, useState, useRef } from 'react';

interface AnalyticsData {
  totalTransactions: number;
  approvedCount: number;
  flaggedCount: number;
  blockedCount: number;
  approvedPercentage: number;
  flaggedPercentage: number;
  blockedPercentage: number;
  overallFraudRate: number;
}

interface StatsBarProps {
  analytics: AnalyticsData | null;
}

function AnimatedCounter({ target, suffix = '', decimals = 1 }: { target: number; suffix?: string; decimals?: number }) {
  const [current, setCurrent] = useState(0);
  const frameRef = useRef<number>();

  useEffect(() => {
    if (target === 0 && current === 0) return;
    const startTime = performance.now();
    const startValue = current;
    const duration = 1200;

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(startValue + (target - startValue) * eased);
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    };

    frameRef.current = requestAnimationFrame(animate);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [target]);

  return (
    <span>
      {decimals === 0 ? Math.round(current) : current.toFixed(decimals)}
      {suffix}
    </span>
  );
}

export default function StatsBar({ analytics }: StatsBarProps) {
  const stats = [
    {
      label: 'Total Transactions',
      value: analytics?.totalTransactions ?? 0,
      suffix: '',
      decimals: 0,
      color: 'from-teal-500 to-cyan-500',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
    },
    {
      label: 'Approved',
      value: analytics?.approvedPercentage ?? 0,
      suffix: '%',
      decimals: 1,
      color: 'from-green-400 to-emerald-500',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: 'Flagged',
      value: analytics?.flaggedPercentage ?? 0,
      suffix: '%',
      decimals: 1,
      color: 'from-amber-400 to-yellow-500',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      ),
    },
    {
      label: 'Blocked',
      value: analytics?.blockedPercentage ?? 0,
      suffix: '%',
      decimals: 1,
      color: 'from-red-400 to-rose-500',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
        </svg>
      ),
    },
    {
      label: 'Fraud Rate',
      value: analytics?.overallFraudRate ?? 0,
      suffix: '%',
      decimals: 2,
      color: 'from-cyan-500 to-teal-500',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {stats.map((stat, i) => (
        <div
          key={stat.label}
          className={`glass-card p-5 opacity-0 animate-slide-up stagger-${i + 1} hover:bg-white/[0.06] transition-colors duration-300 group`}
        >
          <div className="flex items-center gap-2 mb-3">
            <div className={`p-2 rounded-lg bg-gradient-to-br ${stat.color} text-white/90 group-hover:text-white transition-colors`}>
              {stat.icon}
            </div>
            <span className="text-xs uppercase tracking-wider text-white/40 font-medium">
              {stat.label}
            </span>
          </div>
          <div className="text-3xl font-bold text-white">
            <AnimatedCounter target={stat.value} suffix={stat.suffix} decimals={stat.decimals} />
          </div>
        </div>
      ))}
    </div>
  );
}
