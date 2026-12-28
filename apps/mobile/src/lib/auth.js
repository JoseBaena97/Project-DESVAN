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
// Devuelve { user, restored }: restored es true si la cuenta estaba pendiente
// de eliminarse y al entrar se ha recuperado.
export async function login(dispatch, { email, password }) {
    const data = await authService.auth({ type: "login", email: email.trim(), password });
    dispatch({ type: "auth", payload: { user: data.data } });
    return { user: data.data, restored: Boolean(data.account_restored) };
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

// Pide eliminar la cuenta (DELETE /users/me, con la contraseña como
// confirmación) y cierra la sesión. La API la desactiva y la borra a los 30
// días si no se vuelve a iniciar sesión. Devuelve la fecha del borrado
// (purge_after, ISO). Si la API la rechaza lanza un Error con su mensaje
// ("Contraseña incorrecta") y la sesión sigue abierta.
export async function deleteAccount(dispatch, password) {
    const data = await authService.deleteMyAccount(password);
    await logout(dispatch);
    return data?.purge_after ?? null;
}
