// Galería del detalle de evento (E5-03): portada y fotos, deslizando en horizontal.
//   <EventGallery images={[cover, ...gallery]} height={260} width={340} onOpen={(i) => …} />
// Sin width ocupa todo el ancho de la pantalla. Con onOpen, tocar una foto la
// abre (en el detalle, la "Galería de fotos" a pantalla completa).
// Con varias fotos, arriba a la izquierda va el contador "1 / 3" (abajo están
// los botones Compartir, Guardar y Ver todas).
import { useCallback, useState } from "react";
import { FlatList, Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { radii, spacing } from "@desvan/shared/theme";
import { EventImage } from "./EventImage";
import { Text } from "./ui";

export function EventGallery({ images, height = 260, width: fixedWidth, onOpen }) {
    const window = useWindowDimensions();
    const width = fixedWidth ?? window.width;
    const [index, setIndex] = useState(0);
    const photos = images.filter(Boolean);

    const onScroll = useCallback(
        (e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width)),
        [width],
    );

    const renderPhoto = (uri, i) => {
        const image = <EventImage uri={uri} style={{ width, height }} />;
        if (!onOpen || !uri) return image;
        return (
            <Pressable
                onPress={() => onOpen(i)}
                accessibilityRole="imagebutton"
                accessibilityLabel={
                    photos.length > 1
                        ? `Ver foto ${i + 1} de ${photos.length} en grande`
                        : "Ver la foto en grande"
                }
            >
                {image}
            </Pressable>
        );
    };

    // Una foto o ninguna (hueco de respaldo)
    if (photos.length <= 1) return renderPhoto(photos[0], 0);

    return (
        <View>
            <FlatList
                data={photos}
                keyExtractor={(uri, i) => `${i}-${uri}`}
                renderItem={({ item, index: i }) => renderPhoto(item, i)}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={onScroll}
                getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
                accessibilityLabel={`Galería con ${photos.length} fotos`}
            />
            <View style={styles.counter} pointerEvents="none">
                <Ionicons name="images" size={13} color="#fff" />
                <Text font="sansSemibold" style={styles.counterText}>
                    {index + 1} / {photos.length}
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    counter: {
        position: "absolute",
        top: spacing.sm,
        left: spacing.sm,
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: radii.pill,
        backgroundColor: "rgba(0,0,0,0.5)",
    },
    counterText: { fontSize: 12.5, color: "#fff" },
});
