// "Galería de fotos" del detalle de evento, como el modal de la web
// (Details.jsx, botón "Ver todas"): cuadrícula con todas las fotos (la primera
// marcada como portada) y, al tocar una, la foto en grande con flechas,
// contador y deslizando en horizontal. "Ver todas" vuelve a la cuadrícula.
//   <GalleryModal
//       visible={index !== null}
//       photos={[cover, ...gallery]}
//       title={event.title}
//       initialIndex={index}   // null = cuadrícula, número = esa foto en grande
//       onClose={() => setIndex(null)}
//   />
import { useEffect, useRef, useState } from "react";
import {
    FlatList,
    Image,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    View,
    useWindowDimensions,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, spacing } from "@desvan/shared/theme";
import { EventImage } from "./EventImage";
import { Text } from "./ui";

const MARGIN = spacing.md; // hueco entre la tarjeta y el borde de la pantalla
const PADDING = spacing.md; // relleno de la tarjeta
const GAP = spacing.sm;
const BORDER = 1; // borde de la tarjeta

export function GalleryModal({ visible, photos: images, title, initialIndex = null, onClose }) {
    const window = useWindowDimensions();
    const photos = (images ?? []).filter(Boolean);
    // null = cuadrícula; número = foto que se ve en grande
    const [active, setActive] = useState(initialIndex);

    // Cada vez que se abre empieza donde se ha pedido
    useEffect(() => {
        if (visible) setActive(initialIndex);
    }, [visible, initialIndex]);

    const inner = Math.min(window.width, 560) - (MARGIN + PADDING + BORDER) * 2;
    const tile = Math.floor((inner - GAP) / 2);

    // Atrás de Android: de la foto en grande vuelve a la cuadrícula
    const back = () => (active !== null ? setActive(null) : onClose?.());

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            statusBarTranslucent
            onRequestClose={back}
        >
            <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Cerrar">
                {/* Pressable interior: los toques en la tarjeta no cierran el modal */}
                <Pressable
                    style={[styles.card, { maxHeight: window.height - 96 }]}
                    onPress={() => {}}
                    accessible={false}
                >
                    <View style={styles.header}>
                        <View style={styles.icon}>
                            <Ionicons name="images" size={20} color={colors.primary} />
                        </View>
                        <View style={styles.flex}>
                            <Text font="sansBold" style={styles.title} accessibilityRole="header">
                                Galería de fotos
                            </Text>
                            {title ? (
                                <Text
                                    color={colors.textMuted}
                                    style={styles.subtitle}
                                    numberOfLines={1}
                                >
                                    {title}
                                </Text>
                            ) : null}
                        </View>
                        <Pressable
                            onPress={onClose}
                            hitSlop={10}
                            accessibilityRole="button"
                            accessibilityLabel="Cerrar galería"
                            style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
                        >
                            <Ionicons name="close" size={22} color={colors.textMuted} />
                        </Pressable>
                    </View>

                    {active !== null ? (
                        <Lightbox
                            photos={photos}
                            index={Math.min(active, photos.length - 1)}
                            width={inner}
                            height={Math.min(window.height * 0.55, inner * 1.25)}
                            onChange={setActive}
                            onBack={() => setActive(null)}
                        />
                    ) : (
                        <>
                            <ScrollView
                                style={styles.gridScroll}
                                contentContainerStyle={styles.grid}
                                showsVerticalScrollIndicator={false}
                            >
                                {photos.map((uri, i) => {
                                    const featured = i === 0;
                                    const size = featured
                                        ? { width: inner, height: inner * 0.6 }
                                        : { width: tile, height: tile * 0.8 };
                                    return (
                                        <Pressable
                                            key={`${i}-${uri}`}
                                            onPress={() => setActive(i)}
                                            accessibilityRole="imagebutton"
                                            accessibilityLabel={`Ver foto ${i + 1} de ${photos.length}`}
                                            style={({ pressed }) => [
                                                styles.tile,
                                                size,
                                                pressed && styles.pressed,
                                            ]}
                                        >
                                            <EventImage uri={uri} style={size} />
                                            <View style={styles.zoom} pointerEvents="none">
                                                <Ionicons name="expand" size={14} color="#fff" />
                                            </View>
                                            {featured && (
                                                <View style={styles.badge} pointerEvents="none">
                                                    <Text font="sansBold" style={styles.badgeText}>
                                                        Portada
                                                    </Text>
                                                </View>
                                            )}
                                        </Pressable>
                                    );
                                })}
                            </ScrollView>
                            <View style={styles.footer}>
                                <Ionicons
                                    name="information-circle"
                                    size={16}
                                    color={colors.textMuted}
                                />
                                <Text color={colors.textMuted} style={styles.footerText}>
                                    Toca cualquier foto para verla en grande
                                </Text>
                            </View>
                        </>
                    )}
                </Pressable>
            </Pressable>
        </Modal>
    );
}

// Foto en grande: se desliza en horizontal o con las flechas
function Lightbox({ photos, index, width, height, onChange, onBack }) {
    const listRef = useRef(null);
    const many = photos.length > 1;

    const go = (next) => {
        const target = (next + photos.length) % photos.length;
        listRef.current?.scrollToIndex({ index: target, animated: true });
        onChange(target);
    };

    return (
        <View style={styles.lightbox}>
            <View style={[styles.stage, { width, height }]}>
                <FlatList
                    ref={listRef}
                    data={photos}
                    keyExtractor={(uri, i) => `${i}-${uri}`}
                    renderItem={({ item }) => (
                        <Image
                            source={{ uri: item }}
                            style={{ width, height }}
                            resizeMode="contain"
                            accessibilityIgnoresInvertColors
                        />
                    )}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    initialScrollIndex={index}
                    getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
                    onMomentumScrollEnd={(e) =>
                        onChange(Math.round(e.nativeEvent.contentOffset.x / width))
                    }
                />
                {many && (
                    <>
                        <NavButton side="left" onPress={() => go(index - 1)} />
                        <NavButton side="right" onPress={() => go(index + 1)} />
                    </>
                )}
                <View style={styles.counter} pointerEvents="none">
                    <Text font="sansSemibold" style={styles.counterText}>
                        {index + 1} / {photos.length}
                    </Text>
                </View>
            </View>

            <Pressable
                onPress={onBack}
                accessibilityRole="button"
                style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
            >
                <Ionicons name="grid" size={15} color={colors.primary} />
                <Text font="sansBold" color={colors.primary} style={styles.backText}>
                    Ver todas
                </Text>
            </Pressable>
        </View>
    );
}

function NavButton({ side, onPress }) {
    return (
        <Pressable
            onPress={onPress}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={side === "left" ? "Foto anterior" : "Foto siguiente"}
            style={({ pressed }) => [
                styles.nav,
                side === "left" ? styles.navLeft : styles.navRight,
                pressed && styles.navPressed,
            ]}
        >
            <Ionicons
                name={side === "left" ? "chevron-back" : "chevron-forward"}
                size={22}
                color={colors.text}
            />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    pressed: { opacity: 0.75 },
    backdrop: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: MARGIN,
        backgroundColor: "rgba(61, 39, 29, 0.72)",
    },
    card: {
        width: "100%",
        maxWidth: 560,
        padding: PADDING,
        borderRadius: 24,
        borderWidth: BORDER,
        borderColor: "rgba(229, 205, 186, 0.7)",
        backgroundColor: colors.surface,
        elevation: 12,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm,
        marginBottom: spacing.md,
    },
    icon: {
        width: 38,
        height: 38,
        borderRadius: 19,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.cardBorder,
    },
    title: { fontSize: 19, lineHeight: 24, color: colors.text },
    subtitle: { fontSize: 13, lineHeight: 18 },
    closeBtn: { padding: 6, borderRadius: 999 },

    gridScroll: { flexGrow: 0 },
    grid: { flexDirection: "row", flexWrap: "wrap", gap: GAP },
    tile: { borderRadius: 12, overflow: "hidden" },
    zoom: {
        position: "absolute",
        right: 8,
        bottom: 8,
        width: 26,
        height: 26,
        borderRadius: 13,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(0, 0, 0, 0.45)",
    },
    badge: {
        position: "absolute",
        left: 10,
        top: 10,
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 999,
        backgroundColor: colors.primary,
    },
    badgeText: { fontSize: 11.5, color: colors.textOnPrimary },
    footer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        marginTop: spacing.md,
    },
    footerText: { flex: 1, fontSize: 12.5, lineHeight: 17 },

    lightbox: { alignItems: "center", gap: spacing.md },
    stage: { borderRadius: 14, overflow: "hidden", backgroundColor: "#1f1510" },
    nav: {
        position: "absolute",
        top: "50%",
        marginTop: -21,
        width: 42,
        height: 42,
        borderRadius: 21,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(255, 255, 255, 0.9)",
        elevation: 3,
    },
    navLeft: { left: 10 },
    navRight: { right: 10 },
    navPressed: { backgroundColor: colors.surface },
    counter: {
        position: "absolute",
        bottom: 10,
        alignSelf: "center",
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 999,
        backgroundColor: "rgba(0, 0, 0, 0.55)",
    },
    counterText: { fontSize: 13, color: "#fff" },
    backBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 999,
        borderWidth: 1.5,
        borderColor: colors.primary,
    },
    backText: { fontSize: 14 },
});
