/**
 * Lightweight frame-synced simulation clock shared between the 3D underwater view
 * and the 2D scrolling fish-finder sonar screen without triggering React re-renders.
 */
export const sonarSimClock = {
  boatX: 16.5,
  time: 0,
};
