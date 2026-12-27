// Detalle de evento (E5-03) con "Cómo llegar" (E5-06), con el diseño de la
// web (Details.jsx): título con raya roja, datos en píldoras, galería,
// "Sobre el evento", "Ubicación", aforo, vendedor e información.
// Como en la web, el detalle requiere sesión: sin ella se invita a entrar.
// En los eventos privados se puede reservar plaza (y anularla), como en la
// web, y guardarlo en favoritos con "Guardar" sobre la galería. La tarjeta
// "Vendedor" abre su perfil público (vendedor/[id]) y permite evaluarlo.
// Es una pestaña oculta (ver (tabs)/_layout.js) para que la barra de abajo
// siga visible. Las pestañas no se desmontan al salir, así que se desmonta a
// mano: al volver (a este u otro evento) se carga de cero, con los datos al día.
import { useState } from "react";
import {
    Image,
    Pressable,
    ScrollView,
    Share,
    StyleSheet,
    View,
    useWindowDimensions,
} from "react-native";
import { router, useIsFocused, useLocalSearchParams } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, palette, spacing } from "@desvan/shared/theme";
import { getBackendUrl } from "@desvan/shared/config";
import {
    eventService,
    favoriteService,
    reservationService,
    reviewService,
} from "@desvan/shared/services";
import { AuthGate } from "../../../components/AuthGate";
import { ConfirmModal } from "../../../components/ConfirmModal";
import { EventGallery } from "../../../components/EventGallery";
import { GalleryModal } from "../../../components/GalleryModal";
import { ReviewModal } from "../../../components/ReviewModal";
import { Stars } from "../../../components/Stars";
import {
    Avatar,
    Badge,
    Button,
    Card,
    ErrorState,
    Loader,
    Text,
    TitleLine,
} from "../../../components/ui";
import { formatEventDays, formatEventHours } from "../../../lib/format";
import { images } from "../../../lib/images";
import { canGetDirections, openDirections } from "../../../lib/maps";
import { SLOW_MESSAGE, useRequest } from "../../../lib/network";
import { useStore } from "../../../lib/store";

const PADDING = spacing.md;

export default function EventDetailScreen() {
    const { id } = useLocalSearchParams();
    const focused = useIsFocused();
    if (!focused) return null;

    return (
        <AuthGate
            mascot={images.mascotDetail}
            title="Inicia sesión para ver el evento"
            message="Con tu cuenta verás la dirección, el horario, las plazas y al organizador."
        >
            <EventDetail key={id} id={id} />
        </AuthGate>
    );
}

function EventDetail({ id }) {
    const { width } = useWindowDimensions();
    const { data, loading, slow, error, retry } = useRequest(() => eventService.getEvent(id));
    // Reservas tras reservar o anular aquí; mientras tanto, las del evento
    const [reservations, setReservations] = useState(null);
    // Lo mismo con los favoritos tras pulsar "Guardar"
    const [favorites, setFavorites] = useState(null);
    // El evento vuelto a pedir tras valorar (nota del vendedor al día)
    const [fresh, setFresh] = useState(null);
    // "Galería de fotos": si está abierta y por dónde empieza (null = cuadrícula).
    // Se guardan por separado para que no cambie mientras se cierra.
    const [galleryOpen, setGalleryOpen] = useState(false);
    const [galleryStart, setGalleryStart] = useState(null);
    const openGallery = (start = null) => {
        setGalleryStart(start);
        setGalleryOpen(true);
    };

    // Recarga sin pantalla de carga; si falla, se queda lo que había
    const reload = async () => {
        const resp = await eventService.getEvent(id).catch(() => null);
        if (!resp?.data) return;
        setFresh(resp.data);
        setReservations(null);
        setFavorites(null);
    };

    if (loading) return <Loader fullScreen message={slow ? SLOW_MESSAGE : "Cargando evento…"} />;
    if (error || !data?.data) {
        return (
            <ErrorState
                title="No hemos podido abrir el evento"
                message="Puede que ya no exista o que haya un problema de conexión."
                onRetry={retry}
            />
        );
    }

    const base = fresh ?? data.data;
    const event = {
        ...base,
        reservations: reservations ?? base.reservations ?? [],
        favorites: favorites ?? base.favorites ?? [],
        reviews: base.reviews ?? [],
    };
    const isPrivate = event.event_type === "privado";
    const photos = [event.image_url?.cover, ...(event.image_url?.gallery ?? [])].filter(Boolean);

    return (
        <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
            <StatusBadge status={event.status} />

            <View>
                <Text variant="title" style={styles.title} accessibilityRole="header">
                    {event.title}
                </Text>
                <TitleLine />
            </View>

            <View style={styles.metaRow}>
                {event.exact_address ? (
                    <Badge variant="chip" icon="location" label={event.exact_address} />
                ) : null}
                <Badge variant="chip" icon="pricetag" label={isPrivate ? "Privado" : "Público"} />
            </View>

            <View style={styles.gallery}>
                <EventGallery
                    images={photos}
                    width={width - PADDING * 2}
                    height={250}
                    onOpen={(i) => openGallery(i)}
                />
                <View style={styles.galleryActions}>
                    <GalleryAction
                        icon="share-social"
                        label="Compartir"
                        onPress={() => shareEvent(event)}
                    />
                    <SaveAction event={event} onFavoritesChange={setFavorites} />
                    {photos.length > 1 && (
                        <GalleryAction
                            icon="images"
                            label="Ver todas"
                            onPress={() => openGallery(null)}
                        />
                    )}
                </View>
            </View>

            {event.description ? (
                <Card title="Sobre el evento">
                    <Text>{event.description}</Text>
                </Card>
            ) : null}

            <Card title="Ubicación">
                <View style={styles.location}>
                    <Ionicons name="location" size={18} color={colors.primary} />
                    <Text style={styles.flex}>
                        {event.exact_address || "Dirección sin indicar"}
                    </Text>
                </View>
                {canGetDirections(event) && (
                    <Button
                        title="Cómo llegar"
                        variant="secondary"
                        shape="pill"
                        size="sm"
                        icon="navigate"
                        fullWidth={false}
                        onPress={() => openDirections(event)}
                        style={styles.directions}
                    />
                )}
            </Card>

            <Capacity event={event} onReservationsChange={setReservations} />
            {event.seller && <Seller event={event} onReviewed={reload} />}
            <Information event={event} />
            <Promo />

            <Image
                source={images.mascotDetail}
                style={styles.mascot}
                resizeMode="contain"
                accessible={false}
            />
            <GalleryModal
                visible={galleryOpen}
                photos={photos}
                title={event.title}
                initialIndex={galleryStart}
                onClose={() => setGalleryOpen(false)}
            />
        </ScrollView>
    );
}

// Como "Compartir" de la web, pero con el menú de compartir del móvil.
// La web y la API están en el mismo dominio.
function shareEvent(event) {
    let url = null;
    try {
        url = `${getBackendUrl()}detalles/${event.id}`;
    } catch {
        // API sin configurar: se comparte solo el título
    }
    Share.share({ message: url ? `${event.title} en El Desván: ${url}` : event.title }).catch(
        () => {},
    );
}

// "Guardar" / "Guardado", como en la web: el corazón rojo si está en favoritos.
// El botón cambia en cuanto se pulsa, sin esperar a la API; si la petición
// falla, vuelve a como estaba y se avisa.
function SaveAction({ event, onFavoritesChange }) {
    const { store } = useStore();
    // true/false mientras la petición está en curso: lo que se ha pedido
    const [pending, setPending] = useState(null);
    // null | "save" | "remove": qué ha fallado
    const [failed, setFailed] = useState(null);
    const userId = store.user?.id;
    const mine = event.favorites.find((f) => f.user?.id === userId);
    const saved = pending ?? Boolean(mine);

    const toggle = async () => {
        if (pending !== null) return; // ya hay una petición en curso
        setPending(!mine);
        if (mine) {
            const resp = await favoriteService.deleteFavorite(mine.id);
            if (resp) onFavoritesChange(event.favorites.filter((f) => f.id !== mine.id));
            else setFailed("remove");
        } else {
            const resp = await favoriteService.createFavorite(event.id);
            if (resp?.favorite) onFavoritesChange([...event.favorites, resp.favorite]);
            else setFailed("save");
        }
        setPending(null);
    };

    return (
        <>
            <GalleryAction
                icon={saved ? "heart" : "heart-outline"}
                iconColor={saved ? colors.primary : colors.text}
                label={saved ? "Guardado" : "Guardar"}
                onPress={toggle}
                selected={saved}
            />
            <ConfirmModal
                visible={Boolean(failed)}
                icon="alert-circle"
                title="Algo ha fallado"
                message={
                    failed === "remove"
                        ? "No se ha podido quitar de favoritos. Inténtalo de nuevo en un momento."
                        : "No se ha podido guardar en favoritos. Inténtalo de nuevo en un momento."
                }
                confirmLabel="Entendido"
                onClose={() => setFailed(null)}
            />
        </>
    );
}

function GalleryAction({ icon, iconColor = colors.text, label, onPress, disabled, selected }) {
    return (
        <Pressable
            onPress={onPress}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityState={{ disabled, selected }}
            style={({ pressed }) => [
                styles.galleryAction,
                (pressed || disabled) && styles.galleryActionPressed,
            ]}
        >
            <Ionicons name={icon} size={14} color={iconColor} />
            <Text font="sansSemibold" style={styles.galleryActionText}>
                {label}
            </Text>
        </Pressable>
    );
}

function StatusBadge({ status }) {
    if (status === "cancelled")
        return <Badge label="Cancelado" variant="danger" icon="close-circle" />;
    if (status === "finished")
        return <Badge label="Finalizado" variant="finished" icon="checkmark-done" />;
    return null;
}

// Aforo (eventos privados): plazas libres = aforo menos reservas confirmadas
function Capacity({ event, onReservationsChange }) {
    if (event.event_type !== "privado") {
        return (
            <View style={styles.notice}>
                <View style={styles.noticeBar} />
                <Text font="serif" color={colors.primary} style={styles.noticeTitle} align="center">
                    Evento público
                </Text>
                <Text align="center">Este evento está abierto a todo el mundo</Text>
            </View>
        );
    }

    let seats = null;
    let free = null;
    if (event.max_capacity != null) {
        const confirmed = event.reservations.filter((r) => r.status === "confirmed").length;
        free = Math.max(event.max_capacity - confirmed, 0);
        seats =
            free > 0
                ? `${free} ${free === 1 ? "plaza disponible" : "plazas disponibles"}`
                : "Agotado";
    }

    return (
        <View style={styles.notice}>
            <View style={styles.noticeBar} />
            <Text font="serif" color={colors.primary} style={styles.noticeTitle} align="center">
                Aforo limitado
            </Text>
            {seats && (
                <Text font="sansSemibold" align="center" style={styles.seats}>
                    {seats}
                </Text>
            )}
            <ReserveButton
                event={event}
                soldOut={free === 0}
                onReservationsChange={onReservationsChange}
            />
        </View>
    );
}

// "Reservar plaza" / "¡Plaza reservada!" (pulsar de nuevo la anula, con
// confirmación). El organizador no puede reservar su propio evento.
// Avisos y confirmaciones con el modal de la web (ConfirmModal).
function ReserveButton({ event, soldOut, onReservationsChange }) {
    const { store } = useStore();
    const [sending, setSending] = useState(false);
    // null | "reserved" | "cancel" | { title, message } (error)
    const [dialog, setDialog] = useState(null);
    const userId = store.user?.id;
    const mine = event.reservations.find((r) => r.user?.id === userId && r.status === "confirmed");

    if (event.seller?.id === userId) {
        return (
            <Button
                title="No puedes reservar tu propio evento"
                variant="secondary"
                disabled
                style={styles.reserve}
            />
        );
    }
    if (event.status !== "active" && !mine) {
        return (
            <Button
                title="No admite reservas"
                variant="secondary"
                disabled
                style={styles.reserve}
            />
        );
    }

    const reserve = async () => {
        setSending(true);
        const resp = await reservationService.createReservation(event.id, userId);
        setSending(false);
        if (!resp?.reservation) {
            setDialog({
                title: "No se ha podido reservar",
                message:
                    "Puede que se hayan agotado las plazas o que haya un problema de conexión. Inténtalo de nuevo.",
            });
            return;
        }
        // si se reactivó una reserva cancelada, se sustituye en vez de duplicarla
        onReservationsChange([
            ...event.reservations.filter((r) => r.id !== resp.reservation.id),
            resp.reservation,
        ]);
        setDialog("reserved");
    };

    const cancelReservation = async () => {
        setSending(true);
        const resp = await reservationService.deleteReservation(mine.id);
        setSending(false);
        if (!resp) {
            setDialog({
                title: "No se ha podido anular",
                message: "Inténtalo de nuevo en un momento.",
            });
            return;
        }
        setDialog(null);
        onReservationsChange(event.reservations.filter((r) => r.id !== mine.id));
    };

    const closeDialog = () => setDialog(null);
    const error = dialog && typeof dialog === "object" ? dialog : null;

    return (
        <>
            {mine ? (
                <Button
                    title="¡Plaza reservada!"
                    icon="checkmark-circle"
                    onPress={() => setDialog("cancel")}
                    style={styles.reserve}
                />
            ) : (
                <Button
                    title={soldOut ? "Sin plazas" : "Reservar plaza"}
                    icon="ticket"
                    onPress={reserve}
                    loading={sending && !dialog}
                    disabled={soldOut}
                    style={styles.reserve}
                />
            )}

            <ConfirmModal
                visible={dialog === "reserved"}
                icon="checkmark-circle"
                title="¡Plaza reservada!"
                message={
                    <>
                        Tu plaza en <Bold>{event.title}</Bold> está confirmada. Si al final no
                        puedes ir, pulsa de nuevo el botón para anularla.
                    </>
                }
                confirmLabel="Entendido"
                onClose={closeDialog}
            />
            <ConfirmModal
                visible={dialog === "cancel"}
                icon="ticket"
                title="Anular reserva"
                message={
                    <>
                        ¿Estás seguro de que quieres anular tu plaza en <Bold>{event.title}</Bold>?
                        Si cambias de idea, podrás volver a reservar mientras queden plazas.
                    </>
                }
                cancelLabel="Cancelar"
                confirmLabel="Anular reserva"
                onConfirm={cancelReservation}
                onClose={closeDialog}
                loading={sending}
            />
            <ConfirmModal
                visible={Boolean(error)}
                icon="alert-circle"
                title={error?.title}
                message={error?.message}
                confirmLabel="Entendido"
                onClose={closeDialog}
            />
        </>
    );
}

// Texto en negrita dentro de un párrafo (el <strong> de la web)
function Bold({ children }) {
    return (
        <Text font="sansBold" color={colors.text}>
            {children}
        </Text>
    );
}

// Tarjeta "Vendedor": la fila con la foto y el nombre abre su perfil
// público, como el nombre enlazado de la web. Debajo, "Evaluar".
function Seller({ event, onReviewed }) {
    const { seller } = event;
    const name = seller.full_name || seller.username;
    const open = seller.id ? () => router.push(`/vendedor/${seller.id}`) : undefined;
    return (
        <Card style={styles.seller}>
            <Text font="sansBold" color={palette.brown400} style={styles.sellerHeader}>
                Vendedor
            </Text>
            <Pressable
                onPress={open}
                disabled={!open}
                accessibilityRole={open ? "button" : undefined}
                accessibilityHint={open ? "Abre el perfil del vendedor" : undefined}
                style={({ pressed }) => [styles.sellerRow, pressed && styles.sellerPressed]}
            >
                <Avatar uri={seller.profile_picture_url} name={seller.username} size={76} />
                <View style={styles.flex}>
                    <Text variant="small" color={palette.brown400}>
                        @{seller.username}
                    </Text>
                    <Text
                        font="sansBold"
                        color={open ? colors.primary : colors.text}
                        style={styles.sellerName}
                    >
                        {name}
                    </Text>
                    <Stars rating={seller.user_rating} style={styles.sellerStars} />
                </View>
                {open && <Ionicons name="chevron-forward" size={20} color={palette.brown300} />}
            </Pressable>
            <ReviewButton event={event} onReviewed={onReviewed} />
        </Card>
    );
}

// "Evaluar" abre el modal de valoración, como en la web. El organizador no
// puede evaluarse a sí mismo y la API solo admite una valoración por
// persona y evento, así que tras valorar el botón queda desactivado.
function ReviewButton({ event, onReviewed }) {
    const { store } = useStore();
    const [open, setOpen] = useState(false);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState(null);
    const [thanks, setThanks] = useState(false);
    // Valorado aquí, mientras llega el evento recargado
    const [justReviewed, setJustReviewed] = useState(false);
    const userId = store.user?.id;

    if (event.seller.id === userId) {
        return (
            <Button
                title="No puedes evaluarte a ti mismo"
                variant="secondary"
                disabled
                style={styles.reviewButton}
            />
        );
    }

    const reviewed = justReviewed || event.reviews.some((r) => r.reviewer?.id === userId);

    const submit = async ({ rating, comment }) => {
        setSending(true);
        setError(null);
        const resp = await reviewService.createReview({
            rating,
            comment: comment || null,
            event_id: event.id,
        });
        setSending(false);
        if (!resp?.success) {
            setError("No se ha podido enviar la valoración. Inténtalo de nuevo.");
            return;
        }
        setJustReviewed(true);
        setOpen(false);
        setThanks(true);
        onReviewed();
    };

    return (
        <>
            {reviewed ? (
                <Button
                    title="Ya has valorado este evento"
                    icon="checkmark-circle"
                    variant="secondary"
                    disabled
                    style={styles.reviewButton}
                />
            ) : (
                <Button
                    title="Evaluar"
                    icon="star"
                    onPress={() => {
                        setError(null);
                        setOpen(true);
                    }}
                    style={styles.reviewButton}
                />
            )}

            <ReviewModal
                visible={open}
                seller={event.seller}
                sending={sending}
                error={error}
                onSubmit={submit}
                onClose={() => setOpen(false)}
            />
            <ConfirmModal
                visible={thanks}
                icon="star"
                title="¡Gracias por tu valoración!"
                message={
                    <>
                        Tu opinión sobre{" "}
                        <Bold>{event.seller.full_name || event.seller.username}</Bold> ya aparece en
                        su perfil y ayuda a otros exploradores a elegir.
                    </>
                }
                confirmLabel="Entendido"
                onClose={() => setThanks(false)}
            />
        </>
    );
}

function Information({ event }) {
    const hours = formatEventHours(event);
    return (
        <Card>
            <Text variant="title" style={styles.infoTitle}>
                Información
            </Text>
            <View style={styles.infoList}>
                <InfoItem icon="calendar-outline" text={formatEventDays(event)} />
                {hours && <InfoItem icon="time-outline" text={hours} />}
                <InfoItem icon="location" text={event.exact_address || "Dirección sin indicar"} />
            </View>
        </Card>
    );
}

function InfoItem({ icon, text }) {
    return (
        <View style={styles.infoItem}>
            <Ionicons name={icon} size={18} color={colors.primary} />
            <Text style={styles.flex}>{text}</Text>
        </View>
    );
}

function Promo() {
    return (
        <View style={styles.promo}>
            <Text variant="heading" align="center">
                ¿Te gusta este estilo?
            </Text>
            <Text variant="caption" align="center">
                Descubre más eventos cerca de ti.
            </Text>
            <Button
                title="Explorar más"
                variant="dark"
                shape="pill"
                size="sm"
                fullWidth={false}
                onPress={() => router.navigate("/explorar")}
                style={styles.promoButton}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: PADDING, paddingBottom: spacing.xxl, gap: spacing.lg },
    flex: { flex: 1 },
    title: { fontSize: 38, lineHeight: 44 },
    metaRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs, marginTop: -spacing.xs },

    gallery: {
        borderRadius: 16,
        overflow: "hidden",
        backgroundColor: colors.surface,
    },
    galleryActions: {
        position: "absolute",
        left: 12,
        right: 12,
        bottom: 12,
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "flex-end",
        gap: spacing.xs,
    },
    galleryAction: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingVertical: 7,
        paddingHorizontal: 14,
        borderRadius: 20,
        backgroundColor: "rgba(255, 255, 255, 0.92)",
        borderWidth: 1,
        borderColor: "rgba(0, 0, 0, 0.06)",
        elevation: 3,
    },
    galleryActionPressed: { backgroundColor: colors.surface },
    galleryActionText: { fontSize: 13, color: colors.text },

    location: { flexDirection: "row", alignItems: "center", gap: 6 },
    directions: { alignSelf: "flex-start", marginTop: spacing.md },

    notice: {
        backgroundColor: colors.notice,
        borderWidth: 2,
        borderStyle: "dashed",
        borderColor: colors.noticeBorder,
        borderRadius: 16,
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.xl,
        paddingBottom: spacing.lg,
        overflow: "hidden",
        gap: spacing.xs,
    },
    noticeBar: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 6,
        backgroundColor: colors.primary,
    },
    noticeTitle: { fontSize: 30, lineHeight: 36 },
    reserve: { marginTop: spacing.sm, alignSelf: "stretch" },
    seats: { fontSize: 16, color: colors.text },

    seller: { gap: spacing.md },
    sellerHeader: { fontSize: 12, letterSpacing: 2, textTransform: "uppercase" },
    sellerRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
    sellerPressed: { opacity: 0.7 },
    reviewButton: { alignSelf: "stretch" },
    sellerName: { fontSize: 17, lineHeight: 23 },
    sellerStars: { marginTop: 2 },

    infoTitle: { marginBottom: spacing.md },
    infoList: { gap: spacing.md },
    infoItem: { flexDirection: "row", alignItems: "center", gap: spacing.sm },

    promo: {
        backgroundColor: colors.promo,
        borderWidth: 1,
        borderColor: palette.sand400,
        borderRadius: 16,
        padding: spacing.lg,
        gap: spacing.xs,
        alignItems: "center",
    },
    promoButton: { marginTop: spacing.xs },
    mascot: { width: 170, height: 141, alignSelf: "center" },
});
