// Aviso de error general de un formulario (credenciales, red…).
import { StyleSheet, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, radii, spacing } from "@desvan/shared/theme";
import { Text } from "./ui";

export function FormError({ message }) {
    if (!message) return null;
    return (
        <View style={styles.box} accessibilityRole="alert">
            <Ionicons name="alert-circle-outline" size={20} color={colors.danger} />
            <Text variant="caption" color={colors.danger} style={styles.text}>
                {message}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    box: {
        flexDirection: "row",
        gap: spacing.xs,
        padding: spacing.sm,
        borderRadius: radii.md,
        backgroundColor: colors.danger + "14",
        borderWidth: 1,
        borderColor: colors.danger + "40",
    },
    text: { flex: 1 },
});
