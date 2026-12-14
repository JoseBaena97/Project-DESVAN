import "../lib/setup";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colors, fontSizes } from "@desvan/shared/theme";
import { StoreProvider, useStore } from "../lib/store";
import { useStartup } from "../lib/startup";
import { SLOW_MESSAGE } from "../lib/network";
import { ErrorState, Loader, Screen } from "../components/ui";
import { fontFamily } from "../lib/fonts";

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
//   (tabs)  → Explorar, Favoritos, Reservas y Perfil
//   (auth)  → login y registro, como modal sobre las pestañas
//   evento/[id] → detalle de un evento, encima de las pestañas
function App() {
    const { dispatch } = useStore();
    const startup = useStartup(dispatch);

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
            <Stack.Screen
                name="evento/[id]"
                options={{
                    headerShown: true,
                    title: "Evento",
                    headerStyle: { backgroundColor: colors.background },
                    headerShadowVisible: false,
                    headerTintColor: colors.text,
                    headerTitleStyle: { fontFamily: fontFamily("serif"), fontSize: fontSizes.xl, color: colors.text },
                }}
            />
        </Stack>
    );
}
