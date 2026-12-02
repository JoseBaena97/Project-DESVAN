import "../lib/setup";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colors } from "@desvan/shared/theme";

export default function RootLayout() {
    return (
        <>
            <StatusBar style="dark" />
            <Stack
                screenOptions={{
                    headerStyle: { backgroundColor: colors.background },
                    headerTintColor: colors.primary,
                    headerTitleStyle: { color: colors.text },
                    contentStyle: { backgroundColor: colors.background },
                }}
            >
                <Stack.Screen name="index" options={{ title: "El Desván" }} />
            </Stack>
        </>
    );
}

// Las fuentes de marca (fonts.serif, fonts.sans de @desvan/shared/theme) se
// cargarán con expo-font en los componentes UI base (E3-05). Hasta entonces se
// usa la fuente del sistema.
