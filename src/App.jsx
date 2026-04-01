import { useState, useCallback } from 'react';
import Header from './components/Header';
import Controls from './components/Controls';
import Dashboard from './components/Dashboard';
import FitnessChart from './components/FitnessChart';
import MapView from './components/MapView';
import PointsList from './components/PointsList';
import ErrorBanner from './components/ErrorBanner';
import { useGeneticAlgorithm } from './hooks/useGeneticAlgorithm';
import {
  DEMO_POINTS,
  DEFAULT_GA_PARAMS,
  generateId,
  formatNumber,
} from './utils/helpers';

/**
 * Main App Component
 * 
 * Orchestrates the two-panel layout:
 *  - Left: Controls + Dashboard + Chart + Points List
 *  - Right: Interactive Map
 * 
 * All state flows top-down; GA state is managed by the custom hook.
 */
export default function App() {
  // Delivery points on the map
  const [points, setPoints] = useState([]);

  // GA configuration parameters
  const [params, setParams] = useState(DEFAULT_GA_PARAMS);

  // Error message state
  const [error, setError] = useState(null);

  // GA hook - all optimization state and actions
  const ga = useGeneticAlgorithm();

  // ─────────────────────────────────────────────────
  // Point Management
  // ─────────────────────────────────────────────────

  const handleAddPoint = useCallback((latlng) => {
    if (ga.isRunning) return;
    setPoints((prev) => [
      ...prev,
      { ...latlng, id: generateId(), name: `Stop ${prev.length + 1}` },
    ]);
    ga.resetState();
    setError(null);
  }, [ga]);

  const handleMovePoint = useCallback((id, newLatLng) => {
    if (ga.isRunning) return;
    setPoints((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...newLatLng } : p))
    );
    ga.resetState();
  }, [ga]);

  const handleRemovePoint = useCallback((id) => {
    if (ga.isRunning) return;
    setPoints((prev) => prev.filter((p) => p.id !== id));
    ga.resetState();
  }, [ga]);

  // ─────────────────────────────────────────────────
  // Demo Data
  // ─────────────────────────────────────────────────

  const handleLoadDemo = useCallback(() => {
    if (ga.isRunning) return;
    ga.resetState();
    setError(null);
    setPoints(
      DEMO_POINTS.map((p, i) => ({
        ...p,
        id: generateId(),
        name: p.name || `Stop ${i + 1}`,
      }))
    );
  }, [ga]);

  // ─────────────────────────────────────────────────
  // Reset
  // ─────────────────────────────────────────────────

  const handleReset = useCallback(() => {
    ga.resetState();
    setPoints([]);
    setError(null);
  }, [ga]);

  // ─────────────────────────────────────────────────
  // Start Optimization
  // ─────────────────────────────────────────────────

  const handleStart = useCallback(() => {
    if (points.length < 3) {
      setError('Please add at least 3 delivery points before optimizing.');
      return;
    }
    setError(null);
    ga.startOptimization(points, params);
  }, [points, params, ga]);

  // ─────────────────────────────────────────────────
  // Export Route as JSON
  // ─────────────────────────────────────────────────

  const handleExport = useCallback(() => {
    if (!ga.bestRoute || points.length === 0) return;

    const orderedPoints = ga.bestRoute.map((i, order) => ({
      order: order + 1,
      id: points[i].id,
      name: points[i].name,
      lat: points[i].lat,
      lng: points[i].lng,
    }));

    const exportData = {
      metadata: {
        exportedAt: new Date().toISOString(),
        algorithm: 'Genetic Algorithm (TSP)',
        generations: params.generations,
        populationSize: params.populationSize,
        mutationRate: params.mutationRate,
      },
      stats: {
        initialDistanceKm: formatNumber(ga.initialDistance),
        optimizedDistanceKm: formatNumber(ga.bestDistance),
        improvementPercent: formatNumber(ga.improvement),
        estimatedDeliveryTime: ga.deliveryTime?.formatted,
        totalStops: points.length,
      },
      route: orderedPoints,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `optimized-route-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [ga, points, params]);

  // ─────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-dark-900 flex flex-col">
      {/* Header */}
      <Header isRunning={ga.isRunning} pointCount={points.length} />

      {/* Main Layout */}
      <main className="flex-1 flex flex-col lg:flex-row gap-0 overflow-hidden">

        {/* ══════ LEFT PANEL ══════ */}
        <aside className="w-full lg:w-[380px] xl:w-[420px] flex-shrink-0 overflow-y-auto
                          bg-dark-800/50 border-r border-dark-600/30 p-4 space-y-4">

          {/* Error Banner */}
          <ErrorBanner message={error} onDismiss={() => setError(null)} />

          {/* GA Controls */}
          <Controls
            params={params}
            setParams={setParams}
            onStart={handleStart}
            onStop={ga.stopOptimization}
            onReset={handleReset}
            onGenerateRandom={handleLoadDemo}
            onExport={handleExport}
            isRunning={ga.isRunning}
            canStart={points.length >= 3}
          />

          {/* Dashboard Stats */}
          <Dashboard
            currentGeneration={ga.currentGeneration}
            totalGenerations={ga.totalGenerations}
            initialDistance={ga.initialDistance}
            bestDistance={ga.bestDistance}
            improvement={ga.improvement}
            bestFitness={ga.bestFitness}
            deliveryTime={ga.deliveryTime}
            pointCount={points.length}
            isRunning={ga.isRunning}
          />

          {/* Fitness Evolution Chart */}
          <FitnessChart fitnessHistory={ga.fitnessHistory} />

          {/* Delivery Points List */}
          <PointsList
            points={points}
            onRemovePoint={handleRemovePoint}
            bestRoute={ga.bestRoute}
          />
        </aside>

        {/* ══════ RIGHT PANEL - MAP ══════ */}
        <section className="flex-1 p-3 min-h-[500px] lg:min-h-0">
          <MapView
            points={points}
            bestRoute={ga.bestRoute}
            initialRoute={ga.initialRoute}
            onAddPoint={handleAddPoint}
            onMovePoint={handleMovePoint}
            onRemovePoint={handleRemovePoint}
          />
        </section>

      </main>
    </div>
  );
}
