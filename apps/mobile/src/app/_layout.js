import "../lib/setup";
import { Pressable, StyleSheet } from "react-native";
import { Stack, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors } from "@desvan/shared/theme";
import { StoreProvider, useStore } from "../lib/store";
import { useStartup } from "../lib/startup";
import { useNotificationsPolling } from "../lib/notifications";
import { SLOW_MESSAGE } from "../lib/network";
import { ErrorState, Loader, Screen, Text } from "../components/ui";

// Las pestañas quedan siempre debajo, aunque la app se abra directamente en
// otra ruta (recarga en Expo Go o un enlace a /login): así "cerrar" tiene
// adónde volver.
export const unstable_settings = {
    anchor: "(tabs)",
};

export default function RootLayout() {
    return (
        <StoreProvider>
            <StatusBar style="dark" />
            <App />
        </StoreProvider>
    );
}

// Navegación:
//   (tabs)  → Inicio, Explorar, Favoritos, Reservas y Perfil
//   (auth)  → login y registro, como modal sobre las pestañas
//   evento/[id] → detalle de un evento, encima de las pestañas
//   notificaciones y crear-evento → desde la cabecera, encima de las pestañas
function App() {
    const { store, dispatch } = useStore();
    const startup = useStartup(dispatch);
    useNotificationsPolling(store, dispatch);

    if (startup.status !== "ready") {
        return (
            <Screen safe padded={false}>
                {startup.status === "error" ? (
                    <ErrorState
                        title="No podemos conectar"
                        message={startup.error}
                        onRetry={startup.retry}
                    />
                ) : (
                    <Loader
                        fullScreen
                        message={startup.slow ? SLOW_MESSAGE : "Abriendo El Desván…"}
                    />
                )}
            </Screen>
        );
    }

    return (
        <Stack
            screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
            }}
        >
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="(auth)" options={{ presentation: "modal" }} />
            <Stack.Screen name="evento/[id]" options={backHeader} />
            <Stack.Screen name="notificaciones" options={backHeader} />
            <Stack.Screen name="crear-evento" options={backHeader} />
        </Stack>
    );
}

// Cabecera mínima con "← Volver" para las pantallas que se abren encima
const backHeader = {
    headerShown: true,
    title: "",
    headerBackVisible: false,
    headerLeft: BackButton,
    headerStyle: { backgroundColor: colors.background },
    headerShadowVisible: false,
};

// "← Volver" en rojo, como el botón de vuelta del detalle de la web.
// Si se llegó por un enlace directo (sin historial), va a Explorar.
function BackButton() {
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

const styles = StyleSheet.create({
    back: { flexDirection: "row", alignItems: "center", gap: 7, paddingVertical: 4 },
    backText: { fontSize: 15 },
});
