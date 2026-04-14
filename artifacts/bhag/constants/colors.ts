export type ThemeId =
  | 'midnight-blue' | 'cyber-purple' | 'emerald-night' | 'crimson-dark' | 'cosmic-gold'
  | 'arctic-white' | 'rose-dawn' | 'forest-mist' | 'amber-sun' | 'lavender-sky';

export interface ThemeColors {
  id: ThemeId;
  name: string;
  isDark: boolean;
  background: string;
  surface: string;
  primary: string;
  primaryForeground: string;
  foreground: string;
  muted: string;
  mutedForeground: string;
  border: string;
  glass: string;
  glassBorder: string;
  glassStrong: string;
  accent: string;
  destructive: string;
  success: string;
  warning: string;
  card: string;
  cardForeground: string;
  secondary: string;
  secondaryForeground: string;
  input: string;
  text: string;
  tint: string;
  radius: number;
}

export const THEMES: Record<ThemeId, ThemeColors> = {
  'midnight-blue': {
    id: 'midnight-blue', name: 'Midnight Blue', isDark: true,
    background: '#0A0E1A', surface: '#111827', primary: '#4A9FFF',
    primaryForeground: '#ffffff', foreground: '#E8F4FF', muted: '#1A2235',
    mutedForeground: '#6B8099', border: 'rgba(74,159,255,0.2)',
    glass: 'rgba(74,159,255,0.08)', glassBorder: 'rgba(74,159,255,0.3)',
    glassStrong: 'rgba(74,159,255,0.18)', accent: '#1D3461',
    destructive: '#FF4757', success: '#2ECC71', warning: '#F1C40F',
    card: '#0F1526', cardForeground: '#E8F4FF',
    secondary: '#1A2235', secondaryForeground: '#8BA5C0',
    input: 'rgba(74,159,255,0.15)', text: '#E8F4FF', tint: '#4A9FFF', radius: 16,
  },
  'cyber-purple': {
    id: 'cyber-purple', name: 'Cyber Purple', isDark: true,
    background: '#0D0A1A', surface: '#15102A', primary: '#9B59FF',
    primaryForeground: '#ffffff', foreground: '#E8DFFF', muted: '#1A1530',
    mutedForeground: '#7B6A99', border: 'rgba(155,89,255,0.2)',
    glass: 'rgba(155,89,255,0.08)', glassBorder: 'rgba(155,89,255,0.3)',
    glassStrong: 'rgba(155,89,255,0.18)', accent: '#2D1B4E',
    destructive: '#FF4757', success: '#2ECC71', warning: '#F1C40F',
    card: '#100D20', cardForeground: '#E8DFFF',
    secondary: '#1A1530', secondaryForeground: '#9B8AB5',
    input: 'rgba(155,89,255,0.15)', text: '#E8DFFF', tint: '#9B59FF', radius: 16,
  },
  'emerald-night': {
    id: 'emerald-night', name: 'Emerald Night', isDark: true,
    background: '#0A1A10', surface: '#0F2218', primary: '#00E87A',
    primaryForeground: '#000000', foreground: '#DFFFF0', muted: '#152B1D',
    mutedForeground: '#5A8A6A', border: 'rgba(0,232,122,0.2)',
    glass: 'rgba(0,232,122,0.08)', glassBorder: 'rgba(0,232,122,0.3)',
    glassStrong: 'rgba(0,232,122,0.18)', accent: '#0A3320',
    destructive: '#FF4757', success: '#00E87A', warning: '#F1C40F',
    card: '#0C1F13', cardForeground: '#DFFFF0',
    secondary: '#152B1D', secondaryForeground: '#60A070',
    input: 'rgba(0,232,122,0.15)', text: '#DFFFF0', tint: '#00E87A', radius: 16,
  },
  'crimson-dark': {
    id: 'crimson-dark', name: 'Crimson Dark', isDark: true,
    background: '#1A0A0A', surface: '#2A1010', primary: '#FF3A3A',
    primaryForeground: '#ffffff', foreground: '#FFE8E8', muted: '#2A1515',
    mutedForeground: '#8A5A5A', border: 'rgba(255,58,58,0.2)',
    glass: 'rgba(255,58,58,0.08)', glassBorder: 'rgba(255,58,58,0.3)',
    glassStrong: 'rgba(255,58,58,0.18)', accent: '#4E1B1B',
    destructive: '#FF6B6B', success: '#2ECC71', warning: '#F1C40F',
    card: '#200D0D', cardForeground: '#FFE8E8',
    secondary: '#2A1515', secondaryForeground: '#B07070',
    input: 'rgba(255,58,58,0.15)', text: '#FFE8E8', tint: '#FF3A3A', radius: 16,
  },
  'cosmic-gold': {
    id: 'cosmic-gold', name: 'Cosmic Gold', isDark: true,
    background: '#0A0A0A', surface: '#1A1600', primary: '#FFD700',
    primaryForeground: '#000000', foreground: '#FFF8DC', muted: '#1A1800',
    mutedForeground: '#7A6A00', border: 'rgba(255,215,0,0.2)',
    glass: 'rgba(255,215,0,0.08)', glassBorder: 'rgba(255,215,0,0.3)',
    glassStrong: 'rgba(255,215,0,0.18)', accent: '#2A2200',
    destructive: '#FF4757', success: '#2ECC71', warning: '#FFD700',
    card: '#0F0F00', cardForeground: '#FFF8DC',
    secondary: '#1A1800', secondaryForeground: '#9A8A00',
    input: 'rgba(255,215,0,0.15)', text: '#FFF8DC', tint: '#FFD700', radius: 16,
  },
  'arctic-white': {
    id: 'arctic-white', name: 'Arctic White', isDark: false,
    background: '#F8FAFF', surface: '#FFFFFF', primary: '#2563EB',
    primaryForeground: '#ffffff', foreground: '#1A2035', muted: '#EEF2FF',
    mutedForeground: '#6B7DB3', border: 'rgba(37,99,235,0.15)',
    glass: 'rgba(37,99,235,0.07)', glassBorder: 'rgba(37,99,235,0.25)',
    glassStrong: 'rgba(37,99,235,0.15)', accent: '#DBEAFE',
    destructive: '#EF4444', success: '#16A34A', warning: '#D97706',
    card: '#FFFFFF', cardForeground: '#1A2035',
    secondary: '#EEF2FF', secondaryForeground: '#3B5BA0',
    input: 'rgba(37,99,235,0.1)', text: '#1A2035', tint: '#2563EB', radius: 16,
  },
  'rose-dawn': {
    id: 'rose-dawn', name: 'Rose Dawn', isDark: false,
    background: '#FFF5F5', surface: '#FFFFFF', primary: '#E91E8C',
    primaryForeground: '#ffffff', foreground: '#2D1020', muted: '#FFE4F0',
    mutedForeground: '#9B4570', border: 'rgba(233,30,140,0.15)',
    glass: 'rgba(233,30,140,0.07)', glassBorder: 'rgba(233,30,140,0.25)',
    glassStrong: 'rgba(233,30,140,0.15)', accent: '#FCE4EC',
    destructive: '#EF4444', success: '#16A34A', warning: '#D97706',
    card: '#FFFFFF', cardForeground: '#2D1020',
    secondary: '#FFE4F0', secondaryForeground: '#B52070',
    input: 'rgba(233,30,140,0.1)', text: '#2D1020', tint: '#E91E8C', radius: 16,
  },
  'forest-mist': {
    id: 'forest-mist', name: 'Forest Mist', isDark: false,
    background: '#F0F7F0', surface: '#FFFFFF', primary: '#16A34A',
    primaryForeground: '#ffffff', foreground: '#1A2D1A', muted: '#DCF0DC',
    mutedForeground: '#507050', border: 'rgba(22,163,74,0.15)',
    glass: 'rgba(22,163,74,0.07)', glassBorder: 'rgba(22,163,74,0.25)',
    glassStrong: 'rgba(22,163,74,0.15)', accent: '#DCFCE7',
    destructive: '#EF4444', success: '#16A34A', warning: '#D97706',
    card: '#FFFFFF', cardForeground: '#1A2D1A',
    secondary: '#DCF0DC', secondaryForeground: '#267040',
    input: 'rgba(22,163,74,0.1)', text: '#1A2D1A', tint: '#16A34A', radius: 16,
  },
  'amber-sun': {
    id: 'amber-sun', name: 'Amber Sun', isDark: false,
    background: '#FFFBF0', surface: '#FFFFFF', primary: '#D97706',
    primaryForeground: '#ffffff', foreground: '#2D1F00', muted: '#FEF3C7',
    mutedForeground: '#8A6020', border: 'rgba(217,119,6,0.15)',
    glass: 'rgba(217,119,6,0.07)', glassBorder: 'rgba(217,119,6,0.25)',
    glassStrong: 'rgba(217,119,6,0.15)', accent: '#FEF9C3',
    destructive: '#EF4444', success: '#16A34A', warning: '#D97706',
    card: '#FFFFFF', cardForeground: '#2D1F00',
    secondary: '#FEF3C7', secondaryForeground: '#A07030',
    input: 'rgba(217,119,6,0.1)', text: '#2D1F00', tint: '#D97706', radius: 16,
  },
  'lavender-sky': {
    id: 'lavender-sky', name: 'Lavender Sky', isDark: false,
    background: '#F5F0FF', surface: '#FFFFFF', primary: '#7C3AED',
    primaryForeground: '#ffffff', foreground: '#1A0A2D', muted: '#EDE0FF',
    mutedForeground: '#7050A0', border: 'rgba(124,58,237,0.15)',
    glass: 'rgba(124,58,237,0.07)', glassBorder: 'rgba(124,58,237,0.25)',
    glassStrong: 'rgba(124,58,237,0.15)', accent: '#EDE9FE',
    destructive: '#EF4444', success: '#16A34A', warning: '#D97706',
    card: '#FFFFFF', cardForeground: '#1A0A2D',
    secondary: '#EDE0FF', secondaryForeground: '#6030B0',
    input: 'rgba(124,58,237,0.1)', text: '#1A0A2D', tint: '#7C3AED', radius: 16,
  },
};

export const DEFAULT_THEME_ID: ThemeId = 'midnight-blue';
export const THEME_LIST = Object.values(THEMES);

const colors = {
  light: {
    text: '#0a0a0a', tint: '#2f95dc', background: '#ffffff', foreground: '#0a0a0a',
    card: '#f9f9f9', cardForeground: '#0a0a0a', primary: '#2f95dc',
    primaryForeground: '#ffffff', secondary: '#f0f0f0', secondaryForeground: '#1a1a1a',
    muted: '#f0f0f0', mutedForeground: '#737373', accent: '#f0f0f0',
    accentForeground: '#1a1a1a', destructive: '#ef4444', destructiveForeground: '#ffffff',
    border: '#e5e5e5', input: '#e5e5e5',
  },
  radius: 16,
};

export default colors;
