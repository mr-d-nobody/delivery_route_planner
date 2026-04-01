import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { Activity } from 'lucide-react';

/**
 * FitnessChart Component
 * 
 * Displays a real-time line chart of the best distance over generations.
 * Uses Recharts with a custom dark theme and gradient fills.
 */
export default function FitnessChart({ fitnessHistory }) {
  // Downsample data for performance if there are too many points
  const chartData = useMemo(() => {
    if (fitnessHistory.length <= 150) return fitnessHistory;

    const step = Math.ceil(fitnessHistory.length / 150);
    return fitnessHistory.filter((_, i) => i % step === 0 || i === fitnessHistory.length - 1);
  }, [fitnessHistory]);

  const isEmpty = chartData.length === 0;

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-card p-3 border border-dark-500/40 shadow-xl">
          <p className="text-[10px] text-dark-400 mb-1">Generation {label}</p>
          <p className="text-sm font-mono font-semibold text-accent-secondary">
            {payload[0].value.toFixed(2)} km
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-card p-5 animate-fade-in-up">
      <div className="flex items-center gap-2 mb-4">
        <Activity size={16} className="text-accent-secondary" />
        <h2 className="text-sm font-semibold text-dark-100 uppercase tracking-wider">
          Distance Evolution
        </h2>
        {chartData.length > 0 && (
          <span className="ml-auto text-[10px] text-dark-400 font-mono">
            {chartData.length} data points
          </span>
        )}
      </div>

      <div className="h-48 w-full">
        {isEmpty ? (
          <div className="h-full flex items-center justify-center border border-dashed border-dark-500/40 rounded-xl">
            <p className="text-xs text-dark-400">
              Run the algorithm to see the distance evolution chart
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="distanceGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6c5ce7" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6c5ce7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(90, 90, 124, 0.15)"
                vertical={false}
              />
              <XAxis
                dataKey="generation"
                stroke="#5a5a7c"
                fontSize={10}
                tickLine={false}
                axisLine={{ stroke: 'rgba(90, 90, 124, 0.3)' }}
                label={{ value: 'Generation', position: 'bottom', offset: -5, fill: '#5a5a7c', fontSize: 10 }}
              />
              <YAxis
                stroke="#5a5a7c"
                fontSize={10}
                tickLine={false}
                axisLine={{ stroke: 'rgba(90, 90, 124, 0.3)' }}
                tickFormatter={(val) => `${val.toFixed(0)}`}
                label={{ value: 'Distance (km)', angle: -90, position: 'insideLeft', fill: '#5a5a7c', fontSize: 10 }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="distance"
                stroke="#6c5ce7"
                strokeWidth={2}
                fill="url(#distanceGradient)"
                dot={false}
                animationDuration={0}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
