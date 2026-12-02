// Configuración de @desvan/shared para la app móvil. Se importa una sola vez,
// en src/app/_layout.js, antes de usar ningún service.
import { configureApi } from "@desvan/shared/config";
import { configureTokenStorage } from "@desvan/shared/storage";

// URL del backend: EXPO_PUBLIC_BACKEND_URL en apps/mobile/.env
// (acceso con punto: Expo solo sustituye process.env.EXPO_PUBLIC_X así).
export const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

configureApi({ baseUrl: BACKEND_URL });

// Token de sesión en memoria (se pierde al cerrar la app).
// TODO E3-03: sustituir por expo-secure-store (cifrado y persistente).
const memory = new Map();
configureTokenStorage({
    getItem: (key) => memory.get(key) ?? null,
    setItem: (key, value) => void memory.set(key, value),
    removeItem: (key) => void memory.delete(key),
});
