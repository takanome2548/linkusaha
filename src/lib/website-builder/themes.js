
/**
 * LinkUsaha — Website Builder Theme System
 * Phase 02: Theme Presets
 *
 * Tema website dipisahkan dari template.
 * Template menentukan layout, tema menentukan warna.
 */

export const themes = {
  'ocean-blue': {
    id: 'ocean-blue',
    name: 'Ocean Blue',
    description: 'Segar, profesional, dan terpercaya.',
    colors: {
      primary: '#2879c7',
      primaryHover: '#1f66aa',
      primaryLight: '#eaf3fc',
      secondary: '#75b5e8',
      accent: '#f0a44b',
      background: '#ffffff',
      surface: '#f5f9fd',
      text: '#172b3c',
      muted: '#687d8e',
      border: '#e0eaf2',
      buttonText: '#ffffff',
    },
  },

  'fresh-green': {
    id: 'fresh-green',
    name: 'Fresh Green',
    description: 'Alami, ramah, dan menyegarkan.',
    colors: {
      primary: '#16845b',
      primaryHover: '#106b49',
      primaryLight: '#e8f5ee',
      secondary: '#83c9a6',
      accent: '#e9ad4b',
      background: '#ffffff',
      surface: '#f4faf6',
      text: '#172d22',
      muted: '#687b70',
      border: '#e0ebe4',
      buttonText: '#ffffff',
    },
  },

  'warm-orange': {
    id: 'warm-orange',
    name: 'Warm Orange',
    description: 'Hangat, ceria, dan menggugah selera.',
    colors: {
      primary: '#df812e',
      primaryHover: '#c96c1d',
      primaryLight: '#fff2e5',
      secondary: '#f2b36d',
      accent: '#638f67',
      background: '#ffffff',
      surface: '#fff9f3',
      text: '#33261c',
      muted: '#817265',
      border: '#f0e5d9',
      buttonText: '#ffffff',
    },
  },

  'soft-purple': {
    id: 'soft-purple',
    name: 'Soft Purple',
    description: 'Lembut, kreatif, dan modern.',
    colors: {
      primary: '#8766c5',
      primaryHover: '#7151ad',
      primaryLight: '#f2edfb',
      secondary: '#b4a0df',
      accent: '#e59ab6',
      background: '#ffffff',
      surface: '#faf8fd',
      text: '#29233a',
      muted: '#797187',
      border: '#eae5f2',
      buttonText: '#ffffff',
    },
  },

  rose: {
    id: 'rose',
    name: 'Rose',
    description: 'Manis, elegan, dan bersahabat.',
    colors: {
      primary: '#d65d83',
      primaryHover: '#bd486e',
      primaryLight: '#fff0f4',
      secondary: '#efa2b9',
      accent: '#d99a5b',
      background: '#ffffff',
      surface: '#fff8fa',
      text: '#35232b',
      muted: '#806c75',
      border: '#f1e2e8',
      buttonText: '#ffffff',
    },
  },
};

// ==========================================
// THEME HELPERS
// ==========================================

export const defaultTheme = 'ocean-blue';

export function getTheme(themeId) {
  return themes[themeId] || themes[defaultTheme];
}

export function getThemeList() {
  return Object.values(themes);
}

export function getThemeCSSVariables(themeId) {
  const theme = getTheme(themeId);
  const variables = {};

  Object.entries(theme.colors).forEach(([key, value]) => {
    variables[`--lu-theme-${key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}`] = value;
  });

  return variables;
}

export default themes;
