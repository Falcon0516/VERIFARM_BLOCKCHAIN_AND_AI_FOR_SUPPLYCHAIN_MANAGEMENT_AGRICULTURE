// VeriFarm Design System Tokens
// Matches the Karnataka Agriculture Department design spec

export const Colors = {
  bgDark: '#0D1F0F',
  bgLight: '#F4F6F0',
  greenPrimary: '#1B6B2F',
  greenMid: '#2D8C44',
  greenLight: '#E8F5E9',
  greenMuted: '#4A7C50',
  greenFaint: '#6B8B6E',
  amber: '#F4A21C',
  amberBg: '#FFF8E1',
  red: '#C62828',
  redBg: '#FFEBEE',
  blue: '#1565C0',
  blueBg: '#E3F2FD',
  purpleBg: '#F3E8FD',
  purple: '#7B1FA2',
  pink: '#E91E63',
  pinkBg: '#FCE4EC',
  textPrimary: '#0D1F0F',
  textSecondary: '#6B8B6E',
  border: '#EEF2EE',
  white: '#FFFFFF',
  skeleton: '#E0E0E0',
};

export const Typography = {
  fontFamily: 'System', // DM Sans would require expo-font loading; System is fine for now
  monoFamily: 'monospace',
  size: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 18,
    xxl: 24,
    xxxl: 32,
    hero: 40,
  },
  weight: {
    light: '300' as const,
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  screenPaddingBottom: 80,
};

export const Radii = {
  card: 16,
  button: 14,
  input: 12,
  badge: 20,
  avatar: 50,
  full: 999,
};

export const Shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  elevated: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
};

export const BadgeStyles = {
  green: { backgroundColor: Colors.greenLight, color: Colors.greenPrimary },
  amber: { backgroundColor: Colors.amberBg, color: '#E65100' },
  red: { backgroundColor: Colors.redBg, color: Colors.red },
  blue: { backgroundColor: Colors.blueBg, color: '#0D47A1' },
  gray: { backgroundColor: '#F3F4F6', color: '#4B5563' },
  purple: { backgroundColor: Colors.purpleBg, color: Colors.purple },
  pink: { backgroundColor: Colors.pinkBg, color: Colors.pink },
};

export const RoleColors: Record<string, { primary: string; bg: string; icon: string }> = {
  FARMER: { primary: Colors.greenPrimary, bg: Colors.greenLight, icon: '🌾' },
  OPERATOR: { primary: Colors.greenPrimary, bg: Colors.greenLight, icon: '🏪' },
  TRADER: { primary: '#E65100', bg: Colors.amberBg, icon: '💰' },
  TRANSPORTER: { primary: Colors.blue, bg: Colors.blueBg, icon: '🚛' },
  PROCESSOR: { primary: Colors.purple, bg: Colors.purpleBg, icon: '⚙️' },
  RETAILER: { primary: Colors.pink, bg: Colors.pinkBg, icon: '🛍️' },
  QC_INSPECTOR: { primary: Colors.red, bg: Colors.redBg, icon: '🔬' },
  GOVERNMENT: { primary: '#37474F', bg: '#ECEFF1', icon: '🏛️' },
};
