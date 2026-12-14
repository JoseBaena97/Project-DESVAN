// Detalle de evento (E5-03) con "Cómo llegar" (E5-06).
// Como en la web, el detalle requiere sesión: sin ella se invita a entrar.
// Reservar y favoritos llegan en E6-01 y E6-02.
import { ScrollView, StyleSheet, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, spacing } from "@desvan/shared/theme";
import { eventService } from "@desvan/shared/services";
import { AuthGate } from "../../components/AuthGate";
import { EventGallery } from "../../components/EventGallery";
import { Avatar, Badge, Button, Card, ErrorState, Loader, Text } from "../../components/ui";
import { formatEventDays, formatEventHours } from "../../lib/format";
import { canGetDirections, openDirections } from "../../lib/maps";
import { SLOW_MESSAGE, useRequest } from "../../lib/network";

export default function EventDetailScreen() {
    return (
        <AuthGate
            icon="calendar-outline"
            title="Inicia sesión para ver el evento"
            message="Con tu cuenta verás la dirección, el horario, las plazas y al organizador."
        >
            <EventDetail />
        </AuthGate>
    );
}

function EventDetail() {
    const { id } = useLocalSearchParams();
    const { data, loading, slow, error, retry } = useRequest(() => eventService.getEvent(id));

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

    const event = data.data;
    const categories = (event.event_categories ?? []).map((ec) => ec.category).filter(Boolean);
    const tags = (event.event_tags ?? []).map((et) => et.tag).filter(Boolean);
    const isPrivate = event.event_type === "privado";
    const hours = formatEventHours(event);
    const images = [event.image_url?.cover, ...(event.image_url?.gallery ?? [])];

    return (
        <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
            <EventGallery images={images} />

            <View style={styles.content}>
                <View style={styles.badges}>
                    <StatusBadge status={event.status} />
                    {categories.map((category) => (
                        <Badge key={`c${category.id}`} label={category.name} />
                    ))}
                    {isPrivate && <Badge label="Con reserva" variant="warning" icon="lock-closed" />}
                </View>

                <Text variant="title">{event.title}</Text>

                <Card style={styles.info}>
                    <InfoRow icon="calendar-outline" title={formatEventDays(event)} subtitle={hours} />
                    <InfoRow icon="location-outline" title={event.exact_address || "Dirección sin indicar"}>
                        {canGetDirections(event) && (
                            <Button
                                title="Cómo llegar"
                                variant="secondary"
                                icon="navigate-outline"
                                onPress={() => openDirections(event)}
                                fullWidth={false}
                                style={styles.directions}
                            />
                        )}
                    </InfoRow>
                    {isPrivate && event.max_capacity != null && <SeatsRow event={event} />}
                </Card>

                {event.description ? (
                    <View style={styles.section}>
                        <Text variant="subtitle">Sobre el evento</Text>
                        <Text>{event.description}</Text>
                    </View>
                ) : null}

                {tags.length > 0 && (
                    <View style={styles.badges}>
                        {tags.map((tag) => (
                            <Badge key={`t${tag.id}`} label={`#${tag.name}`} />
                        ))}
                    </View>
                )}

                {event.seller && <Organizer seller={event.seller} />}
            </View>
        </ScrollView>
    );
}

function StatusBadge({ status }) {
    if (status === "cancelled") return <Badge label="Cancelado" variant="danger" icon="close-circle" />;
    if (status === "finished") return <Badge label="Finalizado" icon="checkmark-done" />;
    return null;
}

function InfoRow({ icon, title, subtitle, children }) {
    return (
        <View style={styles.row}>
            <View style={styles.rowIcon}>
                <Ionicons name={icon} size={20} color={colors.primary} />
            </View>
            <View style={styles.rowText}>
                <Text variant="bodyStrong">{title}</Text>
                {subtitle ? <Text variant="caption">{subtitle}</Text> : null}
                {children}
            </View>
        </View>
    );
}

// Plazas libres de un evento privado: aforo menos reservas confirmadas
function SeatsRow({ event }) {
    const confirmed = (event.reservations ?? []).filter((r) => r.status === "confirmed").length;
    const free = Math.max(event.max_capacity - confirmed, 0);
    const title = free === 0 ? "Completo" : `${free} ${free === 1 ? "plaza libre" : "plazas libres"}`;
    return <InfoRow icon="people-outline" title={title} subtitle={`Aforo de ${event.max_capacity} personas`} />;
}

function Organizer({ seller }) {
    const rating = seller.user_rating;
    return (
        <View style={styles.section}>
            <Text variant="subtitle">Organiza</Text>
            <Card style={styles.organizer}>
                <Avatar uri={seller.profile_picture_url} name={seller.username} size={52} />
                <View style={styles.rowText}>
                    <Text variant="bodyStrong">{seller.full_name || seller.username}</Text>
                    <Text variant="caption">@{seller.username}</Text>
                </View>
                {rating ? (
                    <View style={styles.rating} accessibilityLabel={`Valoración ${rating} de 5`}>
                        <Ionicons name="star" size={16} color={colors.accent} />
                        <Text variant="label">{rating.toLocaleString("es-ES", { maximumFractionDigits: 1 })}</Text>
                    </View>
                ) : null}
            </Card>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingBottom: spacing.xl },
    content: { padding: spacing.md, gap: spacing.md },
    badges: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
    info: { gap: spacing.md },
    row: { flexDirection: "row", gap: spacing.sm },
    rowIcon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.iconBackground,
    },
    rowText: { flex: 1, gap: 2 },
    directions: { alignSelf: "flex-start", marginTop: spacing.xs },
    section: { gap: spacing.xs },
    organizer: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
    rating: { flexDirection: "row", alignItems: "center", gap: 4 },
});
