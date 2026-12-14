// Etiqueta pequeña en forma de píldora: categorías, estados, "Verificado"…
//   <Badge label="Rastro" />
//   <Badge label="Hoy" variant="today" />
//   <Badge label="Confirmada" variant="success" icon="checkmark-circle" />
import { StyleSheet, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, palette, radii, spacing } from "@desvan/shared/theme";
import { Text } from "./Text";

// Fondo: el color con un 12 % de opacidad (sufijo hexadecimal 1F).
// today/active/hot/finished son los avisos de las tarjetas de la web
// (.event-card-date-badge--*).
const variants = {
    neutral: { background: colors.iconBackground, text: colors.text },
    chip: { background: colors.chip, text: colors.textSoft, iconColor: colors.primary, border: palette.sand400 },
    primary: { background: colors.primary, text: colors.textOnPrimary },
    outline: { background: colors.chip, text: colors.primary, border: palette.sand350 },
    success: { background: colors.success + "1F", text: colors.success },
    warning: { background: colors.warning + "1F", text: colors.warning },
    danger: { background: colors.danger + "1F", text: colors.danger },
    today: { background: "#fce8e8", text: "#b03030" },
    active: { background: "#d8f0e2", text: "#1a7a3a" },
    hot: { background: "#fff0e0", text: "#c05a00", iconColor: "#e07020" },
    finished: { background: "#ede8e4", text: palette.brown600 },
};

export function Badge({ label, variant = "neutral", icon, numberOfLines, style }) {
    const v = variants[variant] ?? variants.neutral;
    return (
        <View
            style={[
                styles.badge,
                { backgroundColor: v.background },
                v.border && { borderWidth: 1, borderColor: v.border },
                style,
            ]}
        >
            {icon && <Ionicons name={icon} size={13} color={v.iconColor ?? v.text} />}
            <Text font="sansSemibold" color={v.text} style={styles.label} numberOfLines={numberOfLines}>
                {label}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    badge: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: 5,
        paddingHorizontal: spacing.sm,
        paddingVertical: 5,
        borderRadius: radii.pill,
        flexShrink: 1,
    },
    label: { fontSize: 12, lineHeight: 16, flexShrink: 1 },
});
