// Flujo de autenticación (E3-04): se abre como modal sobre las pestañas.
import { router, Stack } from "expo-router";
import { Pressable } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, fontSizes } from "@desvan/shared/theme";
import { fontFamily } from "../../lib/fonts";

// Cierra el modal; si se abrió sin historial (enlace directo), va a Explorar
const close = () => (router.canGoBack() ? router.back() : router.replace("/"));

function CloseButton() {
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
                headerTintColor: colors.primary,
                headerTitleStyle: {
                    fontFamily: fontFamily("serif"),
                    fontSize: fontSizes.xl,
                    color: colors.text,
                },
                contentStyle: { backgroundColor: colors.background },
            }}
        >
            <Stack.Screen name="login" options={{ title: "Iniciar sesión", headerLeft: CloseButton }} />
            <Stack.Screen name="registro" options={{ title: "Crear cuenta" }} />
        </Stack>
    );
}
