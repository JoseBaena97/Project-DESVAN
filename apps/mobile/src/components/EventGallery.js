// Galería del detalle de evento (E5-03): portada y fotos, deslizando en horizontal.
//   <EventGallery images={[cover, ...gallery]} height={260} width={340} />
// Sin width ocupa todo el ancho de la pantalla.
import { useCallback, useState } from "react";
import { FlatList, StyleSheet, View, useWindowDimensions } from "react-native";
import { colors, radii, spacing } from "@desvan/shared/theme";
import { EventImage } from "./EventImage";

export function EventGallery({ images, height = 260, width: fixedWidth }) {
    const window = useWindowDimensions();
    const width = fixedWidth ?? window.width;
    const [index, setIndex] = useState(0);
    const photos = images.filter(Boolean);

    const onScroll = useCallback(
        (e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width)),
        [width],
    );

    // Sin fotos: un único hueco de respaldo
    if (photos.length <= 1) {
        return <EventImage uri={photos[0]} style={{ width, height }} />;
    }

    return (
        <View>
            <FlatList
                data={photos}
                keyExtractor={(uri, i) => `${i}-${uri}`}
                renderItem={({ item }) => <EventImage uri={item} style={{ width, height }} />}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={onScroll}
                getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
                accessibilityLabel={`Galería con ${photos.length} fotos`}
            />
            <View style={styles.dots} pointerEvents="none">
                {photos.map((uri, i) => (
                    <View key={`${i}-${uri}`} style={[styles.dot, i === index && styles.dotActive]} />
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    dots: {
        position: "absolute",
        bottom: spacing.sm,
        alignSelf: "center",
        flexDirection: "row",
        gap: 6,
        paddingHorizontal: spacing.xs,
        paddingVertical: 4,
        borderRadius: radii.pill,
        backgroundColor: "rgba(0,0,0,0.35)",
    },
    dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.55)" },
    dotActive: { backgroundColor: colors.surface },
});
