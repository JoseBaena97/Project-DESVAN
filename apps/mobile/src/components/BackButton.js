// "← Volver" en rojo, como el botón de vuelta del detalle de la web, y las
// opciones de la cabecera mínima que lo lleva. Sirve tanto para las pantallas
// del Stack (notificaciones, crear evento) como para el detalle de evento,
// que vive dentro de las pestañas.
//   <Stack.Screen name="notificaciones" options={backHeader} />
// Si se llegó por un enlace directo (sin historial), va a Explorar.
import { Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors } from "@desvan/shared/theme";
import { Text } from "./ui";

export function BackButton() {
    return (
        <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/explorar"))}
            hitSlop={12}
            accessibilityRole="button"
            style={styles.back}
        >
            <Ionicons name="arrow-back" size={18} color={colors.primary} />
            <Text font="sansSemibold" color={colors.primary} style={styles.backText}>
                Volver
            </Text>
        </Pressable>
    );
}

export const backHeader = {
    headerShown: true,
    title: "",
    headerBackVisible: false,
    headerLeft: BackButton,
    headerStyle: { backgroundColor: colors.background },
    headerShadowVisible: false,
};

const styles = StyleSheet.create({
    back: { flexDirection: "row", alignItems: "center", gap: 7, paddingVertical: 4 },
    backText: { fontSize: 15 },
});
