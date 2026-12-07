// Configuración de @desvan/shared para la app móvil. Se importa una sola vez,
// en src/app/_layout.js, antes de usar ningún service.
import * as SecureStore from "expo-secure-store";
import { configureApi } from "@desvan/shared/config";
import { configureTokenStorage } from "@desvan/shared/storage";

// URL del backend: EXPO_PUBLIC_BACKEND_URL en apps/mobile/.env
// (acceso con punto: Expo solo sustituye process.env.EXPO_PUBLIC_X así).
export const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

configureApi({ baseUrl: BACKEND_URL });

// Token de sesión cifrado en el dispositivo (Keychain en iOS, Keystore en
// Android). Persiste al cerrar la app y se borra al desinstalarla.
configureTokenStorage({
    getItem: (key) => SecureStore.getItemAsync(key),
    setItem: (key, value) => SecureStore.setItemAsync(key, value),
    removeItem: (key) => SecureStore.deleteItemAsync(key),
});
