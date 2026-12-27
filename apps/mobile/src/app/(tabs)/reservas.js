// Mis reservas (privada), como en la web (account/Reservations.jsx): pestañas
// Próximas / Completadas / Canceladas, tarjeta por reserva con "Ver detalles"
// y "Cancelar reserva", y el resumen con los totales.
// Se recarga cada vez que se entra en la pestaña, así aparecen las reservas
// hechas desde el detalle de un evento.
import { useCallback, useMemo, useRef, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, palette, spacing } from "@desvan/shared/theme";
import { reservationService } from "@desvan/shared/services";
import { images } from "../../lib/images";
import { formatEventDate } from "../../lib/format";
import {
    RESERVATION_TABS,
    dedupeReservations,
    reservationStatus,
    reservationTab,
    sortReservations,
} from "../../lib/reservations";
import { useStore } from "../../lib/store";
import { useTabRefresh } from "../../lib/tabRefresh";
import { AuthGate } from "../../components/AuthGate";
import { ConfirmModal } from "../../components/ConfirmModal";
import { EventImage, eventCover } from "../../components/EventImage";
import { Button, EmptyState, ErrorState, Loader, PageHeader, Text } from "../../components/ui";

const EMPTY_MESSAGES = {
    Próximas: "Cuando reserves plaza en un rastro aparecerá aquí.",
    Completadas: "Aquí verás los rastros a los que ya has ido.",
    Canceladas: "No has cancelado ninguna reserva.",
};

export default function Reservations() {
    return (
        <AuthGate
            mascot={images.mascotReservations}
            title="Tus reservas"
            message="Inicia sesión para reservar plaza en rastros y mercadillos."
        >
            <ReservationList />
        </AuthGate>
    );
}

function ReservationList() {
    const router = useRouter();
    const { store } = useStore();
    const userId = store.user?.id;

    const [reservations, setReservations] = useState(null); // null = aún no ha cargado
    const [failed, setFailed] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [activeTab, setActiveTab] = useState(RESERVATION_TABS[0]);
    const [cancelling, setCancelling] = useState(null); // reserva a cancelar
    const [busy, setBusy] = useState(false);
    const [errorMessage, setErrorMessage] = useState(null);
    const requestId = useRef(0);

    const load = useCallback(async () => {
        if (!userId) return;
        const id = ++requestId.current;
        const data = await reservationService.getReservationsByUser(userId).catch(() => null);
        if (id !== requestId.current) return; // llegó otra petición más nueva
        if (data) {
            setReservations(dedupeReservations(data));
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
        setReservations(null);
        load();
    };

    // Doble toque en "Reservas": vuelve arriba y recarga (sin cambiar de pestaña
    // interna: Próximas, Completadas o Canceladas)
    const listRef = useRef(null);
    useTabRefresh("reservas", () => {
        if (refreshing) return;
        if (reservations === null) {
            if (failed) retry();
            return; // aún cargando
        }
        listRef.current?.scrollToOffset({ offset: 0, animated: true });
        refresh();
    });

    const confirmCancel = async () => {
        setBusy(true);
        const resp = await reservationService.cancelReservation(cancelling.id).catch(() => null);
        setBusy(false);
        if (resp) {
            setReservations((prev) =>
                prev.map((r) => (r.id === cancelling.id ? { ...r, status: "cancelled" } : r)),
            );
        } else {
            setErrorMessage(
                "No se ha podido cancelar la reserva. Inténtalo de nuevo en un momento.",
            );
        }
        setCancelling(null);
    };

    const { visible, counts } = useMemo(() => {
        const now = new Date();
        const byTab = { Próximas: [], Completadas: [], Canceladas: [] };
        (reservations ?? []).forEach((r) => {
            const tab = reservationTab(r, now);
            if (tab) byTab[tab].push(r);
        });
        return {
            visible: sortReservations(byTab[activeTab], activeTab),
            counts: {
                Próximas: byTab.Próximas.length,
                Completadas: byTab.Completadas.length,
                Canceladas: byTab.Canceladas.length,
                total: reservations?.length ?? 0,
            },
        };
    }, [reservations, activeTab]);

    const openEvent = (reservation) => {
        if (reservation.event?.id) router.push(`/evento/${reservation.event.id}`);
    };

    let empty;
    if (reservations === null && failed) {
        empty = <ErrorState message="No hemos podido cargar tus reservas." onRetry={retry} />;
    } else if (reservations === null) {
        empty = <Loader message="Cargando tus reservas…" style={styles.loader} />;
    } else {
        empty = (
            <EmptyState
                icon="calendar-clear-outline"
                title="No hay reservas en esta pestaña"
                message={EMPTY_MESSAGES[activeTab]}
                action={
                    activeTab === "Próximas"
                        ? {
                              label: "Explorar rastros",
                              icon: "compass-outline",
                              onPress: () => router.push("/explorar"),
                          }
                        : undefined
                }
            />
        );
    }

    return (
        <>
            <FlatList
                ref={listRef}
                data={visible}
                keyExtractor={(item) => String(item.id)}
                contentContainerStyle={styles.content}
                ListHeaderComponent={
                    <View style={styles.header}>
                        <PageHeader
                            title="Mis reservas"
                            subtitle="Tus próximos planes confirmados."
                            mascot={images.mascotReservations}
                        />
                        <View style={styles.tabs} accessibilityRole="tablist">
                            {RESERVATION_TABS.map((tab) => (
                                <TabButton
                                    key={tab}
                                    label={tab}
                                    active={tab === activeTab}
                                    onPress={() => setActiveTab(tab)}
                                />
                            ))}
                        </View>
                    </View>
                }
                renderItem={({ item }) => (
                    <ReservationCard
                        reservation={item}
                        onOpen={() => openEvent(item)}
                        onCancel={() => setCancelling(item)}
                    />
                )}
                ItemSeparatorComponent={Separator}
                ListEmptyComponent={empty}
                ListFooterComponent={reservations?.length ? <Summary counts={counts} /> : null}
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
                visible={Boolean(cancelling)}
                icon="close-circle-outline"
                title="Cancelar reserva"
                message={
                    <>
                        ¿Seguro que quieres cancelar tu plaza en{" "}
                        <Text font="sansBold" style={styles.modalBold}>
                            {cancelling?.event?.title ?? "este evento"}
                        </Text>
                        ? Podrás volver a reservar si quedan plazas.
                    </>
                }
                cancelLabel="Volver"
                confirmLabel="Cancelar reserva"
                loading={busy}
                onConfirm={confirmCancel}
                onClose={() => setCancelling(null)}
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

function TabButton({ label, active, onPress }) {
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
            </Text>
        </Pressable>
    );
}

// Colores de las etiquetas de estado de la web (.reservation-tag--*)
const STATUS_STYLES = {
    confirmed: { background: "#fce8d8", text: palette.brown900 },
    completed: { background: "#d1fae5", text: "#065f46" },
    cancelled: { background: "#f5e0e0", text: "#b91c1c" },
};

function ReservationCard({ reservation, onOpen, onCancel }) {
    const event = reservation.event ?? {};
    const status = reservationStatus(reservation);
    const statusStyle = STATUS_STYLES[status.variant];
    const eventCancelled = event.status === "cancelled";
    // Solo se cancelan las próximas, como en la web
    const canCancel = status.variant === "confirmed";

    return (
        <View style={styles.card}>
            <EventImage uri={eventCover(event)} style={styles.image} />

            <View style={styles.body}>
                <View style={[styles.status, { backgroundColor: statusStyle.background }]}>
                    <Text font="sansSemibold" color={statusStyle.text} style={styles.statusLabel}>
                        {status.label}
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
                </View>

                <View style={styles.ticket}>
                    <Ionicons name="ticket" size={14} color={colors.primary} />
                    <Text font="sansSemibold" color={colors.primary} style={styles.ticketText}>
                        ID reserva: {reservation.id}
                    </Text>
                </View>
            </View>

            {!eventCancelled && (
                <View style={styles.actions}>
                    <Button title="Ver detalles" size="sm" onPress={onOpen} />
                    {canCancel && (
                        <Button
                            title="Cancelar reserva"
                            variant="secondary"
                            size="sm"
                            onPress={onCancel}
                            style={styles.cancelButton}
                        />
                    )}
                </View>
            )}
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

function Summary({ counts }) {
    const rows = [
        ["Reservas activas", counts.Próximas],
        ["Completadas", counts.Completadas],
        ["Canceladas", counts.Canceladas],
        ["Total reservas", counts.total],
    ];
    return (
        <View style={styles.summary}>
            <Text font="sansBold" style={styles.summaryTitle}>
                Resumen
            </Text>
            {rows.map(([label, value], index) => (
                <View
                    key={label}
                    style={[styles.summaryRow, index === rows.length - 1 && styles.summaryRowLast]}
                >
                    <Text variant="caption" style={styles.summaryLabel}>
                        {label}
                    </Text>
                    <Text font="sansBold" style={styles.summaryValue}>
                        {value}
                    </Text>
                </View>
            ))}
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
    tabs: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs, marginTop: spacing.lg },
    tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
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
    ticket: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 12 },
    ticketText: { fontSize: 13 },
    actions: { backgroundColor: "#f5e8d6", padding: spacing.md, gap: spacing.sm },
    cancelButton: { backgroundColor: colors.surface },
    summary: {
        marginTop: spacing.lg,
        backgroundColor: colors.surface,
        borderRadius: 14,
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 8,
        ...cardShadow,
    },
    summaryTitle: { fontSize: 16, color: colors.text, marginBottom: 8 },
    summaryRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#eee5da",
    },
    summaryRowLast: { borderBottomWidth: 0 },
    summaryLabel: { fontSize: 14 },
    summaryValue: { fontSize: 14, color: colors.text },
    modalBold: { color: colors.text },
});
