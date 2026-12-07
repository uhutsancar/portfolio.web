/**
 * Whether a position from the browser's Geolocation API falls inside
 * Türkiye. The outline is a coarse trace of the land border and the coast
 * (longitude, latitude), drawn so the Greek islands just off the Aegean
 * coast stay outside. It decides a page language, nothing more: a few
 * kilometres of error at a border only means the other language is one
 * click away.
 */
const OUTLINE: [number, number][] = [
  [26.04, 40.73],
  [26.36, 41.71],
  [26.62, 41.97],
  [28.0, 41.98],
  [29.1, 41.25],
  [31.4, 41.3],
  [33.5, 42.02],
  [35.2, 42.1],
  [36.9, 41.4],
  [38.4, 41.05],
  [39.7, 41.12],
  [40.6, 41.12],
  [41.55, 41.52],
  [42.8, 41.58],
  [43.5, 41.1],
  [43.6, 40.98],
  [43.75, 40.1],
  [44.82, 39.65],
  [44.8, 39.4],
  [44.0, 39.4],
  [44.3, 38.4],
  [44.3, 37.9],
  [44.8, 37.15],
  [43.4, 37.25],
  [42.35, 37.1],
  [41.2, 37.08],
  [40.0, 36.85],
  [38.2, 36.9],
  [37.0, 36.65],
  [36.6, 36.85],
  [36.7, 36.25],
  [36.2, 35.85],
  [35.9, 35.9],
  [36.2, 36.6],
  [35.5, 36.6],
  [34.6, 36.8],
  [33.6, 36.15],
  [32.5, 36.05],
  [30.6, 36.3],
  [29.6, 36.15],
  [28.2, 36.7],
  [27.4, 37.0],
  [27.25, 37.4],
  [27.2, 37.9],
  [26.3, 38.3],
  [26.75, 38.45],
  [26.88, 39.07],
  [26.67, 39.32],
  [26.95, 39.58],
  [26.07, 39.48],
  [26.15, 40.0],
  [26.4, 40.25],
  [26.18, 40.05],
  [26.6, 40.6],
]

export function isInTurkey(latitude: number, longitude: number) {
  let inside = false
  for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) {
    const [xi, yi] = OUTLINE[i]!
    const [xj, yj] = OUTLINE[j]!
    if ((yi > latitude) !== (yj > latitude) && longitude < ((xj - xi) * (latitude - yi)) / (yj - yi) + xi)
      inside = !inside
  }
  return inside
}
