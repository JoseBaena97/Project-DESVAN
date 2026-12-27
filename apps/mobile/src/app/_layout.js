import "../lib/setup";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colors } from "@desvan/shared/theme";
import { StoreProvider, useStore } from "../lib/store";
import { useStartup } from "../lib/startup";
import { useNotificationsPolling } from "../lib/notifications";
import { SLOW_MESSAGE } from "../lib/network";
import { ErrorState, Loader, Screen } from "../components/ui";
import { backHeader } from "../components/BackButton";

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
//   (tabs)  → Inicio, Explorar, Favoritos, Reservas y Perfil, y el detalle
//             de evento (evento/[id]) como pestaña oculta, para que la barra
//             de abajo siga visible
//   (auth)  → login y registro, como modal sobre las pestañas
//   notificaciones y crear-evento → desde la cabecera, encima de las pestañas
//   mis-eventos y mis-valoraciones → desde el perfil, también encima de las pestañas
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
            <Stack.Screen name="notificaciones" options={backHeader} />
            <Stack.Screen name="crear-evento" options={backHeader} />
            <Stack.Screen name="mis-eventos" options={backHeader} />
            <Stack.Screen name="mis-valoraciones" options={backHeader} />
        </Stack>
    );
}
