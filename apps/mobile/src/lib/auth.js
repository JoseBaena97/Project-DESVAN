// Utilidades de sesión para las pantallas de la app.
import { router, useNavigation } from "expo-router";
import { authService } from "@desvan/shared/services";

// Cierra el modal de autenticación entero (aunque dentro haya varias
// pantallas, p. ej. login → recuperar). Si se abrió sin historial
// (enlace directo), va a Inicio.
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

// Borra el token y vacía la sesión (E4-04). La confirmación la pide la
// pantalla con ConfirmModal.
export async function logout(dispatch) {
    await authService.logout();
    dispatch({ type: "logout" });
}
