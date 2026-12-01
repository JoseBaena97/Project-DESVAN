// Convierte los design tokens en variables CSS para la web.
//   colors.primary        -> --ds-color-primary
//   colors.admin.accent   -> --ds-color-admin-accent
//   palette.brown900      -> --ds-palette-brown900
//   fonts.serif           -> --ds-font-serif ("DM Serif Text", Georgia, serif)
//   spacing.md / radii.lg -> --ds-space-md / --ds-radius-lg (en px)
import { tokens as defaultTokens } from "./tokens.js";

const kebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const px = (n) => (typeof n === "number" ? `${n}px` : n);

const flatten = (obj, prefix) =>
    Object.entries(obj).flatMap(([key, value]) =>
        value && typeof value === "object"
            ? flatten(value, `${prefix}-${kebab(key)}`)
            : [[`${prefix}-${kebab(key)}`, value]],
    );

/** Lista de [nombre, valor] con todas las variables --ds-*. */
export const cssVariableEntries = (tokens = defaultTokens) => [
    ...flatten(tokens.palette, "--ds-palette"),
    ...flatten(tokens.colors, "--ds-color"),
    ...Object.entries(tokens.fonts).map(([k, family]) => [
        `--ds-font-${kebab(k)}`,
        `"${family}", ${tokens.fontFallbacks[k] ?? "sans-serif"}`,
    ]),
    ...Object.entries(tokens.fontSizes).map(([k, v]) => [`--ds-font-size-${kebab(k)}`, px(v)]),
    ...Object.entries(tokens.fontWeights).map(([k, v]) => [`--ds-font-weight-${kebab(k)}`, v]),
    ...Object.entries(tokens.spacing).map(([k, v]) => [`--ds-space-${kebab(k)}`, px(v)]),
    ...Object.entries(tokens.radii).map(([k, v]) => [`--ds-radius-${kebab(k)}`, px(v)]),
    ...Object.entries(tokens.shadows).map(([k, v]) => [`--ds-shadow-${kebab(k)}`, v.css]),
];

/**
 * Bloque CSS listo para insertar.
 * @param {Object} aliases variables extra que apuntan a las --ds-*
 *                         (p. ej. { "--text-red": "--ds-color-primary" })
 */
export const toCss = (tokens = defaultTokens, aliases = {}) => {
    const lines = cssVariableEntries(tokens).map(([name, value]) => `  ${name}: ${value};`);
    const aliasLines = Object.entries(aliases).map(
        ([name, target]) => `  ${name}: var(${target});`,
    );
    return `:root {\n${[...lines, ...aliasLines].join("\n")}\n}\n`;
};
