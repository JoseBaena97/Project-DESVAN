// Utilidades de sesión para las pantallas de la app.
import { Alert } from "react-native";
import { router, useNavigation } from "expo-router";
import { authService } from "@desvan/shared/services";

// Cierra el modal de autenticación entero (aunque dentro haya varias
// pantallas, p. ej. login → recuperar). Si se abrió sin historial
// (enlace directo), va a Explorar.
export function useCloseAuth() {
    const navigation = useNavigation();
    return () => {
        const root = navigation.getParent();
        if (root?.canGoBack()) root.goBack();
        else router.replace("/");
    };
}

// Inicia sesión y guarda el usuario en el store (el token lo guarda
// authService en SecureStore).
export async function login(dispatch, { email, password }) {
    const data = await authService.auth({ type: "login", email: email.trim(), password });
    dispatch({ type: "auth", payload: { user: data.data } });
    return data.data;
}

// Registro + inicio de sesión automático, como en la web.
export async function register(dispatch, { username, email, password }) {
    await authService.auth({
        type: "register",
        username: username.trim(),
        email: email.trim(),
        password,
    });
    return login(dispatch, { email, password });
}

// Pide confirmación, borra el token y vacía la sesión (E4-04).
export function confirmLogout(dispatch) {
    Alert.alert("Cerrar sesión", "¿Seguro que quieres salir de tu cuenta?", [
        { text: "Cancelar", style: "cancel" },
        {
            text: "Cerrar sesión",
            style: "destructive",
            onPress: async () => {
                await authService.logout();
                dispatch({ type: "logout" });
            },
        },
    ]);
}
