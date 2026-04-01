/**
 * useGeneticAlgorithm Hook
 * 
 * Custom React hook that encapsulates all GA state management and execution.
 * Uses requestAnimationFrame for smooth, non-blocking UI updates during optimization.
 */

import { useState, useRef, useCallback } from 'react';
import { runGeneticAlgorithm } from '../utils/geneticAlgorithm';
import { totalRouteDistance, estimateDeliveryTime } from '../utils/distance';

export function useGeneticAlgorithm() {
  // GA execution state
  const [isRunning, setIsRunning] = useState(false);
  const [currentGeneration, setCurrentGeneration] = useState(0);
  const [totalGenerations, setTotalGenerations] = useState(0);

  // Route results
  const [bestRoute, setBestRoute] = useState(null);
  const [initialRoute, setInitialRoute] = useState(null);
  const [bestDistance, setBestDistance] = useState(null);
  const [initialDistance, setInitialDistance] = useState(null);
  const [improvement, setImprovement] = useState(0);
  const [bestFitness, setBestFitness] = useState(null);
  const [deliveryTime, setDeliveryTime] = useState(null);

  // Fitness history for charting
  const [fitnessHistory, setFitnessHistory] = useState([]);

  // Animation frame ref for cleanup
  const animFrameRef = useRef(null);
  const isRunningRef = useRef(false);

  /**
   * Start the genetic algorithm optimization
   * Runs the GA generator asynchronously, yielding control back to the browser
   * between generations for smooth UI updates
   * 
   * @param {Array} points - Delivery points with lat/lng
   * @param {Object} params - GA parameters (populationSize, mutationRate, generations)
   */
  const startOptimization = useCallback((points, params) => {
    if (points.length < 3) return;

    setIsRunning(true);
    isRunningRef.current = true;
    setFitnessHistory([]);
    setCurrentGeneration(0);
    setTotalGenerations(params.generations);

    // Calculate initial random route distance for "before" comparison
    const randomRoute = Array.from({ length: points.length }, (_, i) => i);
    const initDist = totalRouteDistance(randomRoute, points);
    setInitialRoute([...randomRoute]);
    setInitialDistance(initDist);

    // Create GA generator
    const gaGenerator = runGeneticAlgorithm(points, params);

    // Process generations using requestAnimationFrame for smooth UI
    const BATCH_SIZE = 5; // Process multiple generations per frame for speed

    function processGenerations() {
      if (!isRunningRef.current) return;

      const newHistoryEntries = [];

      for (let i = 0; i < BATCH_SIZE; i++) {
        const result = gaGenerator.next();

        if (result.done) {
          setIsRunning(false);
          isRunningRef.current = false;
          return;
        }

        const data = result.value;
        newHistoryEntries.push({
          generation: data.generation,
          fitness: data.bestFitness,
          distance: data.bestDistance,
        });

        // Update state with latest generation results
        setCurrentGeneration(data.generation);
        setBestRoute([...data.bestRoute]);
        setBestDistance(data.bestDistance);
        setBestFitness(data.bestFitness);
        setImprovement(data.improvement);

        // Estimate delivery time for optimized route
        const timeEstimate = estimateDeliveryTime(data.bestDistance, points.length);
        setDeliveryTime(timeEstimate);
      }

      // Batch update fitness history
      setFitnessHistory((prev) => [...prev, ...newHistoryEntries]);

      // Schedule next batch
      animFrameRef.current = requestAnimationFrame(processGenerations);
    }

    // Start processing
    animFrameRef.current = requestAnimationFrame(processGenerations);
  }, []);

  /**
   * Stop the running optimization
   */
  const stopOptimization = useCallback(() => {
    isRunningRef.current = false;
    setIsRunning(false);
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
    }
  }, []);

  /**
   * Reset all GA state
   */
  const resetState = useCallback(() => {
    stopOptimization();
    setCurrentGeneration(0);
    setTotalGenerations(0);
    setBestRoute(null);
    setInitialRoute(null);
    setBestDistance(null);
    setInitialDistance(null);
    setImprovement(0);
    setBestFitness(null);
    setDeliveryTime(null);
    setFitnessHistory([]);
  }, [stopOptimization]);

  return {
    // State
    isRunning,
    currentGeneration,
    totalGenerations,
    bestRoute,
    initialRoute,
    bestDistance,
    initialDistance,
    improvement,
    bestFitness,
    deliveryTime,
    fitnessHistory,

    // Actions
    startOptimization,
    stopOptimization,
    resetState,
  };
}
