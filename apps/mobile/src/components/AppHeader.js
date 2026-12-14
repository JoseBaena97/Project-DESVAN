// Barra superior de las pestañas, como la navbar de la web: fondo arena,
// logo de El Desván, campana de notificaciones (solo con sesión) y el botón
// "Crear evento" (sin sesión lleva a iniciar sesión, como en la web).
import { Image, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, radii, spacing } from "@desvan/shared/theme";
import { Text } from "./ui";
import { images } from "../lib/images";
import { unreadCount } from "../lib/notifications";
import { useStore } from "../lib/store";

export function AppHeader() {
    const { top } = useSafeAreaInsets();
    const { store } = useStore();
    const loggedIn = Boolean(store.auth && store.user);

    return (
        <View style={[styles.bar, { paddingTop: top + spacing.xs }]}>
            <Pressable
                onPress={() => router.navigate("/")}
                accessibilityRole="link"
                accessibilityLabel="El Desván, ir al inicio"
                hitSlop={8}
            >
                <Image source={images.logo} style={styles.logo} resizeMode="contain" />
            </Pressable>

            <View style={styles.actions}>
                {loggedIn && <NotificationBell count={unreadCount(store.notifications)} />}
                <Pressable
                    onPress={() => router.navigate(loggedIn ? "/crear-evento" : "/login")}
                    accessibilityRole="button"
                    style={({ pressed }) => [styles.create, pressed && styles.createPressed]}
                >
                    <Image source={images.createIcon} style={styles.createIcon} resizeMode="contain" />
                    <Text font="sansMedium" color={colors.textOnPrimary} style={styles.createText}>
                        Crear evento
                    </Text>
                </Pressable>
            </View>
        </View>
    );
}

// Botón redondo con la campana y el número de no leídas (.notification-trigger--compact)
function NotificationBell({ count }) {
    const label = count > 0 ? `Notificaciones, ${count} sin leer` : "Notificaciones";
    return (
        <Pressable
            onPress={() => router.navigate("/notificaciones")}
            accessibilityRole="button"
            accessibilityLabel={label}
            hitSlop={4}
            style={({ pressed }) => [styles.bell, pressed && styles.bellPressed]}
        >
            <Image source={images.notificationIcon} style={styles.bellIcon} resizeMode="contain" />
            {count > 0 && (
                <View style={styles.badge}>
                    <Text font="sansBold" color={colors.textOnPrimary} style={styles.badgeText}>
                        {count > 99 ? "99+" : count}
                    </Text>
                </View>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    bar: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: spacing.md,
        paddingBottom: spacing.xs,
        backgroundColor: colors.header,
        shadowColor: "#949494",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 4,
        zIndex: 1,
    },
    logo: { width: 118, height: 52 },
    actions: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
    bell: {
        width: 46,
        height: 46,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: radii.pill,
        borderWidth: 1,
        borderColor: "#d4c5ab",
        backgroundColor: colors.backgroundAlt,
    },
    bellPressed: { backgroundColor: "#e0cca9" },
    bellIcon: { width: 32, height: 26 },
    badge: {
        position: "absolute",
        top: -3,
        right: -3,
        minWidth: 19,
        height: 19,
        paddingHorizontal: 4,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: colors.surface,
        backgroundColor: colors.primary,
        alignItems: "center",
        justifyContent: "center",
    },
    badgeText: { fontSize: 10, lineHeight: 12 },
    create: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingVertical: 5,
        paddingLeft: 8,
        paddingRight: 14,
        borderRadius: radii.xxl,
        backgroundColor: colors.primary,
    },
    createPressed: { backgroundColor: colors.primaryHover },
    createIcon: { width: 34, height: 30 },
    createText: { fontSize: 14 },
});
