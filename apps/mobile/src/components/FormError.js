// Aviso general de un formulario, como .auth-alert de la web.
//   <FormError message={error} />                    ← error (credenciales, red…)
//   <FormError message={ok} tone="success" />        ← confirmación
import { StyleSheet, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, spacing } from "@desvan/shared/theme";
import { Text } from "./ui";

const tones = {
    error: { icon: "alert-circle", background: "#fdf2f0", border: "#f6d1cc", text: colors.primary },
    success: { icon: "checkmark-circle", background: "#f0fdf4", border: "#ccf6dd", text: "#166534" },
};

export function FormError({ message, tone = "error", font = "authSans" }) {
    if (!message) return null;
    const t = tones[tone] ?? tones.error;
    return (
        <View
            style={[styles.box, { backgroundColor: t.background, borderColor: t.border }]}
            accessibilityRole="alert"
        >
            <Ionicons name={t.icon} size={20} color={t.text} />
            <Text font={font} color={t.text} style={styles.text}>
                {message}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    box: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm,
        paddingVertical: 13,
        paddingHorizontal: spacing.md,
        borderRadius: 10,
        borderWidth: 1,
    },
    text: { flex: 1, fontSize: 14, lineHeight: 20 },
});
