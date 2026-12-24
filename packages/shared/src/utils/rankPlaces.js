// Reordena las sugerencias de Geoapify para dar prioridad a la ciudad (o
// barrio) que se ha escrito. Geoapify mezcla resultados de pueblos cercanos:
// con "Calle Mayor Madrid" devuelve antes la Calle Mayor de Algete que la de
// Madrid capital. Sin dependencias: lo usan la web y la app (lib/geoapify.js).

// palabras que no cuentan al comparar nombres: "El Rastro" = "Rastro",
// "Plaza de España" = "Plaza España"
const STOPWORDS = new Set(["el", "la", "los", "las", "de", "del", "y"]);

// minúsculas, sin tildes y sin signos: "Málaga," -> "malaga"
export const normalize = (text = "") =>
	String(text)
		.normalize("NFD")
		.replace(/[̀-ͯ]/g, "")
		.toLowerCase()
		.replace(/[^a-z0-9ñ]+/g, " ")
		.trim();

const core = (text) =>
	normalize(text).split(" ").filter((w) => w && !STOPWORDS.has(w)).join(" ");

// ¿Aparece `needle` como palabras completas dentro de `haystack`?
export const containsWords = (haystack, needle) =>
	needle !== "" && ` ${normalize(haystack)} `.includes(` ${normalize(needle)} `);

// Lo escrito sin el nombre del sitio: "plaza mayor madrid" - "madrid"
export const removeWords = (text, words) => {
	const t = normalize(text), w = normalize(words);
	return w ? ` ${t} `.replace(` ${w} `, " ").trim() : t;
};

const placeOf = (query, r) =>
	containsWords(query, r.city) ? normalize(r.city)
		: containsWords(query, r.district) ? normalize(r.district) : "";

// ¿Alguno de los resultados está en una ciudad o barrio escrito en la búsqueda?
export const mentionsPlace = (text, results = []) =>
	results.some((r) => placeOf(text, r) !== "");

/**
 * @param {string} text    lo que ha escrito el usuario
 * @param {Array}  results resultados de Geoapify (format=json)
 * @param {number} limit   cuántos devolver
 */
export const rankPlaces = (text, results = [], limit = 5) => {
	const fullQuery = core(text);

	const scored = results.map((r, index) => {
		const place = placeOf(text, r);
		const rest = core(removeWords(text, place));
		const name = core(r.name || r.street || r.address_line1);
		return {
			r,
			index,
			placeMatch: place !== "",
			exactName: rest !== "" && name === rest,
			startsWith: rest !== "" && name.startsWith(rest),
			exactFull: fullQuery !== "" && name === fullQuery,
			confidence: r.rank?.confidence ?? 0,
		};
	});

	const ordered = scored.some((s) => s.placeMatch)
		// se ha escrito una ciudad o barrio: primero los de ese sitio
		? [...scored].sort((a, b) =>
			(b.placeMatch - a.placeMatch)
			|| (b.exactName - a.exactName)
			|| (b.startsWith - a.startsWith)
			|| (b.confidence - a.confidence)
			|| (a.index - b.index))
		// si no: orden de Geoapify, subiendo los que se llaman exactamente así
		// ("Plaza Mayor de Barajas" para "plaza mayor barajas")
		: [...scored].sort((a, b) => (b.exactFull - a.exactFull) || (a.index - b.index));

	const seen = new Set();
	const unique = [];
	for (const { r } of ordered) {
		const key = normalize(r.formatted);
		if (seen.has(key)) continue;
		seen.add(key);
		unique.push(r);
		if (unique.length === limit) break;
	}
	return unique;
};

// ciudad detectada para cada búsqueda (null = no se ha escrito ciudad)
const cityCache = new Map();

/**
 * Autocompletado con prioridad a la ciudad escrita.
 *
 * 1. Una petición normal (20 candidatos), reordenada con rankPlaces.
 * 2. Si ningún candidato está en una ciudad escrita y hay 3+ palabras
 *    (p. ej. "calle mayor alcala de henares", donde Geoapify solo devuelve
 *    pueblos de alrededor): se detecta la ciudad y se busca dentro de ella.
 *
 * @param {string}   text     lo que ha escrito el usuario
 * @param {Function} request  (params, endpoint = "autocomplete" | "search")
 *                            => Promise<resultados de Geoapify>
 */
export const searchPlaces = async (text, request, limit = 5) => {
	const results = await request({ text: text.trim(), limit: "20", bias: "countrycode:es" });
	if (mentionsPlace(text, results) || normalize(text).split(" ").length < 3) {
		return rankPlaces(text, results, limit);
	}

	const cacheKey = normalize(text);
	let city = cityCache.get(cacheKey);
	if (city === undefined) {
		const cities = await request({ text: text.trim(), type: "city", limit: "3", filter: "countrycode:es" });
		// solo vale si el nombre de la ciudad está escrito de verdad
		city = cities.find((c) => c.bbox && containsWords(text, c.city || c.name)) || null;
		cityCache.set(cacheKey, city);
	}
	if (!city) return rankPlaces(text, results, limit);

	const rest = removeWords(text, city.city || city.name);
	if (rest.length < 3) return rankPlaces(text, results, limit);
	// dentro de la ciudad se usa la búsqueda normal: es más flexible que el
	// autocompletado ("calle cervantes" encuentra "Calle Miguel de Cervantes")
	const { lon1, lat1, lon2, lat2 } = city.bbox;
	const inCity = await request({
		text: rest,
		limit: "10",
		filter: `rect:${lon1},${lat1},${lon2},${lat2}`,
		bias: `proximity:${city.lon},${city.lat}`,
	}, "search");
	return inCity.length ? rankPlaces(text, inCity, limit) : rankPlaces(text, results, limit);
};
