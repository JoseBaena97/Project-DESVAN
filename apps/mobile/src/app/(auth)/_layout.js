// Flujo de autenticación: se abre como modal sobre las pestañas.
//   login ⇄ registro (se sustituyen entre sí) · login → recuperar
import { Stack } from "expo-router";
import { Pressable } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, fontSizes } from "@desvan/shared/theme";
import { fontFamily } from "../../lib/fonts";
import { useCloseAuth } from "../../lib/auth";

function CloseButton() {
    const close = useCloseAuth();
    return (
        <Pressable
            onPress={close}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Cerrar"
            style={{ marginRight: 16 }}
        >
            <Ionicons name="close" size={26} color={colors.text} />
        </Pressable>
    );
}

export default function AuthLayout() {
    return (
        <Stack
            screenOptions={{
                headerStyle: { backgroundColor: colors.background },
                headerShadowVisible: false,
                headerTintColor: colors.text,
                headerTitleStyle: {
                    fontFamily: fontFamily("serif"),
                    fontSize: fontSizes.xl,
                    color: colors.text,
                },
                contentStyle: { backgroundColor: colors.background },
            }}
        >
            <Stack.Screen name="login" options={{ title: "Iniciar sesión", headerLeft: CloseButton }} />
            <Stack.Screen name="registro" options={{ title: "Crear cuenta", headerLeft: CloseButton }} />
            <Stack.Screen name="recuperar" options={{ title: "Recuperar contraseña" }} />
        </Stack>
    );
}
