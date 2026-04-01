import { Truck, Zap } from 'lucide-react';

/**
 * Header Component
 * 
 * Top navigation bar with branding and status indicator.
 * Features glassmorphism styling and subtle glow effects.
 */
export default function Header({ isRunning, pointCount }) {
  return (
    <header className="glass-card sticky top-0 z-50 border-b border-dark-500/30 px-6 py-3">
      <div className="flex items-center justify-between max-w-screen-2xl mx-auto">
        {/* Logo / Brand */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-primary to-neon-blue flex items-center justify-center shadow-lg">
              <Truck size={22} className="text-white" />
            </div>
            {isRunning && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-neon-green rounded-full animate-pulse" />
            )}
          </div>
          <div>
            <h1 className="text-lg font-bold gradient-text tracking-tight">
              RouteForge
            </h1>
            <p className="text-[11px] text-dark-300 font-medium tracking-wider uppercase">
              AI Route Optimizer
            </p>
          </div>
        </div>

        {/* Status */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-dark-700/60 border border-dark-500/30">
            <span className="text-xs text-dark-300">Points:</span>
            <span className="text-xs font-semibold text-accent-secondary">{pointCount}</span>
          </div>

          {isRunning && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-neon-green/10 border border-neon-green/30 animate-fade-in-up">
              <Zap size={14} className="text-neon-green" />
              <span className="text-xs font-medium text-neon-green">Optimizing</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
