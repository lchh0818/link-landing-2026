export const HERO_LOGO = '/assets/home-hero-logo.svg';

export const heroMotion = {
  duration: 12,
  introDuration: 3,
  logoWidth: 278.4,
  mobileDpr: 1,
  desktopDpr: 1.5,
  tilt: { x: 0.115, y: 0.18, z: 0.043 },
  pointerTravel: { x: 10, y: 7 },
  scrollTravel: 24,
  materials: {
    upper: { color: '#f3f5ff', metalness: 0.62, roughness: 0.3 },
    lower: { color: '#6e53f5', metalness: 0.7, roughness: 0.28 },
    orb: { color: '#e0ddff', metalness: 0.75, roughness: 0.21 },
  },
  lights: { environment: 0.89, ambient: 0.68, key: 2.25, blue: 1.15, purple: 0.84 },
} as const;
