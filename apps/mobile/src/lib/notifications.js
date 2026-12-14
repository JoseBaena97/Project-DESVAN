// Notificaciones del usuario, como la campana de la web: se piden al iniciar
// sesión y cada minuto mientras la app está abierta, y se guardan en el store
// (store.notifications) para que la campana y la pantalla las compartan.
//   useNotificationsPolling(store, dispatch)   ← una sola vez, en el layout raíz
//   const unread = unreadCount(store.notifications);
import { useCallback, useEffect } from "react";
import { AppState } from "react-native";
import { notificationService } from "@desvan/shared/services";

const POLL_MS = 60000;

export function unreadCount(notifications) {
    return notifications?.filter((n) => !n.is_read).length ?? 0;
}

// Pide las notificaciones y las guarda; si falla, se queda con las que había
export async function refreshNotifications(dispatch) {
    try {
        const notifications = await notificationService.getMyNotifications();
        dispatch({ type: "setNotifications", payload: notifications });
    } catch {
        // la campana conserva el último estado conocido
    }
}

export function useNotificationsPolling(store, dispatch) {
    const loggedIn = Boolean(store.auth && store.user);
    const refresh = useCallback(() => refreshNotifications(dispatch), [dispatch]);

    useEffect(() => {
        if (!loggedIn) return undefined;
        refresh();
        const timer = setInterval(refresh, POLL_MS);
        // al volver a la app, sin esperar al siguiente minuto
        const subscription = AppState.addEventListener("change", (state) => {
            if (state === "active") refresh();
        });
        return () => {
            clearInterval(timer);
            subscription.remove();
        };
    }, [loggedIn, refresh]);
}
