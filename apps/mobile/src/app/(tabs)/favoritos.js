// Mis favoritos (privada), como en la web (account/Favorites.jsx): tarjeta
// por evento guardado con foto, corazón para quitarlo, dirección, fecha,
// descripción y "Ver rastro".
// Se recarga cada vez que se entra en la pestaña, así aparecen los eventos
// guardados desde el detalle.
import { useCallback, useRef, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, palette, spacing } from "@desvan/shared/theme";
import { favoriteService } from "@desvan/shared/services";
import { images } from "../../lib/images";
import { formatEventDate } from "../../lib/format";
import { useStore } from "../../lib/store";
import { useTabRefresh } from "../../lib/tabRefresh";
import { AuthGate } from "../../components/AuthGate";
import { ConfirmModal } from "../../components/ConfirmModal";
import { EventImage, eventCover } from "../../components/EventImage";
import { Button, EmptyState, ErrorState, Loader, PageHeader, Text } from "../../components/ui";

export default function Favorites() {
    return (
        <AuthGate
            mascot={images.mascotFavorites}
            title="Tus favoritos"
            message="Inicia sesión para guardar los eventos que te interesan."
        >
            <FavoriteList />
        </AuthGate>
    );
}

function FavoriteList() {
    const router = useRouter();
    const { store } = useStore();
    const userId = store.user?.id;

    const [favorites, setFavorites] = useState(null); // null = aún no ha cargado
    const [failed, setFailed] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [errorMessage, setErrorMessage] = useState(null);
    const requestId = useRef(0);

    const load = useCallback(async () => {
        if (!userId) return;
        const id = ++requestId.current;
        const data = await favoriteService.getFavoritesByUser(userId).catch(() => null);
        if (id !== requestId.current) return; // llegó otra petición más nueva
        if (data) {
            // los más recientes primero
            setFavorites([...data].sort((a, b) => b.id - a.id));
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
        setFavorites(null);
        load();
    };

    // Doble toque en "Favoritos": vuelve arriba y recarga
    const listRef = useRef(null);
    useTabRefresh("favoritos", () => {
        if (refreshing) return;
        if (favorites === null) {
            if (failed) retry();
            return; // aún cargando
        }
        listRef.current?.scrollToOffset({ offset: 0, animated: true });
        refresh();
    });

    // Como en la web, el corazón quita el favorito sin preguntar. La tarjeta
    // desaparece al momento; si la API falla, vuelve a su sitio y se avisa.
    const remove = async (favorite) => {
        setFavorites((prev) => prev.filter((f) => f.id !== favorite.id));
        const resp = await favoriteService.deleteFavorite(favorite.id).catch(() => null);
        if (!resp) {
            setFavorites((prev) =>
                prev.some((f) => f.id === favorite.id)
                    ? prev
                    : [...prev, favorite].sort((a, b) => b.id - a.id),
            );
            setErrorMessage(
                "No se ha podido quitar de favoritos. Inténtalo de nuevo en un momento.",
            );
        }
    };

    const openEvent = (favorite) => {
        if (favorite.event?.id) router.push(`/evento/${favorite.event.id}`);
    };

    let empty;
    if (favorites === null && failed) {
        empty = <ErrorState message="No hemos podido cargar tus favoritos." onRetry={retry} />;
    } else if (favorites === null) {
        empty = <Loader message="Cargando tus favoritos…" style={styles.loader} />;
    } else {
        empty = (
            <EmptyState
                icon="heart-outline"
                title="No tienes favoritos todavía"
                message="Pulsa «Guardar» en un evento para tenerlo siempre a mano."
                action={{
                    label: "Explorar rastros",
                    icon: "compass-outline",
                    onPress: () => router.push("/explorar"),
                }}
            />
        );
    }

    return (
        <>
            <FlatList
                ref={listRef}
                data={favorites ?? []}
                keyExtractor={(item) => String(item.id)}
                contentContainerStyle={styles.content}
                ListHeaderComponent={
                    <PageHeader
                        title="Mis favoritos"
                        subtitle="Cosas que te guiñaron el ojo."
                        mascot={images.mascotFavorites}
                        style={styles.header}
                    />
                }
                renderItem={({ item }) => (
                    <FavoriteCard
                        favorite={item}
                        onOpen={() => openEvent(item)}
                        onRemove={() => remove(item)}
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

function FavoriteCard({ favorite, onOpen, onRemove }) {
    const event = favorite.event ?? {};

    return (
        <Pressable onPress={onOpen} accessibilityRole="button" style={styles.card}>
            <View>
                <EventImage uri={eventCover(event)} style={styles.image} />
                <Pressable
                    onPress={onRemove}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Quitar de favoritos"
                    style={({ pressed }) => [styles.heart, pressed && styles.heartPressed]}
                >
                    <Ionicons name="heart" size={17} color={colors.primary} />
                </Pressable>
            </View>

            <View style={styles.body}>
                <Text variant="heading" style={styles.title} numberOfLines={2}>
                    {event.title || "Evento sin nombre"}
                </Text>

                <View style={styles.meta}>
                    {event.exact_address ? (
                        <MetaItem icon="location" text={event.exact_address} />
                    ) : null}
                    <MetaItem icon="calendar-outline" text={formatEventDate(event)} />
                </View>

                {event.description ? (
                    <Text variant="caption" style={styles.description} numberOfLines={3}>
                        {event.description}
                    </Text>
                ) : null}

                <Button
                    title="Ver rastro"
                    variant="secondary"
                    shape="pill"
                    size="sm"
                    onPress={onOpen}
                />
            </View>
        </Pressable>
    );
}

function MetaItem({ icon, text }) {
    return (
        <View style={styles.metaItem}>
            <Ionicons name={icon} size={13} color={palette.brown300} />
            <Text variant="small" style={styles.metaText} numberOfLines={1}>
                {text}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    content: { padding: spacing.md, paddingBottom: spacing.xl, flexGrow: 1 },
    header: { marginBottom: spacing.lg },
    loader: { paddingVertical: spacing.xl },
    separator: { height: spacing.md },
    card: {
        backgroundColor: colors.surface,
        borderRadius: 14,
        overflow: "hidden",
        shadowColor: "#3d271d",
        shadowOpacity: 0.07,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
    },
    image: { width: "100%", aspectRatio: 16 / 10, height: undefined },
    heart: {
        position: "absolute",
        top: 10,
        right: 10,
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        alignItems: "center",
        justifyContent: "center",
        elevation: 2,
    },
    heartPressed: { opacity: 0.6 },
    body: { paddingHorizontal: 18, paddingTop: spacing.md, paddingBottom: 18, gap: spacing.sm },
    title: { fontSize: 19, lineHeight: 25 },
    meta: { gap: 4 },
    metaItem: { flexDirection: "row", alignItems: "center", gap: 6 },
    metaText: { flex: 1, fontSize: 12.5, color: colors.textMuted },
    description: { fontSize: 13, lineHeight: 19.5, marginBottom: spacing.xs },
});
