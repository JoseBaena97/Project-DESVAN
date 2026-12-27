// Mis valoraciones (privada), como en la web (account/Reviews.jsx): pestañas
// Recibidas / Escritas. Cada valoración muestra quién la ha escrito (o sobre
// quién es), las estrellas, el comentario ("Ver más" abre el comentario
// completo), el evento y la fecha. Las escritas se pueden editar (mismo modal
// que "Evaluar vendedor") y eliminar.
// Se abre desde el perfil y se recarga al volver a la pantalla.
import { useCallback, useMemo, useRef, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, palette, spacing } from "@desvan/shared/theme";
import { reviewService } from "@desvan/shared/services";
import { images } from "../lib/images";
import { useStore } from "../lib/store";
import { AuthGate } from "../components/AuthGate";
import { ConfirmModal } from "../components/ConfirmModal";
import { ReviewModal } from "../components/ReviewModal";
import { Stars } from "../components/Stars";
import { Button, EmptyState, ErrorState, Loader, PageHeader, Text } from "../components/ui";

const TABS = [
    {
        key: "received",
        label: "Recibidas",
        title: "Valoraciones recibidas",
        subtitle: "Comentarios que otros usuarios han dejado sobre ti.",
        empty: "Aún no has recibido valoraciones.",
    },
    {
        key: "written",
        label: "Escritas",
        title: "Valoraciones escritas",
        subtitle: "Reseñas que tú has escrito sobre otros.",
        empty: "Aún no has escrito ninguna valoración.",
    },
];

// A partir de aquí el comentario se corta y aparece "Ver más"
const COMMENT_LINES = 3;
const LONG_COMMENT = 140;

const dateFormat = new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
});
const formatDate = (value) => {
    const date = value ? new Date(value) : null;
    return date && !Number.isNaN(date.getTime()) ? dateFormat.format(date) : "";
};

// Más recientes primero
const byDate = (a, b) => new Date(b.created_at ?? 0) - new Date(a.created_at ?? 0);

export default function MyReviews() {
    return (
        <AuthGate
            mascot={images.mascotReviews}
            title="Tus valoraciones"
            message="Inicia sesión para ver las valoraciones que has recibido y escrito."
        >
            <ReviewList />
        </AuthGate>
    );
}

function ReviewList() {
    const router = useRouter();
    const { store } = useStore();
    const userId = store.user?.id;

    const [reviews, setReviews] = useState(null); // { received, written }; null = cargando
    const [failed, setFailed] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [activeTab, setActiveTab] = useState("received");
    const [reading, setReading] = useState(null); // valoración con el comentario abierto
    const [editing, setEditing] = useState(null); // valoración que se edita
    const [saving, setSaving] = useState(false);
    const [editError, setEditError] = useState(null);
    const [saved, setSaved] = useState(false);
    const [deleting, setDeleting] = useState(null); // valoración a eliminar
    const [busy, setBusy] = useState(false);
    const [errorMessage, setErrorMessage] = useState(null);
    const requestId = useRef(0);

    const load = useCallback(async () => {
        if (!userId) return;
        const id = ++requestId.current;
        // Ojo: los services devuelven [] si la API falla, así que un fallo se ve
        // como lista vacía; el error solo sale si la petición lanza una excepción
        const [received, written] = await Promise.all([
            reviewService.getReceivedReviewsByUser(userId).catch(() => null),
            reviewService.getWrittenReviewsByUser(userId).catch(() => null),
        ]);
        if (id !== requestId.current) return; // llegó otra petición más nueva
        if (Array.isArray(received) && Array.isArray(written)) {
            setReviews({
                received: [...received].sort(byDate),
                written: [...written].sort(byDate),
            });
            setFailed(false);
        } else {
            setFailed(true);
        }
    }, [userId]);

    useFocusEffect(
        useCallback(() => {
            load();
        }, [load]),
    );

    const refresh = async () => {
        setRefreshing(true);
        await load();
        setRefreshing(false);
    };

    const retry = () => {
        setFailed(false);
        setReviews(null);
        load();
    };

    const openEdit = (review) => {
        setEditError(null);
        setEditing(review);
    };

    const saveEdit = async ({ rating, comment }) => {
        setSaving(true);
        setEditError(null);
        const resp = await reviewService
            .updateReview(editing.id, { rating, comment })
            .catch(() => null);
        setSaving(false);
        if (!resp) {
            setEditError("No se ha podido guardar la valoración. Inténtalo de nuevo.");
            return;
        }
        setReviews((prev) => ({
            ...prev,
            written: prev.written.map((r) => (r.id === editing.id ? { ...r, rating, comment } : r)),
        }));
        setEditing(null);
        setSaved(true);
    };

    const confirmDelete = async () => {
        setBusy(true);
        const resp = await reviewService.deleteReview(deleting.id).catch(() => null);
        setBusy(false);
        if (resp) {
            setReviews((prev) => ({
                ...prev,
                written: prev.written.filter((r) => r.id !== deleting.id),
            }));
        } else {
            setErrorMessage(
                "No se ha podido eliminar la valoración. Inténtalo de nuevo en un momento.",
            );
        }
        setDeleting(null);
    };

    const tab = TABS.find((t) => t.key === activeTab);
    const visible = useMemo(() => reviews?.[activeTab] ?? [], [reviews, activeTab]);

    let empty;
    if (reviews === null && failed) {
        empty = <ErrorState message="No hemos podido cargar tus valoraciones." onRetry={retry} />;
    } else if (reviews === null) {
        empty = <Loader message="Cargando tus valoraciones…" style={styles.loader} />;
    } else {
        empty = <EmptyState icon="star-outline" title={tab.empty} />;
    }

    return (
        <>
            <FlatList
                data={visible}
                keyExtractor={(item) => String(item.id)}
                contentContainerStyle={styles.content}
                ListHeaderComponent={
                    <View style={styles.header}>
                        <PageHeader
                            title="Mis valoraciones"
                            subtitle="Tus reviews recibidas y escritas en un solo lugar."
                            mascot={images.mascotReviews}
                        />
                        <View style={styles.tabs} accessibilityRole="tablist">
                            {TABS.map((t) => (
                                <TabButton
                                    key={t.key}
                                    label={t.label}
                                    count={reviews ? reviews[t.key].length : null}
                                    active={t.key === activeTab}
                                    onPress={() => setActiveTab(t.key)}
                                />
                            ))}
                        </View>
                        {reviews && (
                            <View style={styles.section}>
                                <Text font="sansBold" style={styles.sectionTitle}>
                                    {tab.title}
                                </Text>
                                <Text color={colors.textMuted} style={styles.sectionSubtitle}>
                                    {tab.subtitle}
                                </Text>
                            </View>
                        )}
                    </View>
                }
                renderItem={({ item }) => (
                    <ReviewCard
                        review={item}
                        type={activeTab}
                        onRead={() => setReading(item)}
                        onEdit={() => openEdit(item)}
                        onDelete={() => setDeleting(item)}
                        onOpenUser={(id) => router.push(`/vendedor/${id}`)}
                        onOpenEvent={(id) => router.push(`/evento/${id}`)}
                    />
                )}
                ItemSeparatorComponent={Separator}
                ListEmptyComponent={empty}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={refresh}
                        colors={[colors.primary]}
                        tintColor={colors.primary}
                    />
                }
            />

            <ConfirmModal
                visible={Boolean(reading)}
                icon="chatbubble-ellipses-outline"
                title="Comentario completo"
                message={reading?.comment}
                confirmLabel="Cerrar"
                onClose={() => setReading(null)}
            />
            <ReviewModal
                visible={Boolean(editing)}
                title="Editar valoración"
                submitLabel="Guardar"
                seller={editing?.reviewed}
                initialRating={editing?.rating}
                initialComment={editing?.comment}
                sending={saving}
                error={editError}
                onSubmit={saveEdit}
                onClose={() => setEditing(null)}
            />
            <ConfirmModal
                visible={saved}
                icon="checkmark-circle"
                title="¡Valoración actualizada!"
                message="Los cambios se han guardado correctamente."
                confirmLabel="Entendido"
                onClose={() => setSaved(false)}
            />
            <ConfirmModal
                visible={Boolean(deleting)}
                icon="trash-outline"
                title="Eliminar valoración"
                message="¿Estás seguro de que deseas eliminar esta valoración? Esta acción no se puede deshacer."
                cancelLabel="Volver"
                confirmLabel="Eliminar"
                loading={busy}
                onConfirm={confirmDelete}
                onClose={() => setDeleting(null)}
            />
            <ConfirmModal
                visible={Boolean(errorMessage)}
                icon="alert-circle"
                title="Algo ha fallado"
                message={errorMessage}
                confirmLabel="Entendido"
                onClose={() => setErrorMessage(null)}
            />
        </>
    );
}

const Separator = () => <View style={styles.separator} />;

function TabButton({ label, count, active, onPress }) {
    return (
        <Pressable
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[styles.tab, active && styles.tabActive]}
        >
            <Text
                font="account"
                color={active ? colors.textOnPrimary : colors.textMuted}
                style={styles.tabLabel}
            >
                {label.toUpperCase()}
                {count != null ? ` (${count})` : ""}
            </Text>
        </Pressable>
    );
}

function ReviewCard({ review, type, onRead, onEdit, onDelete, onOpenUser, onOpenEvent }) {
    const received = type === "received";
    const other = received ? review.reviewer : review.reviewed;
    const rating = Number(review.rating) || 0;
    const comment = review.comment?.trim();
    const long = Boolean(comment) && comment.length > LONG_COMMENT;

    return (
        <View style={styles.card}>
            <View style={styles.body}>
                <View style={styles.top}>
                    <View style={styles.flex}>
                        <View style={[styles.badge, received && styles.badgeReceived]}>
                            <Text
                                font="sansSemibold"
                                color={received ? "#065f46" : palette.brown900}
                                style={styles.badgeLabel}
                            >
                                {received ? "Recibida" : "Escrita"}
                            </Text>
                        </View>
                        <Pressable
                            onPress={() => other?.id && onOpenUser(other.id)}
                            disabled={!other?.id}
                            accessibilityRole="link"
                            hitSlop={6}
                        >
                            {({ pressed }) => (
                                <Text
                                    font="sansSemibold"
                                    color={colors.text}
                                    style={[styles.meta, pressed && styles.linkPressed]}
                                    numberOfLines={1}
                                >
                                    {received ? "De " : "Sobre "}
                                    <Text font="sansBold" color={colors.primary}>
                                        @{other?.username ?? "usuario"}
                                    </Text>
                                </Text>
                            )}
                        </Pressable>
                    </View>
                    <Stars rating={rating} label={rating.toFixed(1)} size={14} />
                </View>

                {comment ? (
                    <Pressable
                        onPress={long ? onRead : undefined}
                        disabled={!long}
                        accessibilityRole={long ? "button" : "text"}
                        accessibilityHint={long ? "Abre el comentario completo" : undefined}
                    >
                        <Text style={styles.comment} numberOfLines={COMMENT_LINES}>
                            “{comment}”
                        </Text>
                        {long && (
                            <Text font="sansBold" color={colors.primary} style={styles.more}>
                                Ver más
                            </Text>
                        )}
                    </Pressable>
                ) : (
                    <Text color={palette.brown400} style={[styles.comment, styles.noComment]}>
                        Sin comentario
                    </Text>
                )}

                <View style={styles.footer}>
                    <Pressable
                        onPress={() => review.event?.id && onOpenEvent(review.event.id)}
                        disabled={!review.event?.id}
                        accessibilityRole="link"
                        style={styles.event}
                        hitSlop={6}
                    >
                        {({ pressed }) => (
                            <>
                                <Ionicons name="pricetag" size={13} color={colors.textMuted} />
                                <Text
                                    variant="small"
                                    numberOfLines={1}
                                    style={[styles.eventText, pressed && styles.linkPressed]}
                                >
                                    {review.event?.title || "Evento no disponible"}
                                </Text>
                            </>
                        )}
                    </Pressable>
                    <Text variant="small" color={palette.brown400} style={styles.date}>
                        {formatDate(review.created_at)}
                    </Text>
                </View>
            </View>

            {!received && (
                <View style={styles.actions}>
                    <Button
                        title="Editar"
                        icon="create-outline"
                        variant="secondary"
                        size="sm"
                        onPress={onEdit}
                        style={styles.actionButton}
                    />
                    <Button
                        title="Eliminar"
                        icon="trash-outline"
                        variant="danger"
                        size="sm"
                        onPress={onDelete}
                        style={styles.actionButton}
                    />
                </View>
            )}
        </View>
    );
}

const cardShadow = {
    shadowColor: "#3d271d",
    shadowOpacity: 0.07,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
};

const styles = StyleSheet.create({
    flex: { flex: 1 },
    content: { padding: spacing.md, paddingBottom: spacing.xl, flexGrow: 1 },
    header: { marginBottom: spacing.md },
    loader: { paddingVertical: spacing.xl },
    tabs: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs, marginTop: spacing.lg },
    tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
    tabActive: { backgroundColor: colors.primary },
    tabLabel: { fontSize: 12, fontWeight: "700", letterSpacing: 0.5 },
    section: { marginTop: spacing.lg, gap: 2 },
    sectionTitle: { fontSize: 17, color: colors.text },
    sectionSubtitle: { fontSize: 13.5, lineHeight: 19 },
    separator: { height: spacing.md },

    card: { backgroundColor: colors.surface, borderRadius: 14, overflow: "hidden", ...cardShadow },
    body: { padding: spacing.md, gap: spacing.sm },
    top: { flexDirection: "row", alignItems: "flex-start", gap: spacing.sm },
    badge: {
        alignSelf: "flex-start",
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 50,
        marginBottom: 6,
        backgroundColor: "#fce8d8",
    },
    badgeReceived: { backgroundColor: "#d1fae5" },
    badgeLabel: { fontSize: 11, lineHeight: 15 },
    meta: { fontSize: 14 },
    linkPressed: { opacity: 0.6 },
    comment: { fontSize: 14.5, lineHeight: 21, color: palette.brown700 },
    noComment: { fontStyle: "italic" },
    more: { fontSize: 13, marginTop: 2 },
    footer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: spacing.sm,
        paddingTop: spacing.sm,
        borderTopWidth: 1,
        borderTopColor: "#eee5da",
    },
    event: { flex: 1, flexDirection: "row", alignItems: "center", gap: 6 },
    eventText: { flex: 1, fontSize: 12.5, color: colors.textMuted },
    date: { fontSize: 12.5 },
    actions: {
        flexDirection: "row",
        gap: spacing.sm,
        backgroundColor: "#f5e8d6",
        padding: spacing.md,
    },
    actionButton: { flex: 1, backgroundColor: colors.surface },
});
