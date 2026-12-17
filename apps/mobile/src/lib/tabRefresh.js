// Doble toque en una pestaña de la barra de abajo = actualizar esa sección.
// Un toque solo cambia de pestaña y la deja donde estaba.
//
// La barra (app/(tabs)/_layout.js) llama a handleTabPress(nombre) en cada
// toque; si es el segundo en menos de DOUBLE_TAP_MS sobre la misma pestaña,
// avisa a la pantalla, que se suscribe con:
//   useTabRefresh("favoritos", () => { subir arriba; recargar });
import { useEffect, useRef } from "react";

export const DOUBLE_TAP_MS = 400;

const listeners = new Map(); // nombre de la pestaña → Set de callbacks
let lastPress = { name: null, time: 0 };

export function handleTabPress(name, now = Date.now()) {
    const isDoubleTap = lastPress.name === name && now - lastPress.time < DOUBLE_TAP_MS;
    // Tras un doble toque se empieza de cero: un tercer toque no vuelve a contar
    lastPress = isDoubleTap ? { name: null, time: 0 } : { name, time: now };
    if (isDoubleTap) listeners.get(name)?.forEach((callback) => callback());
    return isDoubleTap;
}

export function useTabRefresh(name, callback) {
    // Siempre la versión más reciente del callback, sin volver a suscribirse
    const latest = useRef(callback);
    useEffect(() => {
        latest.current = callback;
    });

    useEffect(() => {
        const listener = () => latest.current();
        if (!listeners.has(name)) listeners.set(name, new Set());
        listeners.get(name).add(listener);
        return () => listeners.get(name)?.delete(listener);
    }, [name]);
}
