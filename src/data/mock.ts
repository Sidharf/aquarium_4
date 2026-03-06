export const TANK = {
  width: 16,
  height: 10,
  depth: 6,
  waterLevel: 4.6,
  frameColor: '#2a2a2a',
}

export const PEBBLES = Array.from({ length: 120 }, (_, i) => ({
  id: i,
  x: (Math.random() - 0.5) * 14,
  z: (Math.random() - 0.5) * 4.5,
  r: 0.12 + Math.random() * 0.22,
  rotX: Math.random() * Math.PI,
  rotZ: Math.random() * Math.PI,
  shade: 0.55 + Math.random() * 0.35,
}))

export const BUBBLES_COUNT = 90

export const FISH_COLORS = {
  blue: {
    body: '#192660',
    bodySheen: '#2a3a8a',
    fin: '#e8b820',
    eye: '#000000',
    eyeWhite: '#ffffff',
  },
  clown: {
    body: '#e85c10',
    stripe: '#ffffff',
    fin: '#cc4400',
    eye: '#000000',
    eyeWhite: '#ffffff',
  },
}
