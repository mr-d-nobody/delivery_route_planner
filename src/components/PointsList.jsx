import { MapPin, Trash2, GripVertical } from 'lucide-react';

/**
 * PointsList Component
 * 
 * Shows a scrollable list of all delivery points with
 * their coordinates and a remove button each.
 */
export default function PointsList({ points, onRemovePoint, bestRoute }) {
  if (points.length === 0) return null;

  // Build ordered list from best route if available
  const orderedIndices = bestRoute
    ? bestRoute
    : Array.from({ length: points.length }, (_, i) => i);

  return (
    <div className="glass-card p-4 animate-fade-in-up">
      <div className="flex items-center gap-2 mb-3">
        <MapPin size={15} className="text-accent-secondary" />
        <h2 className="text-sm font-semibold text-dark-100 uppercase tracking-wider">
          Delivery Points
        </h2>
        <span className="ml-auto text-xs text-dark-400 bg-dark-700 px-2 py-0.5 rounded-full font-mono">
          {points.length}
        </span>
      </div>

      <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
        {orderedIndices.map((pointIndex, orderPos) => {
          const point = points[pointIndex];
          if (!point) return null;

          return (
            <div
              key={point.id}
              className="flex items-center gap-2.5 p-2.5 rounded-lg bg-dark-700/40 border border-dark-500/20 hover:border-accent-primary/20 transition-all duration-200 group"
            >
              {/* Order badge */}
              <span
                className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                style={{
                  background: pointIndex === 0 ? '#e17055' : '#6c5ce7',
                  color: 'white',
                }}
              >
                {pointIndex === 0 ? 'D' : orderPos + 1}
              </span>

              {/* Name and coords */}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-dark-200 truncate">
                  {point.name || `Point ${pointIndex + 1}`}
                </p>
                <p className="text-[10px] text-dark-400 font-mono">
                  {point.lat.toFixed(4)}, {point.lng.toFixed(4)}
                </p>
              </div>

              {/* Remove button */}
              <button
                onClick={() => onRemovePoint(point.id)}
                className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-danger/20 hover:text-danger text-dark-400 transition-all duration-200"
                title="Remove point"
              >
                <Trash2 size={13} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
