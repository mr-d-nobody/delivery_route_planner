import {
  Route,
  TrendingDown,
  TrendingUp,
  Timer,
  Dna,
  Gauge,
  MapPin,
  Clock
} from 'lucide-react';
import { formatNumber } from '../utils/helpers';

/**
 * Dashboard Component
 * 
 * Displays real-time statistics from the GA optimization.
 * Shows before/after distances, improvement %, fitness, generation count, and ETA.
 */
export default function Dashboard({
  currentGeneration,
  totalGenerations,
  initialDistance,
  bestDistance,
  improvement,
  bestFitness,
  deliveryTime,
  pointCount,
  isRunning,
}) {
  const progress = totalGenerations > 0
    ? (currentGeneration / totalGenerations) * 100
    : 0;

  return (
    <div className="glass-card p-5 space-y-4 animate-fade-in-up">
      <div className="flex items-center gap-2 mb-1">
        <Gauge size={16} className="text-accent-secondary" />
        <h2 className="text-sm font-semibold text-dark-100 uppercase tracking-wider">
          Optimization Dashboard
        </h2>
      </div>

      {/* Progress Bar */}
      {totalGenerations > 0 && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-dark-300">
            <span>Generation {currentGeneration} / {totalGenerations}</span>
            <span className="font-mono">{progress.toFixed(0)}%</span>
          </div>
          <div className="w-full h-2 bg-dark-600 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-150 ease-out"
              style={{
                width: `${progress}%`,
                background: `linear-gradient(90deg, #6c5ce7, #00d2ff)`,
              }}
            />
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Initial Distance */}
        <StatCard
          icon={<Route size={15} />}
          iconColor="text-dark-300"
          label="Initial Distance"
          value={initialDistance ? `${formatNumber(initialDistance)} km` : '—'}
          sublabel="Before optimization"
        />

        {/* Optimized Distance */}
        <StatCard
          icon={<TrendingDown size={15} />}
          iconColor="text-success"
          label="Optimized Distance"
          value={bestDistance ? `${formatNumber(bestDistance)} km` : '—'}
          sublabel="Best found"
          highlight
        />

        {/* Improvement */}
        <StatCard
          icon={<TrendingUp size={15} />}
          iconColor="text-neon-green"
          label="Improvement"
          value={improvement > 0 ? `${formatNumber(improvement)}%` : '—'}
          sublabel="Distance saved"
          highlight={improvement > 20}
        />

        {/* Best Fitness */}
        <StatCard
          icon={<Dna size={15} />}
          iconColor="text-neon-purple"
          label="Best Fitness"
          value={bestFitness ? formatNumber(bestFitness, 6) : '—'}
          sublabel="Higher = better"
        />

        {/* Delivery Time */}
        <StatCard
          icon={<Timer size={15} />}
          iconColor="text-warning"
          label="Est. Delivery Time"
          value={deliveryTime ? deliveryTime.formatted : '—'}
          sublabel={deliveryTime ? `${deliveryTime.drivingMinutes}m drive + ${deliveryTime.stopMinutes}m stops` : 'After optimization'}
        />

        {/* Delivery Points */}
        <StatCard
          icon={<MapPin size={15} />}
          iconColor="text-info"
          label="Delivery Points"
          value={pointCount}
          sublabel="Active locations"
        />
      </div>

      {/* Running indicator */}
      {isRunning && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-accent-primary/10 border border-accent-primary/20">
          <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse" />
          <span className="text-xs text-dark-200">
            Algorithm is evolving... Gen {currentGeneration}
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * StatCard - Individual statistic display card
 */
function StatCard({ icon, iconColor, label, value, sublabel, highlight }) {
  return (
    <div
      className={`p-3 rounded-xl border transition-all duration-300 ${
        highlight
          ? 'bg-success/5 border-success/20'
          : 'bg-dark-700/40 border-dark-500/20'
      }`}
    >
      <div className="flex items-center gap-1.5 mb-1">
        <span className={iconColor}>{icon}</span>
        <span className="text-[10px] text-dark-400 uppercase tracking-wider font-medium">
          {label}
        </span>
      </div>
      <p className={`text-lg font-bold font-mono ${highlight ? 'text-success' : 'text-dark-100'}`}>
        {value}
      </p>
      <p className="text-[10px] text-dark-400 mt-0.5">{sublabel}</p>
    </div>
  );
}
