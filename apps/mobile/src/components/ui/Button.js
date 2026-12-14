// Botón de la app, con las formas de los botones de la web.
//   <Button title="Reservar" onPress={…} />
//   <Button title="Ver rastro" variant="secondary" shape="pill" />
//   <Button title="EXPLORA EVENTOS" shape="square" iconRight="arrow-forward" />
//   <Button title="Guardar" loading={saving} />
// Variantes: primary (rojo), secondary (borde rojo), dark (marrón),
// ghost (solo texto) y danger.
// Formas: rounded (12, la de los formularios), pill y square (5, la portada).
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, radii, spacing } from "@desvan/shared/theme";
import { Text } from "./Text";

const variants = {
    primary: { background: colors.primary, pressed: colors.primaryHover, text: colors.textOnPrimary, border: colors.primary },
    secondary: { background: "transparent", pressed: colors.iconBackground, text: colors.primary, border: colors.primary },
    dark: { background: colors.text, pressed: colors.primaryPressed, text: colors.textOnPrimary, border: colors.text },
    ghost: { background: "transparent", pressed: colors.iconBackground, text: colors.primary, border: "transparent" },
    danger: { background: "transparent", pressed: colors.danger + "14", text: colors.danger, border: colors.danger + "66" },
};

const shapes = {
    rounded: radii.lg,
    pill: radii.pill,
    square: 5,
};

export function Button({
    title,
    onPress,
    variant = "primary",
    shape = "rounded",
    size = "md",
    icon,
    iconRight,
    font = "sansSemibold",
    uppercase = false,
    loading = false,
    disabled = false,
    fullWidth = true,
    style,
}) {
    const v = variants[variant] ?? variants.primary;
    const inactive = disabled || loading;
    const small = size === "sm";

    return (
        <Pressable
            onPress={onPress}
            disabled={inactive}
            accessibilityRole="button"
            accessibilityState={{ disabled: inactive, busy: loading }}
            style={({ pressed }) => [
                styles.base,
                small && styles.small,
                {
                    backgroundColor: pressed ? v.pressed : v.background,
                    borderColor: v.border,
                    borderRadius: shapes[shape] ?? shapes.rounded,
                },
                variant === "primary" && styles.primaryShadow,
                fullWidth && styles.fullWidth,
                inactive && styles.inactive,
                style,
            ]}
        >
            {loading ? (
                <ActivityIndicator color={v.text} />
            ) : (
                <View style={styles.content}>
                    {icon && <Ionicons name={icon} size={small ? 16 : 18} color={v.text} />}
                    <Text
                        font={font}
                        color={v.text}
                        style={[styles.label, small && styles.labelSmall, uppercase && styles.uppercase]}
                    >
                        {title}
                    </Text>
                    {iconRight && <Ionicons name={iconRight} size={small ? 16 : 18} color={v.text} />}
                </View>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    base: {
        minHeight: 50,
        paddingHorizontal: spacing.lg,
        borderWidth: 1.5,
        alignItems: "center",
        justifyContent: "center",
    },
    small: { minHeight: 40, paddingHorizontal: spacing.md },
    primaryShadow: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 3,
    },
    fullWidth: { alignSelf: "stretch" },
    inactive: { opacity: 0.55 },
    content: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
    label: { fontSize: 15, lineHeight: 20 },
    labelSmall: { fontSize: 14 },
    uppercase: { textTransform: "uppercase", letterSpacing: 0.8 },
});
