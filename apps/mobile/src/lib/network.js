// Errores de red y carga lenta (E3-06).
//
// El backend corre en Vercel (funciones serverless) con la base de datos en
// Supabase: la primera petición tras un rato sin uso puede tardar varios
// segundos. Por eso las pantallas avisan cuando una carga va lenta en vez de
// parecer colgadas, y siempre ofrecen reintentar.
import { useCallback, useEffect, useRef, useState } from "react";
import { getApiUrl } from "@desvan/shared/config";

// A partir de aquí se considera que la carga "va lenta"
export const SLOW_AFTER_MS = 4000;
export const SLOW_MESSAGE = "El servidor se está despertando, puede tardar unos segundos…";

// Límite para dar la API por caída
const TIMEOUT_MS = 30000;

// Mensaje para el usuario a partir de cualquier error
export function describeError(error) {
    if (error?.name === "AbortError") {
        return "El servidor está tardando demasiado en responder. Inténtalo de nuevo en un momento.";
    }
    // fetch de React Native lanza TypeError("Network request failed") sin conexión
    if (error instanceof TypeError || /network request failed/i.test(error?.message ?? "")) {
        return "No hay conexión a internet. Comprueba tu red e inténtalo de nuevo.";
    }
    return "No se ha podido conectar con El Desván. Inténtalo de nuevo.";
}

// Comprueba que la API responde (lanza un error si no)
export async function pingApi() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
        const resp = await fetch(getApiUrl() + "category", { signal: controller.signal });
        if (!resp.ok) throw new Error(`La API ha respondido ${resp.status}`);
    } finally {
        clearTimeout(timer);
    }
}

// Lanza una petición al montar la pantalla y expone su estado:
//   const { data, loading, slow, error, retry } = useRequest(() => eventService.getCategories());
// Los services de shared devuelven undefined cuando fallan: también cuenta como error.
export function useRequest(request) {
    const [state, setState] = useState({ data: null, error: null, loading: true, slow: false });
    const requestRef = useRef(request);
    requestRef.current = request;

    const run = useCallback(async () => {
        setState({ data: null, error: null, loading: true, slow: false });
        const timer = setTimeout(
            () => setState((prev) => (prev.loading ? { ...prev, slow: true } : prev)),
            SLOW_AFTER_MS,
        );
        try {
            const data = await requestRef.current();
            if (data == null) throw new Error("Sin respuesta de la API");
            setState({ data, error: null, loading: false, slow: false });
        } catch (error) {
            setState({ data: null, error: describeError(error), loading: false, slow: false });
        } finally {
            clearTimeout(timer);
        }
    }, []);

    useEffect(() => {
        run();
    }, [run]);

    return { ...state, retry: run };
}
