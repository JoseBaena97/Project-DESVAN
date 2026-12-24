// Autocompletado de direcciones con Geoapify, como en la web
// (apps/web/src/lib/geoapify.js). El orden de los resultados lo decide
// searchPlaces, compartido con la web.
// Clave: EXPO_PUBLIC_GEOAPIFY_API_KEY, la misma que VITE_GEOAPIFY_API_KEY de
// la web (es pública). Sin clave, el campo de dirección es un campo normal.
import { searchPlaces } from "@desvan/shared/utils";

const API_KEY = process.env.EXPO_PUBLIC_GEOAPIFY_API_KEY;
const API = "https://api.geoapify.com/v1/geocode";

export const hasGeoapifyKey = Boolean(API_KEY);

const toPlace = (r) => ({
    address: r.formatted,
    line1: r.address_line1,
    line2: r.address_line2,
    lat: r.lat,
    lon: r.lon,
    id: r.place_id,
});

// URLSearchParams en React Native no está completo: la query se monta a mano
const toQuery = (params) =>
    Object.entries(params)
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
        .join("&");

export async function autocompleteAddress(text, { signal } = {}) {
    if (!API_KEY || !text || text.trim().length < 3) return [];
    const request = async (params, endpoint = "autocomplete") => {
        const query = toQuery({ lang: "es", format: "json", ...params, apiKey: API_KEY });
        const resp = await fetch(`${API}/${endpoint}?${query}`, { signal });
        if (!resp.ok) throw new Error(`Geoapify ${resp.status}`);
        return (await resp.json()).results || [];
    };
    return (await searchPlaces(text, request, 5)).map(toPlace);
}
