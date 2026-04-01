import { useState } from 'react';
import {
  Play,
  RotateCcw,
  Shuffle,
  Download,
  Settings2,
  ChevronDown,
  ChevronUp,
  Users,
  Dna,
  Repeat,
  Shield,
  Square,
} from 'lucide-react';
import { DEFAULT_GA_PARAMS } from '../utils/helpers';

/**
 * Controls Component
 * 
 * Left panel controls for configuring and running the Genetic Algorithm.
 * Includes sliders for GA parameters and action buttons.
 */
export default function Controls({
  params,
  setParams,
  onStart,
  onStop,
  onReset,
  onGenerateRandom,
  onExport,
  isRunning,
  canStart,
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleParamChange = (key, value) => {
    setParams((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-4 animate-slide-in">
      {/* GA Parameters */}
      <div className="glass-card p-5 space-y-5">
        <div className="flex items-center gap-2 mb-1">
          <Settings2 size={16} className="text-accent-secondary" />
          <h2 className="text-sm font-semibold text-dark-100 uppercase tracking-wider">
            Algorithm Parameters
          </h2>
        </div>

        {/* Population Size */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-dark-200">
              <Users size={14} className="text-accent-primary" />
              Population Size
            </label>
            <span className="text-sm font-mono font-semibold text-accent-secondary bg-dark-700 px-2.5 py-0.5 rounded-md">
              {params.populationSize}
            </span>
          </div>
          <input
            type="range"
            min="20"
            max="500"
            step="10"
            value={params.populationSize}
            onChange={(e) =>
              handleParamChange('populationSize', parseInt(e.target.value))
            }
            disabled={isRunning}
            className="w-full"
          />
          <div className="flex justify-between text-[10px] text-dark-400">
            <span>20</span>
            <span>500</span>
          </div>
        </div>

        {/* Mutation Rate */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-dark-200">
              <Dna size={14} className="text-neon-pink" />
              Mutation Rate
            </label>
            <span className="text-sm font-mono font-semibold text-accent-secondary bg-dark-700 px-2.5 py-0.5 rounded-md">
              {(params.mutationRate * 100).toFixed(1)}%
            </span>
          </div>
          <input
            type="range"
            min="0.005"
            max="0.3"
            step="0.005"
            value={params.mutationRate}
            onChange={(e) =>
              handleParamChange('mutationRate', parseFloat(e.target.value))
            }
            disabled={isRunning}
            className="w-full"
          />
          <div className="flex justify-between text-[10px] text-dark-400">
            <span>0.5%</span>
            <span>30%</span>
          </div>
        </div>

        {/* Generations */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-dark-200">
              <Repeat size={14} className="text-neon-blue" />
              Generations
            </label>
            <span className="text-sm font-mono font-semibold text-accent-secondary bg-dark-700 px-2.5 py-0.5 rounded-md">
              {params.generations}
            </span>
          </div>
          <input
            type="range"
            min="50"
            max="1000"
            step="10"
            value={params.generations}
            onChange={(e) =>
              handleParamChange('generations', parseInt(e.target.value))
            }
            disabled={isRunning}
            className="w-full"
          />
          <div className="flex justify-between text-[10px] text-dark-400">
            <span>50</span>
            <span>1000</span>
          </div>
        </div>

        {/* Advanced Toggle */}
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center gap-1 text-xs text-dark-300 hover:text-accent-secondary transition-colors"
        >
          {showAdvanced ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          Advanced Settings
        </button>

        {showAdvanced && (
          <div className="space-y-2 animate-fade-in-up">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-dark-200">
                <Shield size={14} className="text-success" />
                Elite Count
              </label>
              <span className="text-sm font-mono font-semibold text-accent-secondary bg-dark-700 px-2.5 py-0.5 rounded-md">
                {params.eliteCount}
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={params.eliteCount}
              onChange={(e) =>
                handleParamChange('eliteCount', parseInt(e.target.value))
              }
              disabled={isRunning}
              className="w-full"
            />
            <div className="flex justify-between text-[10px] text-dark-400">
              <span>1</span>
              <span>10</span>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="glass-card p-5 space-y-3">
        {/* Start / Stop */}
        {isRunning ? (
          <button
            onClick={onStop}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-danger/20 border border-danger/40 text-danger font-semibold text-sm hover:bg-danger/30 transition-all duration-200"
          >
            <Square size={16} />
            Stop Optimization
          </button>
        ) : (
          <button
            onClick={onStart}
            disabled={!canStart}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-accent-primary to-neon-purple text-white font-semibold text-sm hover:shadow-lg hover:shadow-accent-primary/30 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none"
          >
            <Play size={16} />
            Start Optimization
          </button>
        )}

        <div className="grid grid-cols-2 gap-3">
          {/* Generate Random Points */}
          <button
            onClick={onGenerateRandom}
            disabled={isRunning}
            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-dark-600/60 border border-dark-500/50 text-dark-200 text-xs font-medium hover:bg-dark-500/60 hover:text-dark-100 hover:border-accent-primary/30 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Shuffle size={14} />
            Demo Data
          </button>

          {/* Reset */}
          <button
            onClick={onReset}
            disabled={isRunning}
            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-dark-600/60 border border-dark-500/50 text-dark-200 text-xs font-medium hover:bg-dark-500/60 hover:text-dark-100 hover:border-warning/30 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <RotateCcw size={14} />
            Reset All
          </button>
        </div>

        {/* Export */}
        <button
          onClick={onExport}
          disabled={isRunning || !canStart}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-dark-600/60 border border-dark-500/50 text-dark-200 text-xs font-medium hover:bg-dark-500/60 hover:text-dark-100 hover:border-info/30 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Download size={14} />
          Export Route as JSON
        </button>
      </div>

      {/* Info */}
      <div className="glass-card p-4">
        <p className="text-[11px] text-dark-400 leading-relaxed">
          <span className="text-accent-secondary font-medium">Tip:</span> Click on the map to add delivery points. 
          Use the sliders to tune the algorithm. Higher population & generations = better results but slower execution.
        </p>
      </div>
    </div>
  );
}
