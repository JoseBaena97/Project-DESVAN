// Aviso para las pantallas que necesitan sesión (Favoritos, Reservas,
// Perfil, detalle de evento). Con mascot se muestra la mascota de la página
// en lugar del icono.
import { Image, ScrollView, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, spacing } from "@desvan/shared/theme";
import { Button, Text } from "./ui";

export function LoginPrompt({ icon = "lock-closed-outline", mascot, title, message }) {
    return (
        <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
            {mascot ? (
                <Image source={mascot} style={styles.mascot} resizeMode="contain" accessible={false} />
            ) : (
                <View style={styles.icon}>
                    <Ionicons name={icon} size={26} color={colors.primary} />
                </View>
            )}

            <Text variant="title" align="center" accessibilityRole="header">
                {title}
            </Text>
            <View style={styles.line} />
            {message && (
                <Text variant="caption" align="center" style={styles.message}>
                    {message}
                </Text>
            )}

            <View style={styles.actions}>
                <Button title="Iniciar sesión" icon="log-in-outline" onPress={() => router.push("/login")} />
                <Button
                    title="Crear cuenta"
                    variant="secondary"
                    icon="person-add-outline"
                    onPress={() => router.push("/registro")}
                />
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    content: { flexGrow: 1, justifyContent: "center", alignItems: "center", padding: spacing.lg, gap: spacing.sm },
    mascot: { width: 150, height: 150, marginBottom: spacing.sm },
    icon: {
        width: 56,
        height: 56,
        borderRadius: 12,
        backgroundColor: colors.cardBorder,
        borderWidth: 1,
        borderStyle: "dashed",
        borderColor: colors.primary,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: spacing.sm,
    },
    line: { width: 45, height: 3, borderRadius: 2, backgroundColor: colors.primary },
    message: { fontSize: 15, lineHeight: 23, marginTop: spacing.xs },
    actions: { alignSelf: "stretch", gap: spacing.sm, marginTop: spacing.lg },
});
