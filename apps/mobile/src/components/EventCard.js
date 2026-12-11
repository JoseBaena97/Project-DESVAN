// Tarjeta de evento del listado de Explorar (E5-01).
//   <EventCard event={event} onPress={() => …} />
// El detalle llega en E5-03: hasta entonces la tarjeta no se puede pulsar.
import { memo, useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, radii, spacing } from "@desvan/shared/theme";
import { Badge, Card, Text } from "./ui";
import { formatEventDate } from "../lib/format";

const IMAGE_HEIGHT = 168;

function Cover({ uri }) {
    const [failed, setFailed] = useState(false);
    if (!uri || failed) {
        return (
            <View style={[styles.image, styles.placeholder]}>
                <Ionicons name="image-outline" size={36} color={colors.textSubtle} />
            </View>
        );
    }
    return (
        <Image
            source={{ uri }}
            style={styles.image}
            resizeMode="cover"
            onError={() => setFailed(true)}
            accessibilityIgnoresInvertColors
        />
    );
}

function EventCardBase({ event, onPress }) {
    const categories = event.categories ?? [];
    const isPrivate = event.event_type === "privado";

    return (
        <Card padded={false} onPress={onPress} style={styles.card}>
            {/* key: al reciclar la celda con otro evento, el estado empieza de cero */}
            <Cover key={event.image_url?.cover ?? "none"} uri={event.image_url?.cover} />

            <View style={styles.body}>
                {(categories.length > 0 || isPrivate) && (
                    <View style={styles.badges}>
                        {categories.slice(0, 2).map((category) => (
                            <Badge key={category.id} label={category.name} />
                        ))}
                        {isPrivate && <Badge label="Con reserva" variant="warning" icon="lock-closed" />}
                    </View>
                )}

                <Text variant="heading" numberOfLines={2}>
                    {event.title}
                </Text>

                <View style={styles.row}>
                    <Ionicons name="calendar-outline" size={16} color={colors.textMuted} />
                    <Text variant="caption" style={styles.rowText} numberOfLines={1}>
                        {formatEventDate(event)}
                    </Text>
                </View>

                <View style={styles.row}>
                    <Ionicons name="location-outline" size={16} color={colors.textMuted} />
                    <Text variant="caption" style={styles.rowText} numberOfLines={1}>
                        {event.exact_address || "Ubicación al reservar"}
                    </Text>
                </View>
            </View>
        </Card>
    );
}

// memo: FlashList recicla las celdas y así no se repintan las que no cambian
export const EventCard = memo(EventCardBase);

const styles = StyleSheet.create({
    card: { overflow: "hidden" },
    image: {
        width: "100%",
        height: IMAGE_HEIGHT,
        borderTopLeftRadius: radii.lg,
        borderTopRightRadius: radii.lg,
        backgroundColor: colors.iconBackground,
    },
    placeholder: { alignItems: "center", justifyContent: "center" },
    body: { padding: spacing.md, gap: spacing.xs },
    badges: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
    row: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
    rowText: { flex: 1 },
});
