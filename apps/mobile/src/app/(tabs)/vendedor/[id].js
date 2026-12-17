// Perfil público del vendedor (E5-07), como en la web (PublicProfile.jsx):
// cabecera con foto, @usuario, nombre, fecha de alta, valoración media y
// "Verificado"; después sus eventos activos y las valoraciones recibidas.
// Se llega desde la tarjeta "Vendedor" del detalle de evento.
// Igual que el detalle, es una pestaña oculta (ver (tabs)/_layout.js) para
// que la barra de abajo siga visible, y se desmonta al salir para cargar de
// cero al volver. La API pide sesión, así que sin ella se invita a entrar.
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { router, useIsFocused, useLocalSearchParams } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, palette, spacing } from "@desvan/shared/theme";
import { userService } from "@desvan/shared/services";
import { AuthGate } from "../../../components/AuthGate";
import { EventImage } from "../../../components/EventImage";
import { Stars } from "../../../components/Stars";
import { Avatar, Button, ErrorState, Loader, Text, TitleLine } from "../../../components/ui";
import { formatEventDate } from "../../../lib/format";
import { images } from "../../../lib/images";

const joinFormat = new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
});
const reviewFormat = new Intl.DateTimeFormat("es-ES");

const formatWith = (format, value) => {
    if (!value) return "";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "" : format.format(date);
};

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

export default function SellerProfileScreen() {
    const { id } = useLocalSearchParams();
    const focused = useIsFocused();
    if (!focused) return null;

    return (
        <AuthGate
            mascot={images.mascotDetail}
            title="Inicia sesión para ver el perfil"
            message="Con tu cuenta verás los eventos y las valoraciones de cada vendedor."
        >
            <SellerProfile key={id} id={id} />
        </AuthGate>
    );
}

function SellerProfile({ id }) {
    const [profile, setProfile] = useState(null); // null = aún no ha cargado
    const [failed, setFailed] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const requestId = useRef(0);

    const load = useCallback(async () => {
        const current = ++requestId.current;
        const data = await userService.getPublicProfile(id).catch(() => null);
        if (current !== requestId.current) return; // llegó otra petición más nueva
        if (data) {
            setProfile(data);
            setFailed(false);
        } else {
            setFailed(true);
        }
    }, [id]);

    useEffect(() => {
        load();
    }, [load]);

    const refresh = async () => {
        setRefreshing(true);
        await load();
        setRefreshing(false);
    };

    const retry = () => {
        setFailed(false);
        load();
    };

    if (!profile && failed) {
        return (
            <ErrorState
                title="No hemos podido abrir el perfil"
                message="Puede que el vendedor ya no exista o que haya un problema de conexión."
                onRetry={retry}
            />
        );
    }
    if (!profile) return <Loader fullScreen message="Cargando perfil del vendedor…" />;

    const events = profile.events ?? [];
    const reviews = profile.received_reviews ?? [];
    const eventsCount = profile.events_count ?? events.length;
    const reviewsCount = profile.reviews_count ?? reviews.length;

    return (
        <ScrollView
            style={styles.screen}
            contentContainerStyle={styles.scroll}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={refresh}
                    colors={[colors.primary]}
                    tintColor={colors.primary}
                />
            }
        >
            <Header profile={profile} reviewsCount={reviewsCount} />

            {profile.bio ? (
                <View style={styles.card}>
                    <Text variant="heading" style={[styles.sectionTitle, styles.bioTitle]}>
                        Sobre el vendedor
                    </Text>
                    <Text color={palette.brown600} style={styles.bio}>
                        {profile.bio}
                    </Text>
                </View>
            ) : null}

            <Section title="Eventos creados" count={plural(eventsCount, "evento", "eventos")}>
                {events.length > 0 ? (
                    events.map((event) => <EventItem key={event.id} event={event} />)
                ) : (
                    <Empty
                        icon="file-tray-outline"
                        text="Este vendedor aún no tiene eventos activos."
                    />
                )}
            </Section>

            <Section
                title="Valoraciones recibidas"
                count={plural(reviewsCount, "valoración", "valoraciones")}
            >
                {reviews.length > 0 ? (
                    reviews.map((review) => <ReviewItem key={review.id} review={review} />)
                ) : (
                    <Empty icon="star-outline" text="Aún no ha recibido valoraciones." />
                )}
            </Section>
        </ScrollView>
    );
}

function Header({ profile, reviewsCount }) {
    const joined = formatWith(joinFormat, profile.created_at);
    return (
        <View style={[styles.card, styles.header]}>
            <Avatar uri={profile.profile_picture_url} name={profile.username} size={96} />
            <View style={styles.identity}>
                <Text variant="small" color={palette.brown400} align="center">
                    @{profile.username}
                </Text>
                <Text variant="title" align="center" style={styles.name} accessibilityRole="header">
                    {profile.full_name || profile.username}
                </Text>
                <TitleLine style={styles.titleLine} />
            </View>

            <View style={styles.headerMeta}>
                {joined ? (
                    <View style={styles.metaItem}>
                        <Ionicons name="calendar-outline" size={15} color={palette.brown300} />
                        <Text variant="caption" color={palette.brown600}>
                            Se unió el {joined}
                        </Text>
                    </View>
                ) : null}
                <Stars
                    rating={profile.user_rating}
                    suffix={`(${plural(reviewsCount, "valoración", "valoraciones")})`}
                />
                {profile.is_verified ? (
                    <View style={styles.verified}>
                        <Ionicons name="checkmark-circle" size={14} color={VERIFIED_TEXT} />
                        <Text font="sansBold" color={VERIFIED_TEXT} style={styles.verifiedText}>
                            Verificado
                        </Text>
                    </View>
                ) : null}
            </View>
        </View>
    );
}

function Section({ title, count, children }) {
    return (
        <View style={styles.section}>
            <View style={styles.sectionHeader}>
                <Text variant="heading" style={styles.sectionTitle} accessibilityRole="header">
                    {title}
                </Text>
                <Text variant="small" color={palette.brown400}>
                    {count}
                </Text>
            </View>
            {children}
        </View>
    );
}

// Tarjeta de evento como las de Favoritos; toda ella abre el detalle
function EventItem({ event }) {
    const open = () => router.push(`/evento/${event.id}`);
    const cover = event.image_url?.cover || event.image_url?.gallery?.[0];
    return (
        <Pressable onPress={open} accessibilityRole="button" style={styles.eventCard}>
            <EventImage uri={cover} style={styles.eventImage} />
            <View style={styles.eventBody}>
                <Text variant="heading" style={styles.eventTitle} numberOfLines={2}>
                    {event.title || "Evento sin nombre"}
                </Text>
                {event.description ? (
                    <Text variant="caption" style={styles.description} numberOfLines={3}>
                        {event.description}
                    </Text>
                ) : null}
                <View style={styles.eventMeta}>
                    {event.exact_address ? (
                        <MetaItem icon="location" text={event.exact_address} />
                    ) : null}
                    <MetaItem icon="calendar-outline" text={formatEventDate(event)} />
                </View>
                <Button
                    title="Ver rastro"
                    variant="secondary"
                    shape="pill"
                    size="sm"
                    onPress={open}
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

function ReviewItem({ review }) {
    const username = review.reviewer?.username || "usuario";
    const rating = Number(review.rating) || 0;
    return (
        <View style={styles.reviewCard}>
            <View style={styles.reviewTop}>
                <View style={styles.reviewer}>
                    <Avatar uri={review.reviewer?.profile_picture_url} name={username} size={36} />
                    <Text font="sansSemibold" style={styles.reviewerName} numberOfLines={1}>
                        @{username}
                    </Text>
                </View>
                <Stars rating={rating} size={13} label={rating.toFixed(1)} />
            </View>

            {review.comment ? (
                <Text color={palette.brown600} style={styles.comment}>
                    {review.comment}
                </Text>
            ) : null}

            <View style={styles.reviewFooter}>
                <Text
                    variant="small"
                    font="sansSemibold"
                    color={colors.primary}
                    style={styles.flex}
                    numberOfLines={1}
                >
                    {review.event?.title || "Evento"}
                </Text>
                <Text variant="small" color={palette.brown400}>
                    {formatWith(reviewFormat, review.created_at)}
                </Text>
            </View>
        </View>
    );
}

function Empty({ icon, text }) {
    return (
        <View style={styles.empty}>
            <Ionicons name={icon} size={26} color={palette.brown300} />
            <Text variant="caption" color={palette.brown400} align="center">
                {text}
            </Text>
        </View>
    );
}

// Colores de la etiqueta "Verificado" de la web
const VERIFIED_TEXT = "#2e7d32";
const VERIFIED_BACKGROUND = "#e8f5e9";

const shadow = {
    shadowColor: "#3d271d",
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
};

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, paddingBottom: spacing.xxl, gap: spacing.lg },
    flex: { flex: 1 },

    card: {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.cardBorder,
        borderRadius: 18,
        padding: spacing.lg,
        ...shadow,
    },
    header: { alignItems: "center", gap: spacing.md },
    identity: { alignItems: "center", alignSelf: "stretch" },
    name: { fontSize: 28, lineHeight: 34, marginTop: 2 },
    titleLine: { alignSelf: "center" },
    headerMeta: { alignItems: "center", gap: spacing.sm },
    metaItem: { flexDirection: "row", alignItems: "center", gap: 6 },
    verified: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        backgroundColor: VERIFIED_BACKGROUND,
        borderRadius: 20,
        paddingVertical: 5,
        paddingHorizontal: 11,
    },
    verifiedText: { fontSize: 11, letterSpacing: 1, textTransform: "uppercase" },
    bioTitle: { marginBottom: spacing.sm },
    bio: { lineHeight: 22 },

    section: { gap: spacing.md },
    sectionHeader: {
        flexDirection: "row",
        alignItems: "baseline",
        justifyContent: "space-between",
        gap: spacing.md,
    },
    sectionTitle: { fontSize: 21, lineHeight: 27 },

    eventCard: {
        backgroundColor: colors.surface,
        borderRadius: 14,
        overflow: "hidden",
        ...shadow,
    },
    eventImage: { width: "100%", aspectRatio: 16 / 10, height: undefined },
    eventBody: {
        paddingHorizontal: 18,
        paddingTop: spacing.md,
        paddingBottom: 18,
        gap: spacing.sm,
    },
    eventTitle: { fontSize: 19, lineHeight: 25 },
    description: { fontSize: 13, lineHeight: 19.5 },
    eventMeta: { gap: 4, marginBottom: spacing.xs },
    metaText: { flex: 1, fontSize: 12.5, color: colors.textMuted },

    reviewCard: {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.cardBorder,
        borderRadius: 14,
        paddingVertical: 18,
        paddingHorizontal: 18,
        gap: spacing.sm,
        ...shadow,
    },
    reviewTop: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: spacing.sm,
    },
    reviewer: { flexDirection: "row", alignItems: "center", gap: 10, flexShrink: 1 },
    reviewerName: { fontSize: 14, flexShrink: 1 },
    comment: { fontSize: 14, lineHeight: 21 },
    reviewFooter: { flexDirection: "row", alignItems: "center", gap: spacing.sm },

    empty: {
        alignItems: "center",
        gap: spacing.sm,
        paddingVertical: spacing.xl,
        paddingHorizontal: spacing.md,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderStyle: "dashed",
        borderColor: "#e8d5c8",
        borderRadius: 14,
    },
});
