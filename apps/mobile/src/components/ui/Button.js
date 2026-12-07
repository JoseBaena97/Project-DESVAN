// Botón de la app.
//   <Button title="Reservar" onPress={…} />
//   <Button title="Cerrar sesión" variant="secondary" icon="log-out-outline" />
//   <Button title="Guardar" loading={saving} />
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, radii, spacing } from "@desvan/shared/theme";
import { Text } from "./Text";

const variants = {
    primary: { background: colors.primary, pressed: colors.primaryPressed, text: colors.textOnPrimary, border: colors.primary },
    secondary: { background: colors.surface, pressed: colors.activeBackground, text: colors.primary, border: colors.primary },
    ghost: { background: "transparent", pressed: colors.iconBackground, text: colors.primary, border: "transparent" },
    danger: { background: colors.danger, pressed: colors.primaryPressed, text: colors.textOnPrimary, border: colors.danger },
};

export function Button({
    title,
    onPress,
    variant = "primary",
    icon,
    loading = false,
    disabled = false,
    fullWidth = true,
    style,
}) {
    const v = variants[variant] ?? variants.primary;
    const inactive = disabled || loading;

    return (
        <Pressable
            onPress={onPress}
            disabled={inactive}
            accessibilityRole="button"
            accessibilityState={{ disabled: inactive, busy: loading }}
            style={({ pressed }) => [
                styles.base,
                { backgroundColor: pressed ? v.pressed : v.background, borderColor: v.border },
                fullWidth && styles.fullWidth,
                inactive && styles.inactive,
                style,
            ]}
        >
            {loading ? (
                <ActivityIndicator color={v.text} />
            ) : (
                <View style={styles.content}>
                    {icon && <Ionicons name={icon} size={18} color={v.text} />}
                    <Text variant="bodyStrong" color={v.text}>
                        {title}
                    </Text>
                </View>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    base: {
        minHeight: 48,
        paddingHorizontal: spacing.lg,
        borderRadius: radii.md,
        borderWidth: 1.5,
        alignItems: "center",
        justifyContent: "center",
    },
    fullWidth: { alignSelf: "stretch" },
    inactive: { opacity: 0.55 },
    content: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
});
