// Design tokens de El Desván: la única fuente de colores, tipografías,
// espaciados, radios y sombras para la web y la app móvil.
//
// - Números sin unidad (px en web, puntos en React Native).
// - Web: se convierten en variables CSS --ds-* (ver ./css.js).
// - Móvil: se importan directamente en los StyleSheet.
//
// Si cambias un valor aquí, cambia en las dos plataformas.

// Paleta base: colores con nombre propio. No usar directamente en la UI;
// usar los colores semánticos de `colors`.
export const palette = {
    // marrones (texto)
    brown900: "#3d271d",
    brown700: "#5a4235",
    brown600: "#6c5a52",
    brown500: "#7c685c",
    brown400: "#8c7a72",
    brown300: "#a39083",
    brown200: "#b0a099",

    // rojos de marca
    red700: "#7b2416",
    red800: "#631c11",
    red900: "#5d190e",

    // cremas y arenas (fondos)
    cream50: "#fffbf7",
    cream100: "#fff8f5",
    cream150: "#fcf9f5",
    cream200: "#faf0eb",
    cream300: "#f8ebe6",
    sand100: "#f7efe4",
    sand200: "#efe4d4",
    sand300: "#f2e9d8",
    sand400: "#eedfc5",
    sand500: "#eedec5",

    // tonos de secciones concretas de la web
    sand600: "#f1dabe", // barra de navegación
    sand250: "#f8e5ca", // portada de inicio
    sand150: "#f5e9d3", // tarjeta "Descubre más"
    sand350: "#e7d5bb", // borde discontinuo de avisos
    cream250: "#f5eedf", // recuadro de la mascota en la portada
    cream125: "#faf5ee", // tarjeta de promoción del detalle
    cream160: "#faf6f0", // píldoras de datos del detalle
    cream175: "#fdf6ec", // aviso de aforo limitado
    peach100: "#fdeedc", // fondo de la inicial del avatar
    brown450: "#8c5b3e", // inicial del avatar
    brown250: "#bfaea2", // texto de ejemplo en los campos
    starGold: "#f0b73a", // estrellas de valoración

    // bordes
    border100: "#ddd3c7",
    border200: "#d8cebf",
    border300: "#b5927a",

    white: "#ffffff",
    gold: "#c9a84c",
    blue: "#2f6fde",

    // panel de administración (paleta propia, más neutra)
    slate50: "#f0f2f5",
    slate100: "#e2e8f0",
    slate500: "#718096",
    slate600: "#8a94a6",
    slate900: "#1a202c",
    navy900: "#1a1f2e",
    indigo500: "#4f6ef7",
    indigo600: "#3a58e0",
    success: "#28a745",
    warning: "#e67e22",
    danger: "#dc3545",
};

// Colores por uso. Es lo que deben usar las pantallas.
export const colors = {
    background: palette.cream100, // fondo general
    backgroundAlt: palette.sand400, // franjas y cabeceras
    surface: palette.white, // tarjetas
    surfaceMuted: palette.sand300, // tarjetas secundarias
    sidebar: palette.sand100,
    activeBackground: palette.sand200,
    iconBackground: palette.cream300,
    header: palette.sand600, // barra superior
    hero: palette.sand250, // portada
    heroCard: palette.cream250,
    discover: palette.sand150,
    promo: palette.cream125,
    chip: palette.cream160, // píldoras de datos
    notice: palette.cream175, // avisos destacados (aforo)
    noticeBorder: palette.sand350,
    authCard: palette.cream150, // tarjeta de login y registro
    authBackground: palette.cream50,
    avatarBackground: palette.peach100,
    avatarText: palette.brown450,
    cardBorder: palette.cream200, // borde suave de las tarjetas blancas

    text: palette.brown900,
    textMuted: palette.brown600,
    textSubtle: palette.brown400,
    textOnPrimary: palette.white,
    textSoft: palette.brown700, // párrafos largos
    placeholder: palette.brown250,
    iconMuted: palette.brown300, // iconos dentro de los campos

    primary: palette.red700,
    primaryHover: palette.red800,
    primaryPressed: palette.red900,

    border: palette.border100,
    borderStrong: palette.border200,
    borderFocus: palette.border300,

    accent: palette.gold,
    star: palette.starGold,
    userLocation: palette.blue,

    success: palette.success,
    warning: palette.warning,
    danger: palette.danger,

    admin: {
        background: palette.slate50,
        sidebar: palette.navy900,
        sidebarText: palette.slate600,
        sidebarActive: palette.white,
        accent: palette.indigo500,
        accentHover: palette.indigo600,
        border: palette.slate100,
        surface: palette.white,
        text: palette.slate900,
        textMuted: palette.slate500,
    },
};

// Familias tipográficas (en móvil se cargan con expo-font con estos nombres)
export const fonts = {
    serif: "DM Serif Text",
    sans: "Space Grotesk",
    mono: "Courier Prime",
    // las pantallas de acceso y la cuenta usan otras familias de momento
    authSerif: "Fraunces",
    authSans: "Outfit",
    accountSans: "Roboto",
};

// Pila de respaldo de cada familia en la web
export const fontFallbacks = {
    serif: "Georgia, serif",
    sans: "sans-serif",
    mono: '"Courier New", monospace',
    authSerif: "serif",
    authSans: "sans-serif",
    accountSans: '"Space Grotesk", sans-serif',
};

export const fontSizes = {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 22,
    xxl: 28,
    display: 40,
};

export const fontWeights = {
    regular: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
};

// Escala de espaciado (múltiplos de 4)
export const spacing = {
    xxs: 4,
    xs: 8,
    sm: 12,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
};

export const radii = {
    sm: 6,
    md: 8,
    lg: 12,
    xl: 16,
    xxl: 20,
    pill: 999,
};

// Sombras: `css` para la web y el resto para React Native
export const shadows = {
    sm: {
        css: "0 2px 6px rgba(61, 39, 29, 0.05)",
        shadowColor: palette.brown900,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
        elevation: 1,
    },
    md: {
        css: "0 4px 12px rgba(61, 39, 29, 0.07)",
        shadowColor: palette.brown900,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.07,
        shadowRadius: 12,
        elevation: 3,
    },
    lg: {
        css: "0 8px 24px rgba(61, 39, 29, 0.12)",
        shadowColor: palette.brown900,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 24,
        elevation: 6,
    },
};

export const tokens = {
    palette,
    colors,
    fonts,
    fontFallbacks,
    fontSizes,
    fontWeights,
    spacing,
    radii,
    shadows,
};

export default tokens;
