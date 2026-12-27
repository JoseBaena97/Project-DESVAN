// Mis eventos creados (privada), como en la web (account/MyEvents.jsx):
// pestañas Todos / Activos / Finalizados / Cancelados y, por evento, su estado,
// fecha, plazas libres y las acciones Editar, Cancelar o Reactivar y Eliminar.
// Se abre desde el perfil y se recarga al volver, así se ven los cambios
// hechos en "Editar evento".
import { useCallback, useMemo, useRef, useState } from "react";
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, palette, spacing } from "@desvan/shared/theme";
import { eventService } from "@desvan/shared/services";
import { images } from "../lib/images";
import { formatEventDate } from "../lib/format";
import { useStore } from "../lib/store";
import { AuthGate } from "../components/AuthGate";
import { ConfirmModal } from "../components/ConfirmModal";
import { EventImage, eventCover } from "../components/EventImage";
import { Button, EmptyState, ErrorState, Loader, PageHeader, Text } from "../components/ui";

const TABS = [
    { key: "all", label: "Todos" },
    { key: "active", label: "Activos" },
    { key: "finished", label: "Finalizados" },
    { key: "cancelled", label: "Cancelados" },
];

const STATUS = {
    active: { label: "Activo", background: "#d1fae5", text: "#065f46" },
    finished: { label: "Finalizado", background: "#ece4da", text: palette.brown900 },
    cancelled: { label: "Cancelado", background: "#f5e0e0", text: "#b91c1c" },
};

// Mismo criterio que la web: cancelado o finalizado si lo dice el evento; si
// no, finalizado cuando ya ha pasado la hora de fin (o el día de fin entero)
function eventStatusKey(event, now = new Date()) {
    if (event.status === "cancelled" || event.status === "finished") return event.status;
    if (event.end_time) {
        if (new Date(event.end_time) < now) return "finished";
    } else if (event.end_date) {
        const end = new Date(event.end_date);
        end.setHours(23, 59, 59, 999);
        if (end < now) return "finished";
    }
    return "active";
}

// ¿Ya ha empezado? (aviso al reactivar, como en la web)
const hasPassed = (event) => {
    const date = event.start_time ?? event.start_date;
    return date ? new Date(date) < new Date() : false;
};

function capacity(event) {
    if (!event.max_capacity) return null;
    const confirmed = (event.reservations ?? []).filter((r) => r.status === "confirmed").length;
    return { free: Math.max(event.max_capacity - confirmed, 0), max: event.max_capacity };
}

export default function MyEvents() {
    return (
        <AuthGate
            mascot={images.mascotMyEvents}
            title="Tus eventos"
            message="Inicia sesión para ver y gestionar los eventos que has creado."
        >
            <MyEventList />
        </AuthGate>
    );
}

function MyEventList() {
    const router = useRouter();
    const { store } = useStore();
    const userId = store.user?.id;

    const [events, setEvents] = useState(null); // null = aún no ha cargado
    const [failed, setFailed] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [activeTab, setActiveTab] = useState("all");
    // Acción pendiente de confirmar: { type: "cancel" | "reactivate" | "delete", event }
    const [pending, setPending] = useState(null);
    const [busy, setBusy] = useState(false);
    const [errorMessage, setErrorMessage] = useState(null);
    const requestId = useRef(0);

    const load = useCallback(async () => {
        if (!userId) return;
        const id = ++requestId.current;
        const resp = await eventService.getEvents().catch(() => null);
        if (id !== requestId.current) return; // llegó otra petición más nueva
        if (Array.isArray(resp?.data)) {
            const mine = resp.data.filter((e) => e.seller?.id === userId);
            // los más recientes primero
            mine.sort((a, b) => new Date(b.start_time ?? 0) - new Date(a.start_time ?? 0));
            setEvents(mine);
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
        setEvents(null);
        load();
    };

    const confirmPending = async () => {
        const { type, event } = pending;
        setBusy(true);
        let ok;
        if (type === "delete") {
            ok = await eventService.deleteEvent(event.id).catch(() => false);
            if (ok) setEvents((prev) => prev.filter((e) => e.id !== event.id));
        } else {
            const status = type === "cancel" ? "cancelled" : "active";
            ok = await eventService.updateEvent(event.id, { status }).catch(() => null);
            if (ok) {
                setEvents((prev) => prev.map((e) => (e.id === event.id ? { ...e, status } : e)));
            }
        }
        setBusy(false);
        setPending(null);
        if (!ok) {
            const action = { delete: "eliminar", cancel: "cancelar", reactivate: "reactivar" }[
                type
            ];
            setErrorMessage(
                `No se ha podido ${action} el evento. Inténtalo de nuevo en un momento.`,
            );
        }
    };

    const { visible, counts } = useMemo(() => {
        const now = new Date();
        const withStatus = (events ?? []).map((event) => ({
            event,
            status: eventStatusKey(event, now),
        }));
        const counts = { all: withStatus.length, active: 0, finished: 0, cancelled: 0 };
        withStatus.forEach((item) => counts[item.status]++);
        return {
            visible:
                activeTab === "all"
                    ? withStatus
                    : withStatus.filter((item) => item.status === activeTab),
            counts,
        };
    }, [events, activeTab]);

    let empty;
    if (events === null && failed) {
        empty = <ErrorState message="No hemos podido cargar tus eventos." onRetry={retry} />;
    } else if (events === null) {
        empty = <Loader message="Cargando tus eventos…" style={styles.loader} />;
    } else {
        empty = (
            <EmptyState
                icon="calendar-clear-outline"
                title="No tienes eventos en esta categoría"
                message={
                    activeTab === "all"
                        ? "Cuando publiques tu primer rastro, feria o mercado aparecerá aquí."
                        : undefined
                }
                action={
                    activeTab === "all"
                        ? {
                              label: "Crear evento",
                              icon: "add-circle-outline",
                              onPress: () => router.push("/crear-evento"),
                          }
                        : undefined
                }
            />
        );
    }

    const title = (
        <Text font="sansBold" style={styles.modalBold}>
            {pending?.event?.title || "este evento"}
        </Text>
    );
    const MODALS = {
        delete: {
            icon: "trash-outline",
            title: "Eliminar evento",
            confirmLabel: "Eliminar",
            message: (
                <>
                    ¿Estás seguro de que quieres eliminar el evento {title}? Esta acción no se puede
                    deshacer.
                </>
            ),
        },
        cancel: {
            icon: "close-circle-outline",
            title: "Cancelar evento",
            confirmLabel: "Cancelar evento",
            message: (
                <>
                    ¿Estás seguro de que quieres cancelar el evento {title}? Los usuarios no podrán
                    reservar ni ver el evento como activo.
                </>
            ),
        },
        reactivate: {
            icon: "refresh-circle-outline",
            title: "Reactivar evento",
            confirmLabel: "Reactivar",
            message: (
                <>
                    ¿Estás seguro de que quieres reactivar el evento {title}? Los usuarios volverán
                    a ver el evento como activo.
                    {pending?.event && hasPassed(pending.event)
                        ? "\n\nAdvertencia: la fecha del evento ya ha pasado. Aunque lo reactives, no será posible que usuarios hagan reservas para fechas pasadas."
                        : ""}
                </>
            ),
        },
    };
    const modal = pending ? MODALS[pending.type] : null;

    return (
        <>
            <FlatList
                data={visible}
                keyExtractor={(item) => String(item.event.id)}
                contentContainerStyle={styles.content}
                ListHeaderComponent={
                    <View style={styles.header}>
                        <PageHeader
                            title="Mis eventos creados"
                            subtitle="Donde tus ideas cobran vida"
                            mascot={images.mascotMyEvents}
                        />
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            style={styles.tabsScroll}
                            contentContainerStyle={styles.tabs}
                            accessibilityRole="tablist"
                        >
                            {TABS.map((tab) => (
                                <TabButton
                                    key={tab.key}
                                    label={tab.label}
                                    count={events ? counts[tab.key] : null}
                                    active={tab.key === activeTab}
                                    onPress={() => setActiveTab(tab.key)}
                                />
                            ))}
                        </ScrollView>
                    </View>
                }
                renderItem={({ item }) => (
                    <EventCard
                        event={item.event}
                        status={item.status}
                        onOpen={() => router.push(`/evento/${item.event.id}`)}
                        onEdit={() => router.push(`/crear-evento?eventId=${item.event.id}`)}
                        onCancel={() => setPending({ type: "cancel", event: item.event })}
                        onReactivate={() => setPending({ type: "reactivate", event: item.event })}
                        onDelete={() => setPending({ type: "delete", event: item.event })}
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
                visible={Boolean(pending)}
                icon={modal?.icon}
                title={modal?.title}
                message={modal?.message}
                cancelLabel="Volver"
                confirmLabel={modal?.confirmLabel}
                loading={busy}
                onConfirm={confirmPending}
                onClose={() => setPending(null)}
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

function EventCard({ event, status, onOpen, onEdit, onCancel, onReactivate, onDelete }) {
    const statusStyle = STATUS[status];
    const seats = capacity(event);
    const cancelled = event.status === "cancelled";

    return (
        <View style={styles.card}>
            <Pressable
                onPress={onOpen}
                accessibilityRole="button"
                accessibilityLabel={`Ver ${event.title || "evento"}`}
                style={({ pressed }) => pressed && styles.pressed}
            >
                <EventImage uri={eventCover(event)} style={styles.image} />

                <View style={styles.body}>
                    <View style={[styles.status, { backgroundColor: statusStyle.background }]}>
                        <Text
                            font="sansSemibold"
                            color={statusStyle.text}
                            style={styles.statusLabel}
                        >
                            {statusStyle.label}
                        </Text>
                    </View>

                    <Text variant="heading" style={styles.title} numberOfLines={2}>
                        {event.title || "Evento sin nombre"}
                    </Text>

                    <View style={styles.info}>
                        <InfoRow icon="calendar" text={formatEventDate(event)} />
                        {event.exact_address ? (
                            <InfoRow icon="location" text={event.exact_address} />
                        ) : null}
                        <InfoRow
                            icon="people"
                            text={
                                seats
                                    ? `Plazas libres: ${seats.free}/${seats.max}`
                                    : "Sin límite de plazas"
                            }
                        />
                    </View>
                </View>
            </Pressable>

            <View style={styles.actions}>
                <Button title="Editar" icon="create-outline" size="sm" onPress={onEdit} />
                <View style={styles.actionRow}>
                    {cancelled ? (
                        <Button
                            title="Reactivar"
                            icon="refresh-outline"
                            variant="secondary"
                            size="sm"
                            onPress={onReactivate}
                            style={styles.secondaryButton}
                        />
                    ) : (
                        <Button
                            title="Cancelar"
                            icon="close-circle-outline"
                            variant="secondary"
                            size="sm"
                            onPress={onCancel}
                            style={styles.secondaryButton}
                        />
                    )}
                    <Button
                        title="Eliminar"
                        icon="trash-outline"
                        variant="danger"
                        size="sm"
                        onPress={onDelete}
                        style={styles.secondaryButton}
                    />
                </View>
            </View>
        </View>
    );
}

function InfoRow({ icon, text }) {
    return (
        <View style={styles.infoRow}>
            <Ionicons name={icon} size={13} color={colors.textMuted} />
            <Text variant="small" style={styles.infoText} numberOfLines={2}>
                {text}
            </Text>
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
    content: { padding: spacing.md, paddingBottom: spacing.xl, flexGrow: 1 },
    header: { marginBottom: spacing.md },
    loader: { paddingVertical: spacing.xl },
    pressed: { opacity: 0.85 },
    // la fila de pestañas llega hasta el borde de la pantalla al deslizarla
    tabsScroll: { marginTop: spacing.lg, marginHorizontal: -spacing.md },
    tabs: { gap: spacing.xs, paddingHorizontal: spacing.md },
    tab: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
    tabActive: { backgroundColor: colors.primary },
    tabLabel: { fontSize: 12, fontWeight: "700", letterSpacing: 0.5 },
    separator: { height: spacing.md },
    card: { backgroundColor: colors.surface, borderRadius: 14, overflow: "hidden", ...cardShadow },
    image: { height: 150, width: "100%" },
    body: { padding: spacing.md, paddingBottom: 14 },
    status: {
        alignSelf: "flex-start",
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 50,
        marginBottom: 8,
    },
    statusLabel: { fontSize: 11, lineHeight: 15 },
    title: { fontSize: 20, lineHeight: 26, marginBottom: 6 },
    info: { gap: 4 },
    infoRow: { flexDirection: "row", alignItems: "flex-start", gap: 6 },
    infoText: { flex: 1, fontSize: 12.5, lineHeight: 17, color: colors.textMuted },
    actions: { backgroundColor: "#f5e8d6", padding: spacing.md, gap: spacing.sm },
    actionRow: { flexDirection: "row", gap: spacing.sm },
    secondaryButton: { flex: 1, backgroundColor: colors.surface },
    modalBold: { color: colors.text },
});
