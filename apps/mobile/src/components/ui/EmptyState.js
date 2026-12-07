// Pantalla o bloque vacío con icono, texto y una acción opcional.
//   <EmptyState icon="heart-outline" title="Sin favoritos"
//               message="Guarda eventos para verlos aquí."
//               action={{ label: "Explorar", onPress: … }} />
import { StyleSheet, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, spacing } from "@desvan/shared/theme";
import { Button } from "./Button";
import { Text } from "./Text";

export function EmptyState({ icon = "file-tray-outline", title, message, action, secondaryAction, style }) {
    return (
        <View style={[styles.container, style]}>
            <View style={styles.iconCircle}>
                <Ionicons name={icon} size={32} color={colors.primary} />
            </View>
            {title && (
                <Text variant="heading" align="center">
                    {title}
                </Text>
            )}
            {message && (
                <Text variant="caption" align="center">
                    {message}
                </Text>
            )}
            {(action || secondaryAction) && (
                <View style={styles.actions}>
                    {action && <Button title={action.label} icon={action.icon} onPress={action.onPress} />}
                    {secondaryAction && (
                        <Button
                            title={secondaryAction.label}
                            icon={secondaryAction.icon}
                            onPress={secondaryAction.onPress}
                            variant="secondary"
                        />
                    )}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.sm,
        padding: spacing.lg,
    },
    iconCircle: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: colors.iconBackground,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: spacing.xs,
    },
    actions: { alignSelf: "stretch", gap: spacing.sm, marginTop: spacing.sm },
});
