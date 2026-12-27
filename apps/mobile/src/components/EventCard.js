// Tarjeta de evento de Explorar, como la de la web (.event-card):
// foto (o logo), título con aviso (Hoy, Activo ahora…), descripción,
// dirección y fecha, y el botón "Ver rastro".
//   <EventCard event={event} onPress={(event) => …} showDetails={loggedIn} />
// Como en la web, el aviso, la dirección y la fecha solo se ven con sesión.
// onPress recibe el evento: así la lista pasa siempre la misma función y memo
// evita repintar las tarjetas que no cambian.
import { memo } from "react";
import { StyleSheet, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, palette, spacing } from "@desvan/shared/theme";
import { Badge, Button, Card, Text } from "./ui";
import { EventImage, eventCover } from "./EventImage";
import { eventBadge } from "../lib/eventBadge";
import { formatEventDate } from "../lib/format";

function EventCardBase({ event, onPress, showDetails = false }) {
    const open = onPress ? () => onPress(event) : undefined;
    const badge = showDetails ? eventBadge(event) : null;

    return (
        <Card padded={false} onPress={open} style={styles.card}>
            <EventImage uri={eventCover(event)} style={styles.image} />

            <View style={styles.body}>
                <View style={styles.titleRow}>
                    <Text font="sansBold" style={styles.title} numberOfLines={2}>
                        {event.title}
                    </Text>
                    {badge && (
                        <Badge label={badge.label} variant={badge.variant} icon={badge.icon} />
                    )}
                </View>

                {event.description ? (
                    <Text variant="caption" style={styles.description} numberOfLines={2}>
                        {event.description}
                    </Text>
                ) : null}

                {showDetails && (
                    <View style={styles.meta}>
                        <MetaItem
                            icon="location"
                            text={event.exact_address || "Ubicación al reservar"}
                        />
                        <MetaItem icon="calendar-outline" text={formatEventDate(event)} />
                    </View>
                )}

                <Button
                    title="Ver rastro"
                    variant="secondary"
                    shape="pill"
                    size="sm"
                    onPress={open}
                />
            </View>
        </Card>
    );
}

function MetaItem({ icon, text }) {
    return (
        <View style={styles.metaItem}>
            <Ionicons name={icon} size={14} color={palette.brown300} />
            <Text variant="small" style={styles.metaText} numberOfLines={1}>
                {text}
            </Text>
        </View>
    );
}

// memo: FlashList recicla las celdas y así no se repintan las que no cambian
export const EventCard = memo(EventCardBase);

const styles = StyleSheet.create({
    card: { overflow: "hidden", borderRadius: 14 },
    image: { width: "100%", aspectRatio: 16 / 10, height: undefined },
    body: { paddingHorizontal: 18, paddingTop: spacing.md, paddingBottom: 18, gap: spacing.sm },
    titleRow: { flexDirection: "row", alignItems: "flex-start", gap: spacing.xs },
    title: { flex: 1, fontSize: 17, lineHeight: 23, color: colors.text },
    description: { fontSize: 13.5, lineHeight: 20 },
    meta: { gap: 6 },
    metaItem: { flexDirection: "row", alignItems: "center", gap: 6 },
    metaText: { flex: 1, fontSize: 13, color: colors.textMuted },
});
