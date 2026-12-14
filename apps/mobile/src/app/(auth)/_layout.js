// Flujo de autenticación: se abre como modal sobre las pestañas.
//   login ⇄ registro (se sustituyen entre sí) · login → recuperar
// Sin cabecera: cada pantalla lleva su botón "Volver", como en la web.
import { Stack } from "expo-router";
import { colors } from "@desvan/shared/theme";

export default function AuthLayout() {
    return (
        <Stack
            screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.authBackground },
            }}
        >
            <Stack.Screen name="login" options={{ title: "Iniciar sesión" }} />
            <Stack.Screen name="registro" options={{ title: "Crear cuenta" }} />
            <Stack.Screen name="recuperar" options={{ title: "Recuperar contraseña" }} />
        </Stack>
    );
}
