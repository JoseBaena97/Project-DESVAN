// Modal "Eliminar cuenta" del perfil, con el texto de la página de la web
// (/eliminar-cuenta): el plazo de 30 días para recuperarla, qué se borra, la
// contraseña como confirmación y la casilla "Entiendo que…". "Eliminar mi cuenta" no se activa hasta tener las
// dos. Mismo marco que ConfirmModal y ReviewModal.
//   <DeleteAccountModal visible={open} deleting={busy} error={msg}
//                       onConfirm={(password) => …} onForgot={() => …}
//                       onClose={() => setOpen(false)} />
// La contraseña y la casilla se borran cada vez que se abre.
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    TextInput,
    View,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, palette, spacing } from "@desvan/shared/theme";
import { fontFamily } from "../lib/fonts";
import { Text } from "./ui";

// Mismo plazo que GRACE_DAYS en la API (src/api/custom_routes/account.py)
const GRACE_DAYS = 30;

const DELETED = [
    "Tu perfil: email, nombre, teléfono, dirección y foto.",
    "Los eventos que has publicado.",
    "Tus reservas, favoritos, valoraciones (escritas y recibidas) y notificaciones.",
];

export function DeleteAccountModal({
    visible,
    deleting = false,
    error,
    onConfirm,
    onForgot,
    onClose,
}) {
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [understood, setUnderstood] = useState(false);

    useEffect(() => {
        if (visible) {
            setPassword("");
            setShowPassword(false);
            setUnderstood(false);
        }
    }, [visible]);

    const close = () => {
        if (!deleting) onClose?.();
    };
    const ready = understood && password.length > 0 && !deleting;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            statusBarTranslucent
            onRequestClose={close}
        >
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
            >
                <Pressable style={styles.backdrop} onPress={close} accessibilityLabel="Cerrar">
                    {/* Pressable interior: los toques en la tarjeta no cierran el modal */}
                    <Pressable style={styles.card} onPress={() => {}} accessible={false}>
                        <ScrollView
                            keyboardShouldPersistTaps="handled"
                            contentContainerStyle={styles.content}
                            bounces={false}
                        >
                            <View style={styles.header}>
                                <View style={styles.titleRow}>
                                    <View style={styles.icon}>
                                        <Ionicons
                                            name="trash-outline"
                                            size={20}
                                            color={colors.danger}
                                        />
                                    </View>
                                    <Text
                                        font="sansBold"
                                        style={styles.title}
                                        accessibilityRole="header"
                                    >
                                        Eliminar cuenta
                                    </Text>
                                </View>
                                <Pressable
                                    onPress={close}
                                    hitSlop={10}
                                    accessibilityRole="button"
                                    accessibilityLabel="Cerrar"
                                    style={({ pressed }) => [
                                        styles.closeBtn,
                                        pressed && styles.pressed,
                                    ]}
                                >
                                    <Ionicons name="close" size={20} color={colors.textMuted} />
                                </Pressable>
                            </View>

                            <Text style={[styles.message, styles.paragraph]}>
                                Tu cuenta se desactiva ahora y{" "}
                                <Text font="sansBold" style={styles.strong}>
                                    se borra para siempre en {GRACE_DAYS} días
                                </Text>
                                . Si cambias de opinión, inicia sesión antes y la recuperas.
                            </Text>
                            <Text style={styles.message}>
                                Tus próximos eventos se cancelan ya y avisamos a quien tenga
                                reserva. Pasado el plazo se borrarán:
                            </Text>
                            <View style={styles.list}>
                                {DELETED.map((item) => (
                                    <View key={item} style={styles.listItem}>
                                        <Ionicons
                                            name="close-circle"
                                            size={16}
                                            color={colors.danger}
                                            style={styles.listIcon}
                                        />
                                        <Text style={styles.listText}>{item}</Text>
                                    </View>
                                ))}
                            </View>

                            <Text font="sansBold" style={styles.label}>
                                Confirma con tu contraseña
                            </Text>
                            <View style={styles.inputRow}>
                                <TextInput
                                    value={password}
                                    onChangeText={setPassword}
                                    placeholder="Tu contraseña"
                                    placeholderTextColor={colors.placeholder}
                                    secureTextEntry={!showPassword}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    autoComplete="current-password"
                                    textContentType="password"
                                    editable={!deleting}
                                    accessibilityLabel="Contraseña"
                                    style={[styles.input, { fontFamily: fontFamily("sans") }]}
                                />
                                <Pressable
                                    onPress={() => setShowPassword((v) => !v)}
                                    hitSlop={8}
                                    accessibilityRole="button"
                                    accessibilityLabel={
                                        showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                                    }
                                    style={styles.eye}
                                >
                                    <Ionicons
                                        name={showPassword ? "eye-off-outline" : "eye-outline"}
                                        size={20}
                                        color={colors.iconMuted}
                                    />
                                </Pressable>
                            </View>
                            {onForgot ? (
                                <Pressable
                                    onPress={onForgot}
                                    disabled={deleting}
                                    accessibilityRole="link"
                                    hitSlop={6}
                                    style={styles.forgot}
                                >
                                    <Text variant="small" color={colors.textMuted}>
                                        ¿No recuerdas la contraseña?{" "}
                                        <Text font="sansBold" color={colors.primary}>
                                            Recupérala
                                        </Text>
                                    </Text>
                                </Pressable>
                            ) : null}

                            <Pressable
                                onPress={() => setUnderstood((v) => !v)}
                                disabled={deleting}
                                accessibilityRole="checkbox"
                                accessibilityState={{ checked: understood }}
                                style={styles.check}
                            >
                                <View style={[styles.box, understood && styles.boxChecked]}>
                                    {understood && (
                                        <Ionicons name="checkmark" size={15} color="#fff" />
                                    )}
                                </View>
                                <Text style={styles.checkText}>
                                    Entiendo que, si no la recupero en {GRACE_DAYS} días, mi cuenta
                                    y mis datos se borrarán para siempre.
                                </Text>
                            </Pressable>

                            {error ? (
                                <Text variant="small" color={colors.danger} style={styles.error}>
                                    {error}
                                </Text>
                            ) : null}

                            <View style={styles.actions}>
                                <Pressable
                                    onPress={close}
                                    disabled={deleting}
                                    accessibilityRole="button"
                                    style={({ pressed }) => [
                                        styles.btn,
                                        styles.cancel,
                                        pressed && styles.pressed,
                                    ]}
                                >
                                    <Text
                                        font="sansBold"
                                        color={colors.textMuted}
                                        style={styles.btnText}
                                    >
                                        Cancelar
                                    </Text>
                                </Pressable>
                                <Pressable
                                    onPress={() => ready && onConfirm?.(password)}
                                    disabled={!ready}
                                    accessibilityRole="button"
                                    accessibilityState={{ disabled: !ready, busy: deleting }}
                                    style={({ pressed }) => [
                                        styles.btn,
                                        styles.danger,
                                        pressed && styles.dangerPressed,
                                        !ready && !deleting && styles.disabled,
                                    ]}
                                >
                                    {deleting ? (
                                        <ActivityIndicator color="#fff" size="small" />
                                    ) : (
                                        <Text font="sansBold" color="#fff" style={styles.btnText}>
                                            Eliminar mi cuenta
                                        </Text>
                                    )}
                                </Pressable>
                            </View>
                        </ScrollView>
                    </Pressable>
                </Pressable>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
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
        maxHeight: "100%",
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
    content: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 22 },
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
        backgroundColor: "#f8e1e1",
    },
    title: { flexShrink: 1, fontSize: 20, lineHeight: 26, color: colors.text },
    closeBtn: { padding: 6, borderRadius: 999 },
    pressed: { opacity: 0.75 },

    message: { fontSize: 15, lineHeight: 23, color: colors.textMuted },
    paragraph: { marginBottom: spacing.sm },
    strong: { color: colors.text },
    list: { gap: 8, marginTop: spacing.sm, marginBottom: spacing.lg },
    listItem: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
    listIcon: { marginTop: 2 },
    listText: { flex: 1, fontSize: 14, lineHeight: 20, color: palette.brown700 },

    label: { fontSize: 13.5, color: colors.text, marginBottom: 6 },
    inputRow: { justifyContent: "center" },
    input: {
        minHeight: 48,
        paddingLeft: 16,
        paddingRight: 48,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: "#eee",
        backgroundColor: "#fcfbf8",
        fontSize: 15,
        color: palette.brown700,
    },
    eye: { position: "absolute", right: 14 },
    forgot: { alignSelf: "flex-start", marginTop: 8 },

    check: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 10,
        marginTop: spacing.lg,
    },
    box: {
        width: 22,
        height: 22,
        borderRadius: 6,
        borderWidth: 1.5,
        borderColor: palette.brown400,
        alignItems: "center",
        justifyContent: "center",
        marginTop: 1,
    },
    boxChecked: { backgroundColor: colors.danger, borderColor: colors.danger },
    checkText: { flex: 1, fontSize: 14, lineHeight: 20, color: colors.text },
    error: { marginTop: spacing.md },

    actions: {
        flexDirection: "row",
        justifyContent: "flex-end",
        flexWrap: "wrap",
        gap: spacing.sm,
        marginTop: spacing.lg,
    },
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
    danger: { backgroundColor: colors.danger, borderColor: colors.danger },
    dangerPressed: { opacity: 0.85 },
    disabled: { opacity: 0.45 },
});
