/**
 * ============================================================
 * GENETIC ALGORITHM FOR TRAVELING SALESMAN PROBLEM (TSP)
 * ============================================================
 * 
 * This module implements a complete Genetic Algorithm to solve
 * the Traveling Salesman Problem for food delivery route optimization.
 * 
 * Key concepts:
 * - CHROMOSOME: A permutation of delivery point indices representing a route
 * - GENE: A single delivery point index within a route
 * - POPULATION: A collection of candidate routes
 * - FITNESS: Inverse of total route distance (shorter = fitter)
 * - GENERATION: One iteration of selection, crossover, and mutation
 * 
 * GA Pipeline per generation:
 *   1. Evaluate fitness of all individuals
 *   2. Select parents via tournament selection
 *   3. Create offspring via ordered crossover (OX)
 *   4. Apply swap mutation with given probability
 *   5. Apply elitism (preserve best individuals)
 *   6. Replace population with new generation
 */

import { totalRouteDistance } from './distance';

/**
 * Generate a random permutation of indices [0, 1, ..., n-1]
 * Uses Fisher-Yates shuffle for unbiased randomization
 * 
 * @param {number} length - Number of delivery points
 * @returns {Array} Random permutation of indices
 */
function generateRandomRoute(length) {
  const route = Array.from({ length }, (_, i) => i);
  // Fisher-Yates shuffle - O(n) unbiased permutation
  for (let i = route.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [route[i], route[j]] = [route[j], route[i]];
  }
  return route;
}

/**
 * Create initial population of random routes
 * Each individual is a random permutation representing a delivery route
 * 
 * @param {number} populationSize - Number of individuals in the population
 * @param {number} numPoints - Number of delivery points
 * @returns {Array} Array of route permutations
 */
export function initializePopulation(populationSize, numPoints) {
  return Array.from({ length: populationSize }, () =>
    generateRandomRoute(numPoints)
  );
}

/**
 * Calculate fitness for a route
 * Fitness = 1 / totalDistance
 * A shorter route has higher fitness (better solution)
 * 
 * @param {Array} route - Permutation of point indices
 * @param {Array} points - Array of delivery points with lat/lng
 * @returns {number} Fitness value (higher = better)
 */
export function calculateFitness(route, points) {
  const distance = totalRouteDistance(route, points);
  // Avoid division by zero; add small epsilon
  return 1 / (distance + 0.0001);
}

/**
 * Tournament Selection
 * Randomly select `tournamentSize` individuals and return the fittest
 * This creates selection pressure while maintaining diversity
 * 
 * @param {Array} population - Current population of routes
 * @param {Array} fitnessValues - Fitness value for each individual
 * @param {number} tournamentSize - Number of individuals in each tournament (default: 5)
 * @returns {Array} The winning (fittest) route from the tournament
 */
function tournamentSelection(population, fitnessValues, tournamentSize = 5) {
  let bestIndex = -1;
  let bestFitness = -Infinity;

  for (let i = 0; i < tournamentSize; i++) {
    // Pick a random individual from the population
    const randomIndex = Math.floor(Math.random() * population.length);
    if (fitnessValues[randomIndex] > bestFitness) {
      bestFitness = fitnessValues[randomIndex];
      bestIndex = randomIndex;
    }
  }

  // Return a copy to avoid mutation issues
  return [...population[bestIndex]];
}

/**
 * Ordered Crossover (OX)
 * 
 * A crossover operator specifically designed for permutation-based problems.
 * It preserves the relative order of genes from both parents.
 * 
 * Algorithm:
 *   1. Select a random substring from parent1
 *   2. Copy that substring to the child at the same positions
 *   3. Fill remaining positions with genes from parent2, in order,
 *      skipping any genes already present in the child
 * 
 * This ensures the child is always a valid permutation (no duplicates)
 * 
 * @param {Array} parent1 - First parent route
 * @param {Array} parent2 - Second parent route
 * @returns {Array} Child route (valid permutation)
 */
function orderedCrossover(parent1, parent2) {
  const size = parent1.length;
  const child = new Array(size).fill(-1);

  // Step 1: Select random crossover segment [start, end]
  let start = Math.floor(Math.random() * size);
  let end = Math.floor(Math.random() * size);
  if (start > end) [start, end] = [end, start];

  // Step 2: Copy segment from parent1 to child
  const usedGenes = new Set();
  for (let i = start; i <= end; i++) {
    child[i] = parent1[i];
    usedGenes.add(parent1[i]);
  }

  // Step 3: Fill remaining positions with genes from parent2, in order
  let childPos = (end + 1) % size;
  for (let i = 0; i < size; i++) {
    const gene = parent2[(end + 1 + i) % size];
    if (!usedGenes.has(gene)) {
      child[childPos] = gene;
      childPos = (childPos + 1) % size;
    }
  }

  return child;
}

/**
 * Swap Mutation
 * Randomly swap two genes (delivery points) in the route
 * This introduces small random changes to explore nearby solutions
 * 
 * @param {Array} route - Route to mutate (modified in place)
 * @param {number} mutationRate - Probability of mutation (0.0 to 1.0)
 * @returns {Array} Mutated route
 */
function swapMutation(route, mutationRate) {
  if (Math.random() < mutationRate) {
    // Select two random distinct positions
    const i = Math.floor(Math.random() * route.length);
    let j = Math.floor(Math.random() * route.length);
    while (j === i) {
      j = Math.floor(Math.random() * route.length);
    }
    // Swap the two delivery points
    [route[i], route[j]] = [route[j], route[i]];
  }
  return route;
}

/**
 * Run a single generation of the Genetic Algorithm
 * 
 * Pipeline:
 *   1. Evaluate fitness of entire population
 *   2. Find the elite (best) individuals
 *   3. Create new population via selection + crossover + mutation
 *   4. Inject elites into new population (elitism)
 * 
 * @param {Array} population - Current generation of routes
 * @param {Array} points - Delivery points with lat/lng
 * @param {number} mutationRate - Mutation probability (0.0 - 1.0)
 * @param {number} eliteCount - Number of best individuals to preserve
 * @returns {Object} New population, best route, best distance, and fitness
 */
export function evolveGeneration(population, points, mutationRate, eliteCount = 2) {
  const populationSize = population.length;

  // Step 1: Calculate fitness for all individuals
  const fitnessValues = population.map((route) =>
    calculateFitness(route, points)
  );

  // Step 2: Find elite individuals (best fitness)
  const indexedFitness = fitnessValues.map((f, i) => ({ fitness: f, index: i }));
  indexedFitness.sort((a, b) => b.fitness - a.fitness);

  const elites = indexedFitness
    .slice(0, eliteCount)
    .map((item) => [...population[item.index]]);

  // Best individual stats
  const bestRoute = elites[0];
  const bestDistance = totalRouteDistance(bestRoute, points);
  const bestFitness = indexedFitness[0].fitness;

  // Step 3: Create new population
  const newPopulation = [];

  // Inject elites directly (elitism - guarantees no regression)
  for (const elite of elites) {
    newPopulation.push(elite);
  }

  // Fill remaining slots with offspring
  while (newPopulation.length < populationSize) {
    // Select two parents via tournament selection
    const parent1 = tournamentSelection(population, fitnessValues);
    const parent2 = tournamentSelection(population, fitnessValues);

    // Create child via ordered crossover
    let child = orderedCrossover(parent1, parent2);

    // Apply swap mutation
    child = swapMutation(child, mutationRate);

    newPopulation.push(child);
  }

  return {
    population: newPopulation,
    bestRoute,
    bestDistance,
    bestFitness,
  };
}

/**
 * Run the complete Genetic Algorithm
 * 
 * This is a generator function that yields results after each generation,
 * allowing the UI to update in real-time as the algorithm progresses.
 * 
 * @param {Array} points - Delivery points with lat/lng coordinates
 * @param {Object} params - GA configuration parameters
 * @param {number} params.populationSize - Number of individuals per generation
 * @param {number} params.mutationRate - Probability of mutation (0.0 - 1.0)
 * @param {number} params.generations - Total number of generations to run
 * @param {number} params.eliteCount - Number of elites to preserve
 * @yields {Object} Result of each generation including best route and stats
 */
export function* runGeneticAlgorithm(points, params) {
  const {
    populationSize = 100,
    mutationRate = 0.02,
    generations = 200,
    eliteCount = 2,
  } = params;

  if (points.length < 3) {
    throw new Error('Need at least 3 delivery points to optimize a route');
  }

  // Initialize random population
  let population = initializePopulation(populationSize, points.length);

  // Calculate initial (generation 0) best distance for comparison
  const initialDistances = population.map((route) =>
    totalRouteDistance(route, points)
  );
  const initialBestDistance = Math.min(...initialDistances);

  // Track overall best across all generations
  let overallBestRoute = null;
  let overallBestDistance = Infinity;

  // Run evolution for specified number of generations
  for (let gen = 0; gen < generations; gen++) {
    const result = evolveGeneration(population, points, mutationRate, eliteCount);
    population = result.population;

    // Update overall best if this generation found a better solution
    if (result.bestDistance < overallBestDistance) {
      overallBestDistance = result.bestDistance;
      overallBestRoute = [...result.bestRoute];
    }

    // Yield generation results for real-time UI updates
    yield {
      generation: gen + 1,
      totalGenerations: generations,
      bestRoute: overallBestRoute,
      bestDistance: overallBestDistance,
      bestFitness: result.bestFitness,
      initialDistance: initialBestDistance,
      improvement:
        ((initialBestDistance - overallBestDistance) / initialBestDistance) * 100,
      currentPopulation: population,
    };
  }
}
