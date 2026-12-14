// Notificaciones (la campana de la cabecera abre esta pantalla). Es el
// desplegable de la web a pantalla completa: al abrirla se marcan como
// leídas, y se pueden borrar una a una o todas.
import { useEffect, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, spacing } from "@desvan/shared/theme";
import { notificationService } from "@desvan/shared/services";
import { EmptyState, PageHeader, Text } from "../components/ui";
import { AuthGate } from "../components/AuthGate";
import { ConfirmModal } from "../components/ConfirmModal";
import { formatTimeAgo } from "../lib/format";
import { refreshNotifications, unreadCount } from "../lib/notifications";
import { useStore } from "../lib/store";

// Iconos por tipo, equivalentes a los de la web (Font Awesome)
const TYPE_ICONS = {
    reservation_created: "ticket",
    review_received: "star",
    event_cancelled: "close-circle",
    event_upcoming: "time",
};

export default function Notifications() {
    return (
        <AuthGate
            icon="notifications-outline"
            title="Tus notificaciones"
            message="Inicia sesión para ver los avisos de tus reservas y eventos."
        >
            <NotificationList />
        </AuthGate>
    );
}

function NotificationList() {
    const { store, dispatch } = useStore();
    const notifications = store.notifications ?? [];
    const [refreshing, setRefreshing] = useState(false);
    const [confirmingClear, setConfirmingClear] = useState(false);
    const [clearing, setClearing] = useState(false);
    const [errorMessage, setErrorMessage] = useState(null);
    // Las que estaban sin leer al entrar siguen resaltadas mientras se mira
    // la pantalla, aunque ya se hayan marcado como leídas en la API.
    const [highlighted] = useState(
        () => new Set(notifications.filter((n) => !n.is_read).map((n) => n.id)),
    );

    useEffect(() => {
        if (unreadCount(store.notifications) === 0) return;
        notificationService
            .markAllAsRead()
            .then(() => dispatch({ type: "markAllRead" }))
            .catch(() => {});
        // solo al abrir la pantalla
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const refresh = async () => {
        setRefreshing(true);
        await refreshNotifications(dispatch);
        setRefreshing(false);
    };

    const remove = async (id) => {
        try {
            await notificationService.deleteNotification(id);
            dispatch({ type: "deleteNotification", payload: id });
        } catch {
            setErrorMessage(
                "No se ha podido borrar la notificación. Inténtalo de nuevo en un momento.",
            );
        }
    };

    const clearAll = async () => {
        setClearing(true);
        try {
            await notificationService.deleteAllNotifications();
            dispatch({ type: "clearNotifications" });
            setConfirmingClear(false);
        } catch {
            setConfirmingClear(false);
            setErrorMessage(
                "No se han podido borrar las notificaciones. Inténtalo de nuevo en un momento.",
            );
        } finally {
            setClearing(false);
        }
    };

    return (
        <>
            <FlatList
                data={notifications}
                keyExtractor={(item) => String(item.id)}
                contentContainerStyle={styles.content}
                ListHeaderComponent={
                    <View style={styles.header}>
                        <PageHeader
                            title="Notificaciones"
                            subtitle="Avisos de tus reservas y eventos."
                        />
                        {notifications.length > 0 && (
                            <View style={styles.panelHeader}>
                                <Text font="sansBold" style={styles.panelTitle}>
                                    NOTIFICACIONES
                                </Text>
                                <Pressable
                                    onPress={() => setConfirmingClear(true)}
                                    hitSlop={8}
                                    accessibilityRole="button"
                                >
                                    <Text
                                        font="sansMedium"
                                        color={colors.primary}
                                        style={styles.clearAll}
                                    >
                                        Borrar todo
                                    </Text>
                                </Pressable>
                            </View>
                        )}
                    </View>
                }
                renderItem={({ item, index }) => (
                    <NotificationItem
                        notification={item}
                        unread={highlighted.has(item.id)}
                        first={index === 0}
                        last={index === notifications.length - 1}
                        onDelete={() => remove(item.id)}
                    />
                )}
                ListEmptyComponent={
                    <EmptyState icon="notifications-off-outline" title="No tienes notificaciones" />
                }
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
                visible={confirmingClear}
                icon="trash-outline"
                title="Borrar notificaciones"
                message="¿Estás seguro de que quieres borrar todas tus notificaciones? Esta acción no se puede deshacer."
                cancelLabel="Cancelar"
                confirmLabel="Borrar todo"
                loading={clearing}
                onConfirm={clearAll}
                onClose={() => setConfirmingClear(false)}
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

function NotificationItem({ notification, unread, first, last, onDelete }) {
    return (
        <View
            style={[
                styles.item,
                unread && styles.itemUnread,
                first && styles.itemFirst,
                last && styles.itemLast,
            ]}
        >
            <View style={styles.typeIcon}>
                <Ionicons
                    name={TYPE_ICONS[notification.type] ?? "notifications"}
                    size={15}
                    color={colors.primary}
                />
            </View>
            <View style={styles.itemText}>
                <Text style={styles.message}>{notification.message}</Text>
                <Text variant="caption" color={colors.iconMuted} style={styles.time}>
                    {formatTimeAgo(notification.created_at)}
                </Text>
            </View>
            <Pressable
                onPress={onDelete}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Eliminar notificación"
                style={styles.delete}
            >
                <Ionicons name="close" size={18} color="#c4b0a4" />
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    content: { padding: spacing.md, paddingBottom: spacing.xl },
    header: { marginBottom: spacing.xs },
    panelHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: spacing.lg,
        paddingHorizontal: 18,
        paddingVertical: 14,
        backgroundColor: colors.surface,
        borderTopLeftRadius: 14,
        borderTopRightRadius: 14,
        borderWidth: 1,
        borderBottomWidth: 0,
        borderColor: "#e8ddd5",
        marginBottom: -spacing.xs,
    },
    panelTitle: { fontSize: 13, letterSpacing: 0.5, color: colors.text },
    clearAll: { fontSize: 13 },
    item: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
        paddingHorizontal: 18,
        paddingVertical: 12,
        backgroundColor: colors.surface,
        borderLeftWidth: 1,
        borderRightWidth: 1,
        borderTopWidth: 1,
        borderColor: "#e8ddd5",
        borderTopColor: "#f0e8e0",
    },
    itemUnread: { backgroundColor: "#fff8f2" },
    itemFirst: { borderTopColor: "#f0e8e0" },
    itemLast: {
        borderBottomWidth: 1,
        borderBottomLeftRadius: 14,
        borderBottomRightRadius: 14,
    },
    typeIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: colors.cardBorder,
        alignItems: "center",
        justifyContent: "center",
    },
    itemText: { flex: 1, gap: 3 },
    message: { fontSize: 14, lineHeight: 20, color: colors.text },
    time: { fontSize: 12 },
    delete: { padding: 4 },
});
