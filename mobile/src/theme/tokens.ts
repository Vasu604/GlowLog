export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const typography = {
  title: { fontSize: 28, fontWeight: '700' as const, lineHeight: 34 },
  heading: { fontSize: 22, fontWeight: '700' as const, lineHeight: 28 },
  body: { fontSize: 16, fontWeight: '500' as const, lineHeight: 22 },
  caption: { fontSize: 13, fontWeight: '500' as const, lineHeight: 18 },
  score: { fontSize: 40, fontWeight: '700' as const, lineHeight: 44 },
};

export const darkColors = {
  background: '#121212',
  surface: '#1C1C1E',
  surfaceAlt: '#2A2A2C',
  border: '#2F2F31',
  text: '#F4F4F5',
  muted: '#A1A1AA',
  primary: '#3D5A80',
  primaryText: '#D6E4F0',
  success: '#3DDC84',
  warningBg: '#3A2E14',
  warningText: '#E0B15A',
  danger: '#E57373',
  tab: '#8E8E93',
};

export const lightColors = {
  background: '#F4F1EC',
  surface: '#FFFFFF',
  surfaceAlt: '#EFEAE3',
  border: '#E0D9CF',
  text: '#1C1C1E',
  muted: '#6B6560',
  primary: '#3D5A80',
  primaryText: '#FFFFFF',
  success: '#2E7D4F',
  warningBg: '#F4E6C8',
  warningText: '#8A5A12',
  danger: '#B42318',
  tab: '#6B6560',
};

export type ThemeColors = typeof darkColors;
