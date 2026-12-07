// Tarjeta blanca con borde y sombra suave. Con onPress se puede pulsar.
//   <Card>…</Card>
//   <Card onPress={() => router.push(`/evento/${id}`)}>…</Card>
import { Pressable, StyleSheet, View } from "react-native";
import { colors, radii, shadows, spacing } from "@desvan/shared/theme";

const { css: _css, ...cardShadow } = shadows.md;

export function Card({ children, onPress, padded = true, style }) {
    const base = [styles.card, padded && styles.padded, style];

    if (!onPress) return <View style={base}>{children}</View>;

    return (
        <Pressable
            onPress={onPress}
            accessibilityRole="button"
            style={({ pressed }) => [...base, pressed && styles.pressed]}
        >
            {children}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.surface,
        borderRadius: radii.lg,
        borderWidth: 1,
        borderColor: colors.border,
        ...cardShadow,
    },
    padded: { padding: spacing.md },
    pressed: { opacity: 0.85 },
});
