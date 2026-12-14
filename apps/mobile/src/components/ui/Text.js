// Texto con las fuentes y tamaños de marca.
//   <Text variant="title">Mis reservas</Text>
//   <Text variant="caption" color={colors.danger}>…</Text>
//   <Text font="authSansBold">…</Text>   ← otra familia (ver lib/fonts.js)
import { Text as RNText, StyleSheet } from "react-native";
import { colors, fontSizes } from "@desvan/shared/theme";
import { fontFamily } from "../../lib/fonts";

const variants = {
    display: { font: "serif", fontSize: fontSizes.display, lineHeight: 46 },
    title: { font: "serif", fontSize: 32, lineHeight: 38 },
    heading: { font: "serif", fontSize: fontSizes.xl, lineHeight: 28 },
    subtitle: { font: "sansBold", fontSize: fontSizes.md, lineHeight: 22 },
    body: { font: "sans", fontSize: 15, lineHeight: 24, color: colors.textSoft },
    bodyStrong: { font: "sansSemibold", fontSize: fontSizes.md, lineHeight: 22 },
    label: { font: "sansSemibold", fontSize: fontSizes.sm, lineHeight: 18 },
    caption: { font: "sans", fontSize: fontSizes.sm, lineHeight: 21, color: colors.textMuted },
    small: { font: "sans", fontSize: fontSizes.xs, lineHeight: 17, color: colors.textMuted },
    // "EXPLORA • CONECTA": mayúsculas pequeñas y espaciadas
    eyebrow: { font: "sansBold", fontSize: 11, lineHeight: 16, letterSpacing: 1.6, textTransform: "uppercase" },
};

export function Text({ variant = "body", font, color, align, style, ...props }) {
    const { font: variantFont, ...base } = variants[variant] ?? variants.body;
    return (
        <RNText
            style={[
                styles.base,
                base,
                { fontFamily: fontFamily(font ?? variantFont) },
                color && { color },
                align && { textAlign: align },
                style,
            ]}
            {...props}
        />
    );
}

const styles = StyleSheet.create({
    base: { color: colors.text },
});
