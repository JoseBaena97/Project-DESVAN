// Modal de confirmación con el diseño de la web (.delete-event-modal de Mis
// eventos): fondo marrón translúcido, tarjeta blanca redondeada con título y
// cierre, texto y botones en píldora (Cancelar en crema, la acción en rojo).
//   <ConfirmModal
//       visible={open}
//       title="Anular reserva"
//       message="¿Quieres anular tu plaza?"
//       confirmLabel="Anular reserva"
//       onConfirm={…}
//       onClose={() => setOpen(false)}
//   />
// Sin cancelLabel queda un solo botón (avisos: "¡Plaza reservada!", errores).
// icon añade un icono redondo junto al título.
import { ActivityIndicator, Modal, Pressable, StyleSheet, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, spacing } from "@desvan/shared/theme";
import { Text } from "./ui";

export function ConfirmModal({
    visible,
    title,
    message,
    icon,
    confirmLabel = "Aceptar",
    cancelLabel,
    onConfirm,
    onClose,
    loading = false,
}) {
    const close = () => {
        if (!loading) onClose?.();
    };

    return (
        <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={close}>
            <Pressable style={styles.backdrop} onPress={close} accessibilityLabel="Cerrar">
                {/* Pressable interior: los toques en la tarjeta no cierran el modal */}
                <Pressable style={styles.card} onPress={() => {}} accessible={false}>
                    <View style={styles.header}>
                        <View style={styles.titleRow}>
                            {icon && (
                                <View style={styles.icon}>
                                    <Ionicons name={icon} size={20} color={colors.primary} />
                                </View>
                            )}
                            <Text font="sansBold" style={styles.title} accessibilityRole="header">
                                {title}
                            </Text>
                        </View>
                        <Pressable
                            onPress={close}
                            hitSlop={10}
                            accessibilityRole="button"
                            accessibilityLabel="Cerrar"
                            style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
                        >
                            <Ionicons name="close" size={20} color={colors.textMuted} />
                        </Pressable>
                    </View>

                    {message ? <Text style={styles.message}>{message}</Text> : null}

                    <View style={styles.actions}>
                        {cancelLabel && (
                            <Pressable
                                onPress={close}
                                disabled={loading}
                                accessibilityRole="button"
                                style={({ pressed }) => [styles.btn, styles.cancel, pressed && styles.pressed]}
                            >
                                <Text font="sansBold" color={colors.textMuted} style={styles.btnText}>
                                    {cancelLabel}
                                </Text>
                            </Pressable>
                        )}
                        <Pressable
                            onPress={onConfirm ?? close}
                            disabled={loading}
                            accessibilityRole="button"
                            accessibilityState={{ busy: loading }}
                            style={({ pressed }) => [styles.btn, styles.confirm, pressed && styles.confirmPressed]}
                        >
                            {loading ? (
                                <ActivityIndicator color={colors.textOnPrimary} size="small" />
                            ) : (
                                <Text font="sansBold" color={colors.textOnPrimary} style={styles.btnText}>
                                    {confirmLabel}
                                </Text>
                            )}
                        </Pressable>
                    </View>
                </Pressable>
            </Pressable>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: spacing.lg,
        backgroundColor: "rgba(61, 39, 29, 0.72)",
    },
    card: {
        width: "100%",
        maxWidth: 440,
        paddingHorizontal: 28,
        paddingTop: 28,
        paddingBottom: 24,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: "rgba(229, 205, 186, 0.7)",
        backgroundColor: colors.surface,
        shadowColor: "#3d271d",
        shadowOffset: { width: 0, height: 24 },
        shadowOpacity: 0.18,
        shadowRadius: 60,
        elevation: 12,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: spacing.sm,
        marginBottom: spacing.md,
    },
    titleRow: { flex: 1, flexDirection: "row", alignItems: "center", gap: spacing.sm },
    icon: {
        width: 38,
        height: 38,
        borderRadius: 19,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.cardBorder,
    },
    title: { flexShrink: 1, fontSize: 20, lineHeight: 26, color: colors.text },
    closeBtn: { padding: 6, borderRadius: 999 },
    message: { fontSize: 15, lineHeight: 26, color: colors.textMuted, marginBottom: spacing.lg },
    actions: { flexDirection: "row", justifyContent: "flex-end", flexWrap: "wrap", gap: spacing.sm },
    btn: {
        minWidth: 110,
        minHeight: 46,
        paddingHorizontal: 18,
        paddingVertical: 12,
        borderRadius: 999,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    btnText: { fontSize: 14.5 },
    cancel: { backgroundColor: "#f7f1ec", borderColor: "#eaded1" },
    confirm: { backgroundColor: colors.primary, borderColor: colors.primary },
    confirmPressed: { backgroundColor: colors.primaryHover, borderColor: colors.primaryHover },
    pressed: { opacity: 0.75 },
});
