import { useTheme } from '../../context/ThemeContext';

// Shared categorical palette for all charts
export const CHART_COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4', '#a855f7', '#ec4899'];

// Theme-aware axis/grid/tooltip styling for recharts
export function useChartTheme() {
  const { theme } = useTheme();
  const dark = theme === 'dark';
  return {
    dark,
    grid:   dark ? '#1f2937' : '#eef2f7',
    axis:   dark ? '#9ca3af' : '#6b7280',
    tooltip: {
      contentStyle: {
        background: dark ? '#111827' : '#ffffff',
        border: `1px solid ${dark ? '#374151' : '#e5e7eb'}`,
        borderRadius: 12,
        fontSize: 12,
        color: dark ? '#f3f4f6' : '#111827',
        boxShadow: '0 8px 24px -8px rgba(0,0,0,0.25)',
      },
      labelStyle: { color: dark ? '#f3f4f6' : '#111827', fontWeight: 600 },
      itemStyle: { color: dark ? '#d1d5db' : '#374151' },
      cursor: { fill: dark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)' },
    },
  };
}

export default function ChartCard({ title, subtitle, action, children, className = '' }) {
  return (
    <div className={`card p-5 ${className}`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
          {subtitle && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}
