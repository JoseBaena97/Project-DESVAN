// Modal "Evaluar vendedor", como el de la web (Details.jsx): vendedor,
// cinco estrellas, comentario opcional y "Cancelar" / "Enviar valoración".
// Mismo marco que ConfirmModal (fondo marrón, tarjeta blanca redondeada).
//   <ReviewModal visible={open} seller={event.seller} sending={sending}
//                error={error} onSubmit={({ rating, comment }) => …}
//                onClose={() => setOpen(false)} />
// La nota y el comentario se borran cada vez que se abre.
// Para editar una valoración (Mis valoraciones) se le pasan la nota y el
// comentario de partida, otro título y otro texto en el botón:
//   <ReviewModal title="Editar valoración" submitLabel="Guardar"
//                initialRating={4} initialComment="…" seller={review.reviewed} … />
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
import { Avatar, Text } from "./ui";

const STAR_LABELS = ["Muy mala", "Mala", "Normal", "Buena", "Excelente"];

export function ReviewModal({
    visible,
    seller,
    sending = false,
    error,
    onSubmit,
    onClose,
    title = "Evaluar vendedor",
    submitLabel = "Enviar valoración",
    initialRating = 0,
    initialComment = "",
}) {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");
    const [missingRating, setMissingRating] = useState(false);

    useEffect(() => {
        if (visible) {
            setRating(Math.round(Number(initialRating) || 0));
            setComment(initialComment ?? "");
            setMissingRating(false);
        }
        // solo al abrirse: los valores de partida no cambian con el modal abierto
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [visible]);

    const close = () => {
        if (!sending) onClose?.();
    };

    const submit = () => {
        if (sending) return;
        if (!rating) {
            setMissingRating(true);
            return;
        }
        onSubmit?.({ rating, comment: comment.trim() });
    };

    const pick = (star) => {
        setRating(star);
        setMissingRating(false);
    };

    const feedback = missingRating ? "Selecciona una valoración antes de enviar." : error;
    const name = seller?.full_name || seller?.username || "Vendedor";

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
                                <Text
                                    variant="heading"
                                    style={styles.title}
                                    accessibilityRole="header"
                                >
                                    {title}
                                </Text>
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

                            <View style={styles.seller}>
                                <Avatar
                                    uri={seller?.profile_picture_url}
                                    name={seller?.username}
                                    size={52}
                                />
                                <View style={styles.flex}>
                                    <Text
                                        font="sansBold"
                                        style={styles.sellerName}
                                        numberOfLines={1}
                                    >
                                        {name}
                                    </Text>
                                    <Text
                                        variant="small"
                                        color={palette.brown400}
                                        numberOfLines={1}
                                    >
                                        @{seller?.username || "vendedor"}
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.stars} accessibilityRole="radiogroup">
                                {[1, 2, 3, 4, 5].map((star) => {
                                    const active = star <= rating;
                                    return (
                                        <Pressable
                                            key={star}
                                            onPress={() => pick(star)}
                                            disabled={sending}
                                            accessibilityRole="radio"
                                            accessibilityState={{ checked: star === rating }}
                                            accessibilityLabel={`${star} ${star === 1 ? "estrella" : "estrellas"}: ${STAR_LABELS[star - 1]}`}
                                            style={({ pressed }) => [
                                                styles.star,
                                                (active || pressed) && styles.starActive,
                                            ]}
                                        >
                                            <Ionicons
                                                name={active ? "star" : "star-outline"}
                                                size={20}
                                                color={active ? STAR_ACTIVE : palette.brown400}
                                            />
                                        </Pressable>
                                    );
                                })}
                            </View>
                            <Text variant="small" color={palette.brown400} style={styles.starLabel}>
                                {rating
                                    ? STAR_LABELS[rating - 1]
                                    : "Toca las estrellas para puntuar"}
                            </Text>

                            <TextInput
                                value={comment}
                                onChangeText={setComment}
                                placeholder="Escribe tu comentario aquí..."
                                placeholderTextColor={colors.placeholder}
                                multiline
                                maxLength={1000}
                                editable={!sending}
                                textAlignVertical="top"
                                accessibilityLabel="Comentario"
                                style={[styles.comment, { fontFamily: fontFamily("sans") }]}
                            />

                            {feedback ? (
                                <Text variant="small" color={colors.danger} style={styles.feedback}>
                                    {feedback}
                                </Text>
                            ) : null}

                            <View style={styles.actions}>
                                <Pressable
                                    onPress={close}
                                    disabled={sending}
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
                                    onPress={submit}
                                    disabled={sending}
                                    accessibilityRole="button"
                                    accessibilityState={{ busy: sending }}
                                    style={({ pressed }) => [
                                        styles.btn,
                                        styles.confirm,
                                        pressed && styles.confirmPressed,
                                    ]}
                                >
                                    {sending ? (
                                        <ActivityIndicator
                                            color={colors.textOnPrimary}
                                            size="small"
                                        />
                                    ) : (
                                        <Text
                                            font="sansBold"
                                            color={colors.textOnPrimary}
                                            style={styles.btnText}
                                        >
                                            {submitLabel}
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

// Estrella elegida, como .review-star.active de la web
const STAR_ACTIVE = "#b35f14";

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
    },
    title: { flexShrink: 1, fontSize: 24, lineHeight: 30 },
    closeBtn: { padding: 6, borderRadius: 999 },
    pressed: { opacity: 0.75 },

    seller: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm,
        marginTop: spacing.md,
        padding: spacing.sm,
        borderRadius: 16,
        backgroundColor: "#fbf4ec",
    },
    sellerName: { fontSize: 15.5, color: colors.text },

    stars: { flexDirection: "row", gap: 9, marginTop: 22 },
    star: {
        width: 44,
        height: 44,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: "#eee",
        backgroundColor: "#faf5f0",
        alignItems: "center",
        justifyContent: "center",
    },
    starActive: { backgroundColor: "#fbe3c9", borderColor: "#f4b96f" },
    starLabel: { marginTop: spacing.xs, marginBottom: spacing.md },

    comment: {
        minHeight: 120,
        maxHeight: 200,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: "#eee",
        backgroundColor: "#fcfbf8",
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 15,
        lineHeight: 21,
        color: palette.brown700,
    },
    feedback: { marginTop: spacing.sm },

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
    confirm: { backgroundColor: colors.primary, borderColor: colors.primary },
    confirmPressed: { backgroundColor: colors.primaryHover, borderColor: colors.primaryHover },
});
