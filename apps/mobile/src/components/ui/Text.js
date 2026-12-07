// Texto con las fuentes y tamaños de marca.
//   <Text variant="title">Mis reservas</Text>
//   <Text variant="caption" color={colors.danger}>…</Text>
import { Text as RNText, StyleSheet } from "react-native";
import { colors, fontSizes } from "@desvan/shared/theme";
import { fontFamily } from "../../lib/fonts";

const variants = {
    display: { font: "serif", fontSize: fontSizes.display, lineHeight: 46 },
    title: { font: "serif", fontSize: fontSizes.xxl, lineHeight: 34 },
    heading: { font: "serif", fontSize: fontSizes.xl, lineHeight: 28 },
    subtitle: { font: "sansSemibold", fontSize: fontSizes.lg, lineHeight: 24 },
    body: { font: "sans", fontSize: fontSizes.md, lineHeight: 22 },
    bodyStrong: { font: "sansSemibold", fontSize: fontSizes.md, lineHeight: 22 },
    label: { font: "sansSemibold", fontSize: fontSizes.sm, lineHeight: 18 },
    caption: { font: "sans", fontSize: fontSizes.sm, lineHeight: 20, color: colors.textMuted },
    small: { font: "sans", fontSize: fontSizes.xs, lineHeight: 16, color: colors.textMuted },
};

export function Text({ variant = "body", color, align, style, ...props }) {
    const { font, ...base } = variants[variant] ?? variants.body;
    return (
        <RNText
            style={[
                styles.base,
                base,
                { fontFamily: fontFamily(font) },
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
