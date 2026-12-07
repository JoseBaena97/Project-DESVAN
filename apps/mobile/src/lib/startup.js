// Arranque de la app (E3-06): fuentes de marca, comprobar que la API responde
// y recuperar la sesión guardada. Mientras tanto se muestra la pantalla de carga.
import { useCallback, useEffect, useState } from "react";
import { useFonts } from "expo-font";
import { restoreSession } from "@desvan/shared/store";
import { fontAssets } from "./fonts";
import { describeError, pingApi, SLOW_AFTER_MS } from "./network";

export function useStartup(dispatch) {
    const [fontsLoaded, fontError] = useFonts(fontAssets);
    const [status, setStatus] = useState("loading"); // loading | error | ready
    const [slow, setSlow] = useState(false);
    const [error, setError] = useState(null);

    const start = useCallback(async () => {
        setStatus("loading");
        setSlow(false);
        setError(null);
        const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
        try {
            await pingApi();
            await restoreSession(dispatch);
            setStatus("ready");
        } catch (err) {
            setError(describeError(err));
            setStatus("error");
        } finally {
            clearTimeout(timer);
        }
    }, [dispatch]);

    useEffect(() => {
        start();
    }, [start]);

    // Si las fuentes fallan se sigue con las del sistema (fontFamily() lo gestiona)
    const fontsReady = fontsLoaded || Boolean(fontError);
    const current = status === "ready" && !fontsReady ? "loading" : status;

    return { status: current, slow, error, retry: start };
}
