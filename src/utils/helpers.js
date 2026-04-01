/**
 * Helper Utilities
 * 
 * Constants and helper functions for the Food Delivery Route Planner
 */

/**
 * Default map center coordinates (New Delhi, India)
 * Used when no delivery points have been added yet
 */
export const DEFAULT_CENTER = { lat: 28.6139, lng: 77.209 };

/**
 * Default map zoom level
 * 12 gives a good city-level view
 */
export const DEFAULT_ZOOM = 12;

/**
 * Demo delivery points dataset
 * 15 realistic locations spread across New Delhi for demonstration
 * Each point has lat, lng, and a descriptive name
 */
export const DEMO_POINTS = [
  { lat: 28.6304, lng: 77.2177, name: 'Connaught Place' },
  { lat: 28.6562, lng: 77.2410, name: 'Old Delhi Station' },
  { lat: 28.5933, lng: 77.2507, name: 'Humayuns Tomb' },
  { lat: 28.6127, lng: 77.2295, name: 'India Gate' },
  { lat: 28.5244, lng: 77.1855, name: 'Qutub Minar' },
  { lat: 28.6353, lng: 77.2250, name: 'Karol Bagh' },
  { lat: 28.5672, lng: 77.2100, name: 'Hauz Khas' },
  { lat: 28.5494, lng: 77.2500, name: 'Nehru Place' },
  { lat: 28.6692, lng: 77.4538, name: 'Noida Sec 62' },
  { lat: 28.4595, lng: 77.0266, name: 'Gurgaon Cyber Hub' },
  { lat: 28.6328, lng: 77.2197, name: 'Rajiv Chowk' },
  { lat: 28.5535, lng: 77.2588, name: 'Sarita Vihar' },
  { lat: 28.6863, lng: 77.2218, name: 'Pitampura' },
  { lat: 28.5733, lng: 77.3210, name: 'Mayur Vihar' },
  { lat: 28.6469, lng: 77.1724, name: 'Patel Nagar' },
];

/**
 * Default GA parameters
 * These values provide good results for 10-20 delivery points
 */
export const DEFAULT_GA_PARAMS = {
  populationSize: 150,
  mutationRate: 0.03,
  generations: 300,
  eliteCount: 3,
};

/**
 * Generate a random color for route visualization
 * @returns {string} Hex color string
 */
export function randomColor() {
  const colors = [
    '#6c5ce7', '#00b894', '#e17055', '#74b9ff',
    '#fdcb6e', '#a29bfe', '#55efc4', '#fab1a0',
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

/**
 * Format a number to a fixed number of decimal places
 * @param {number} num - Number to format
 * @param {number} decimals - Number of decimal places
 * @returns {string} Formatted number string
 */
export function formatNumber(num, decimals = 2) {
  if (num === null || num === undefined || isNaN(num)) return '—';
  return num.toFixed(decimals);
}

/**
 * Generate a unique ID for delivery points
 * @returns {string} Unique ID string
 */
export function generateId() {
  return `point-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Throttle a function to limit execution frequency
 * Useful for preventing excessive re-renders during GA execution
 * 
 * @param {Function} fn - Function to throttle
 * @param {number} delay - Minimum milliseconds between calls
 * @returns {Function} Throttled function
 */
export function throttle(fn, delay) {
  let lastCall = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      return fn.apply(this, args);
    }
  };
}
