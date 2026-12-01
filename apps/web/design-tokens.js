// Inyecta los design tokens de @desvan/shared en el index.html como variables
// CSS (--ds-*), antes que cualquier otra hoja de estilos: sin parpadeo y sin
// un fichero CSS que mantener a mano.
//
// Las variables antiguas de cada sección (--text-red, --account-red...) se
// mantienen como alias de los tokens para no tener que tocar todos los CSS.
// En código nuevo, usar directamente las --ds-*.
//
// Si cambias packages/shared/src/theme/tokens.js, reinicia `npm run dev`.
import { toCss } from "../../packages/shared/src/theme/index.js";

export const legacyAliases = {
    // index.css (general)
    "--bg-top": "--ds-color-background-alt",
    "--bg-main": "--ds-color-background",
    "--text-dark": "--ds-color-text",
    "--text-red": "--ds-color-primary",
    "--card-bg": "--ds-color-surface",
    "--icon-bg": "--ds-color-icon-background",
    "--font-serif": "--ds-font-serif",
    "--font-sans": "--ds-font-sans",

    // Login.css (acceso)
    "--auth-bg-cream": "--ds-palette-cream50",
    "--auth-bg-sidebar": "--ds-color-background-alt",
    "--auth-text-dark": "--ds-color-text",
    "--auth-text-muted": "--ds-palette-brown500",
    "--auth-brand-red": "--ds-color-primary",
    "--auth-brand-red-hover": "--ds-color-primary-pressed",
    "--auth-border-color": "--ds-color-border-strong",
    "--auth-border-focus": "--ds-color-border-focus",
    "--auth-card-bg": "--ds-palette-cream150",
    "--auth-font-serif": "--ds-font-auth-serif",
    "--auth-font-sans": "--ds-font-auth-sans",
    "--auth-font-mono": "--ds-font-mono",

    // account.css (área personal)
    "--account-bg": "--ds-color-background",
    "--account-sidebar-bg": "--ds-color-sidebar",
    "--account-card": "--ds-color-surface-muted",
    "--account-card-white": "--ds-color-surface",
    "--account-red": "--ds-color-primary",
    "--account-red-hover": "--ds-color-primary-hover",
    "--account-brown": "--ds-color-text",
    "--account-brown-muted": "--ds-color-text-muted",
    "--account-border": "--ds-color-border",
    "--account-active-bg": "--ds-color-active-background",
    "--account-font-serif": "--ds-font-serif",
    "--account-font-sans": "--ds-font-account-sans",
    "--account-font-mono": "--ds-font-mono",

    // admin.css (panel de administración)
    "--admin-bg": "--ds-color-admin-background",
    "--admin-sidebar-bg": "--ds-color-admin-sidebar",
    "--admin-sidebar-text": "--ds-color-admin-sidebar-text",
    "--admin-sidebar-active": "--ds-color-admin-sidebar-active",
    "--admin-accent": "--ds-color-admin-accent",
    "--admin-accent-hover": "--ds-color-admin-accent-hover",
    "--admin-danger": "--ds-color-danger",
    "--admin-warning": "--ds-color-warning",
    "--admin-success": "--ds-color-success",
    "--admin-border": "--ds-color-admin-border",
    "--admin-card-bg": "--ds-color-admin-surface",
    "--admin-text": "--ds-color-admin-text",
    "--admin-text-muted": "--ds-color-admin-text-muted",
};

export const designTokensPlugin = () => ({
    name: "desvan-design-tokens",
    transformIndexHtml(html) {
        return {
            html,
            tags: [
                {
                    tag: "style",
                    attrs: { id: "design-tokens" },
                    children: toCss(undefined, legacyAliases),
                    injectTo: "head-prepend",
                },
            ],
        };
    },
});
