// Indicador de carga, opcionalmente a pantalla completa y con mensaje.
//   <Loader />
//   <Loader fullScreen message={slow ? SLOW_MESSAGE : "Cargando…"} />
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { colors, spacing } from "@desvan/shared/theme";
import { Text } from "./Text";

export function Loader({ message, fullScreen = false, style }) {
    return (
        <View
            style={[styles.container, fullScreen && styles.fullScreen, style]}
            accessibilityRole="progressbar"
            accessibilityLabel={message || "Cargando"}
        >
            <ActivityIndicator size="large" color={colors.primary} />
            {message && (
                <Text variant="caption" align="center">
                    {message}
                </Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { alignItems: "center", justifyContent: "center", gap: spacing.sm, padding: spacing.lg },
    fullScreen: { flex: 1, backgroundColor: colors.background },
});
