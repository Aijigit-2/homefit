/** HomeFit design tokens — "Premium Dark Fitness" (spec section 5). */
export const colors = {
  background: '#0B0D10',
  surface: '#15191F',
  surfaceSecondary: '#202630',
  border: '#2A313C',
  accent: '#B7F36B',
  accentPressed: '#9FD95A',
  onAccent: '#0B0D10',
  text: '#F5F7F4',
  textSecondary: '#929AA5',
  textMuted: '#5E6670',
  error: '#FF6262',
  success: '#65D6A5',
  overlay: 'rgba(0,0,0,0.6)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const typography = {
  display: { fontSize: 34, lineHeight: 40, fontWeight: '800' },
  title: { fontSize: 26, lineHeight: 32, fontWeight: '700' },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '700' },
  subheading: { fontSize: 17, lineHeight: 22, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 21, fontWeight: '400' },
  label: { fontSize: 13, lineHeight: 18, fontWeight: '600' },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '400' },
} as const;

/** Minimum touch target, keeps one-handed use comfortable. */
export const hitSize = 48;
