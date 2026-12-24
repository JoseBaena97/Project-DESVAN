// Cliente de Geoapify: autocompletado de direcciones, geocodificación y
// teselas del mapa. Es el único sitio que conoce la API y la clave.
// Clave: VITE_GEOAPIFY_API_KEY (es pública: restríngela a tus dominios
// en myprojects.geoapify.com).

import { searchPlaces } from "@desvan/shared/utils";

const API_KEY = import.meta.env.VITE_GEOAPIFY_API_KEY;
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

// Sugerencias mientras se escribe. Prioriza resultados en España y, si se
// escribe una ciudad o barrio, los de ese sitio (ver packages/shared/src/utils/rankPlaces.js).
export const autocompleteAddress = async (text, { signal } = {}) => {
	if (!API_KEY || !text || text.trim().length < 3) return [];
	const request = async (params, endpoint = "autocomplete") => {
		const query = new URLSearchParams({ lang: "es", format: "json", ...params, apiKey: API_KEY });
		const resp = await fetch(`${API}/${endpoint}?${query}`, { signal });
		if (!resp.ok) throw new Error(`Geoapify ${resp.status}`);
		return (await resp.json()).results || [];
	};
	return (await searchPlaces(text, request, 5)).map(toPlace);
};

// Dirección -> coordenadas. Se guarda en memoria para no repetir la petición.
const geocodeCache = new Map();
export const geocodeAddress = async (text) => {
	if (!API_KEY || !text) return null;
	const key = text.trim().toLowerCase();
	if (geocodeCache.has(key)) return geocodeCache.get(key);
	const params = new URLSearchParams({
		text: text.trim(),
		lang: "es",
		limit: "1",
		format: "json",
		apiKey: API_KEY,
	});
	const resp = await fetch(`${API}/search?${params}`);
	if (!resp.ok) return null;
	const data = await resp.json();
	const place = data.results?.[0] ? toPlace(data.results[0]) : null;
	geocodeCache.set(key, place);
	return place;
};

// Teselas del mapa. Sin clave (p. ej. en local) usa las de OpenStreetMap.
export const tileLayer = (retina) =>
	API_KEY
		? {
			url: `https://maps.geoapify.com/v1/tile/osm-bright/{z}/{x}/{y}${retina ? "@2x" : ""}.png?apiKey=${API_KEY}`,
			attribution:
				'Powered by <a href="https://www.geoapify.com/" target="_blank" rel="noopener">Geoapify</a> | © <a href="https://openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
			maxZoom: 20,
		}
		: {
			url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
			attribution:
				'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
			maxZoom: 19,
		};
