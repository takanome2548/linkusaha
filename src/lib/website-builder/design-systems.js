
/**
 * LinkUsaha — Website Builder Design System
 * Phase 02: Design Tokens
 *
 * Pusat konfigurasi visual Website Builder.
 * Tidak mengubah CSS atau tampilan dashboard lama.
 */

export const designSystem = {
  name: 'LinkUsaha Design System',
  version: '1.0.0',

  // ==========================================
  // BRAND COLORS
  // ==========================================

  colors: {
    brand: {
      primary: '#16845b',
      primaryDark: '#106b49',
      primaryLight: '#e8f5ee',
    },

    neutral: {
      ink: '#17211d',
      muted: '#68756e',
      subtle: '#8b9690',
      line: '#e5ebe7',
      surface: '#ffffff',
      background: '#f7f9f7',
      disabled: '#eef1ef',
    },

    status: {
      success: '#16845b',
      warning: '#df812e',
      danger: '#dc4c4c',
      info: '#2879c7',
    },
  },

  // ==========================================
  // TYPOGRAPHY
  // ==========================================

  typography: {
    fontFamily: {
      heading: 'Manrope, sans-serif',
      body: 'DM Sans, sans-serif',
    },

    fontSize: {
      xs: '12px',
      sm: '13px',
      base: '14px',
      md: '16px',
      lg: '18px',
      xl: '20px',
      '2xl': '24px',
      '3xl': '30px',
      '4xl': '36px',
    },

    fontWeight: {
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
      extrabold: 800,
    },

    lineHeight: {
      tight: 1.2,
      normal: 1.5,
      relaxed: 1.7,
    },
  },

  // ==========================================
  // SPACING
  // ==========================================

  spacing: {
    0: '0px',
    1: '4px',
    2: '8px',
    3: '12px',
    4: '16px',
    5: '20px',
    6: '24px',
    8: '32px',
    10: '40px',
    12: '48px',
    16: '64px',
    20: '80px',
  },

  // ==========================================
  // BORDER RADIUS
  // ==========================================

  radius: {
    none: '0px',
    sm: '6px',
    md: '10px',
    lg: '14px',
    xl: '18px',
    '2xl': '24px',
    full: '9999px',
  },

  // ==========================================
  // SHADOW
  // ==========================================

  shadow: {
    none: 'none',
    sm: '0 1px 2px rgba(23, 33, 29, 0.05)',
    md: '0 4px 12px rgba(23, 33, 29, 0.06)',
    lg: '0 10px 30px rgba(23, 33, 29, 0.08)',
    xl: '0 18px 45px rgba(23, 33, 29, 0.10)',
  },

  // ==========================================
  // BREAKPOINTS
  // ==========================================

  breakpoint: {
    mobile: '480px',
    tablet: '768px',
    desktop: '1024px',
    wide: '1280px',
  },

  // ==========================================
  // EDITOR LAYOUT
  // ==========================================

  editor: {
    toolbarHeight: '64px',
    sidebarWidth: '240px',
    propertiesWidth: '300px',

    preview: {
      minWidth: '320px',
      maxWidth: '1440px',
      background: '#f1f4f2',
    },

    mobile: {
      toolbarHeight: '56px',
      panelWidth: '100%',
    },
  },

  // ==========================================
  // COMPONENT SIZES
  // ==========================================

  component: {
    button: {
      height: {
        sm: '34px',
        md: '40px',
        lg: '46px',
      },
    },

    input: {
      height: {
        sm: '36px',
        md: '42px',
        lg: '48px',
      },
    },

    icon: {
      sm: '16px',
      md: '20px',
      lg: '24px',
    },
  },
};

// ==========================================
// CSS VARIABLE GENERATOR
// ==========================================

export function getDesignSystemCSSVariables() {
  const variables = {};

  Object.entries(designSystem.colors.brand).forEach(
    ([key, value]) => {
      variables[`--lu-brand-${key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}`] = value;
    }
  );

  Object.entries(designSystem.colors.neutral).forEach(
    ([key, value]) => {
      variables[`--lu-${key}`] = value;
    }
  );

  Object.entries(designSystem.typography.fontFamily).forEach(
    ([key, value]) => {
      variables[`--lu-font-${key}`] = value;
    }
  );

  Object.entries(designSystem.radius).forEach(
    ([key, value]) => {
      variables[`--lu-radius-${key}`] = value;
    }
  );

  Object.entries(designSystem.shadow).forEach(
    ([key, value]) => {
      variables[`--lu-shadow-${key}`] = value;
    }
  );

  return variables;
}

export default designSystem;
