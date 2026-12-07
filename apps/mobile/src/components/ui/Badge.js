// Etiqueta pequeña: categorías, estados de reserva, "Verificado"…
//   <Badge label="Rastro" />
//   <Badge label="Confirmada" variant="success" icon="checkmark-circle" />
import { StyleSheet, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, radii, spacing } from "@desvan/shared/theme";
import { Text } from "./Text";

// Fondo: el color con un 12 % de opacidad (sufijo hexadecimal 1F)
const variants = {
    neutral: { background: colors.iconBackground, text: colors.text },
    primary: { background: colors.primary, text: colors.textOnPrimary },
    success: { background: colors.success + "1F", text: colors.success },
    warning: { background: colors.warning + "1F", text: colors.warning },
    danger: { background: colors.danger + "1F", text: colors.danger },
};

export function Badge({ label, variant = "neutral", icon, style }) {
    const v = variants[variant] ?? variants.neutral;
    return (
        <View style={[styles.badge, { backgroundColor: v.background }, style]}>
            {icon && <Ionicons name={icon} size={14} color={v.text} />}
            <Text variant="label" color={v.text}>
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
        gap: spacing.xxs,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xxs,
        borderRadius: radii.pill,
    },
});
