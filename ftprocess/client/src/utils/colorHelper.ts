export const COLOR_MAP: Record<string, string> = {
  black: '#000000',
  charcoal: '#36454F',
  'dark grey': '#555555',
  grey: '#808080',
  gray: '#808080',
  'light grey': '#D3D3D3',
  silver: '#C0C0C0',
  white: '#FFFFFF',
  'off white': '#FAF9F6',
  ivory: '#FFFFF0',
  cream: '#FFFDD0',
  beige: '#F5F5DC',
  khaki: '#C3B091',
  tan: '#D2B48C',
  coffee: '#6F4E37',
  brown: '#8B4513',
  chocolate: '#4B2E1E',
  maroon: '#800000',
  burgundy: '#660033',
  wine: '#722F37',
  red: '#FF0000',
  crimson: '#DC143C',
  coral: '#FF7F50',
  rust: '#B7410E',
  orange: '#FFA500',
  peach: '#FFDAB9',
  gold: '#FFD700',
  mustard: '#E1AD01',
  yellow: '#FFFF00',
  olive: '#808000',
  pista: '#93C572',
  lime: '#32CD32',
  green: '#008000',
  'dark green': '#006400',
  'forest green': '#228B22',
  emerald: '#046307',
  mint: '#98FF98',
  'sea green': '#2E8B57',
  teal: '#008080',
  peacock: '#005F69',
  turquoise: '#40E0D0',
  cyan: '#00FFFF',
  aqua: '#00FFFF',
  'sky blue': '#87CEEB',
  'light blue': '#ADD8E6',
  blue: '#0000FF',
  'royal blue': '#4169E1',
  'navy blue': '#000080',
  navy: '#000080',
  indigo: '#4B0082',
  purple: '#800080',
  violet: '#8A2BE2',
  lavender: '#E6E6FA',
  magenta: '#FF00FF',
  pink: '#FFC0CB',
  'baby pink': '#F4C2C2',
  'hot pink': '#FF69B4',
  rose: '#FF007F',
  'rose gold': '#B76E79',
};

export function resolveAnyColorHex(input: string, fallbackHex = '#808080'): string {
  const raw = (input || '').trim();
  if (!raw) return fallbackHex;

  // 1. Direct Hex code (e.g. #FF5733 or #000)
  if (/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(raw)) {
    return raw;
  }

  const lower = raw.toLowerCase();

  // 2. Exact match in map
  if (COLOR_MAP[lower]) return COLOR_MAP[lower];

  // 3. Partial match (e.g. "Dark Peacock", "Light Pista")
  for (const [key, hex] of Object.entries(COLOR_MAP)) {
    if (lower.includes(key)) return hex;
  }

  // 4. Any valid CSS colour name (e.g. "slateblue", "tomato", "rebeccapurple")
  const noSpace = lower.replace(/\s+/g, '');
  if (typeof CSS !== 'undefined' && CSS.supports && CSS.supports('color', noSpace)) {
    return noSpace;
  }

  return fallbackHex;
}
