import { Platform } from 'react-native';

// ─── Color Palette ────────────────────────────────────────────────────────────

export const Colors = {
  // Brand
  primary:       '#3B0CA8',   // Deep royal purple
  primaryLight:  '#5B21B6',   // Medium purple
  primaryDark:   '#1E0660',   // Very deep purple
  secondary:     '#F59E0B',   // Warm gold
  secondaryLight:'#FCD34D',   // Light gold
  accent:        '#7C3AED',   // Vibrant violet

  // Backgrounds
  background:    '#FFFFFF',
  backgroundAlt: '#F7F4FF',   // Soft purple tint
  surface:       '#FFFFFF',
  surfaceAlt:    '#F9F9F9',

  // Cards & Borders
  card:          '#FFFFFF',
  cardBorder:    '#EDE8FF',
  border:        '#E5E0F5',
  divider:       '#F0ECF9',

  // Text
  textPrimary:   '#1A1033',
  textSecondary: '#6B6280',
  textTertiary:  '#9E98B0',
  textInverse:   '#FFFFFF',
  textOnPrimary: '#FFFFFF',

  // Status
  success:       '#059669',
  successLight:  '#D1FAE5',
  error:         '#DC2626',
  errorLight:    '#FEE2E2',
  warning:       '#D97706',
  warningLight:  '#FEF3C7',
  info:          '#2563EB',
  infoLight:     '#DBEAFE',

  // Event Status
  statusDraft:    '#6B7280',
  statusPublished:'#059669',
  statusClosed:   '#DC2626',

  // UI Elements
  overlay:       'rgba(26, 16, 51, 0.6)',
  shimmer:       '#EDE8FF',
  shadowColor:   '#3B0CA8',
};

// ─── Gradients ────────────────────────────────────────────────────────────────

export const Gradients = {
  primary:  ['#3B0CA8', '#5B21B6'],
  splash:   ['#1E0660', '#3B0CA8', '#5B21B6'],
  card:     ['#5B21B6', '#3B0CA8'],
  gold:     ['#F59E0B', '#D97706'],
  surface:  ['#F7F4FF', '#EDE8FF'],
  welcome:  ['#1E0660', '#3B0CA8'],
};

// ─── Typography ───────────────────────────────────────────────────────────────

export const FontFamily = {
  regular:    Platform.OS === 'ios' ? 'Georgia' : 'serif',
  medium:     Platform.OS === 'ios' ? 'Georgia' : 'serif',
  semiBold:   Platform.OS === 'ios' ? 'Georgia-Bold' : 'serif',
  bold:       Platform.OS === 'ios' ? 'Georgia-Bold' : 'serif',
  mono:       Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  display:    Platform.OS === 'ios' ? 'Georgia-Bold' : 'serif',
};

export const FontSize = {
  xs:   11,
  sm:   13,
  base: 15,
  md:   16,
  lg:   18,
  xl:   20,
  '2xl':24,
  '3xl':28,
  '4xl':34,
  '5xl':40,
};

export const LineHeight = {
  xs:   16,
  sm:   18,
  base: 22,
  md:   24,
  lg:   26,
  xl:   28,
  '2xl':32,
  '3xl':36,
  '4xl':42,
};

// ─── Spacing ──────────────────────────────────────────────────────────────────

export const Spacing = {
  xs:  4,
  sm:  8,
  md:  12,
  base:16,
  lg:  20,
  xl:  24,
  '2xl':32,
  '3xl':40,
  '4xl':48,
  '5xl':64,
};

// ─── Border Radius ────────────────────────────────────────────────────────────

export const Radius = {
  xs:  4,
  sm:  8,
  md:  12,
  lg:  16,
  xl:  20,
  '2xl':24,
  '3xl':32,
  full:9999,
};

// ─── Shadows ──────────────────────────────────────────────────────────────────

export const Shadows = {
  sm: {
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 12,
    elevation: 4,
  },
  lg: {
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  card: {
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
};
