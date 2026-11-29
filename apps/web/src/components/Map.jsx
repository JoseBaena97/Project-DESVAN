import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./Map.css";
import { geocodeAddress, tileLayer } from "../lib/geoapify";

// Mapa interactivo (Leaflet + teselas de Geoapify).
//
// - Un punto: latitude/longitude, o address (se geocodifica si faltan coordenadas).
// - Varios puntos: markers = [{ id, lat, lon, title, subtitle, href }].
//   Al pulsar un pin se abre una ventanita con enlace a `href`.
// - center: "user" pinta el punto central como "tu ubicación" en vez de como evento.

const escapeHtml = (text = "") =>
	String(text).replace(/[&<>"']/g, (c) => ({
		"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
	})[c]);

const eventIcon = L.divIcon({
	className: "desvan-pin",
	html: '<i class="fa-solid fa-location-dot"></i>',
	iconSize: [30, 40],
	iconAnchor: [15, 38],
	popupAnchor: [0, -34],
});

const userIcon = L.divIcon({
	className: "desvan-user-pin",
	html: "<span></span>",
	iconSize: [20, 20],
	iconAnchor: [10, 10],
});

const popupHtml = ({ title, subtitle, href }) =>
	`<div class="desvan-popup">
		<strong>${escapeHtml(title)}</strong>
		${subtitle ? `<span>${escapeHtml(subtitle)}</span>` : ""}
		${href ? `<a href="${escapeHtml(href)}" data-internal-link="true">Ver rastro</a>` : ""}
	</div>`;

export const Map = ({
	address = "",
	latitude = null,
	longitude = null,
	zoom = 15,
	className = "",
	markers = [],
	center = "event",
	title = "",
}) => {
	const containerRef = useRef(null);
	const mapRef = useRef(null);
	const layerRef = useRef(null);
	const navigate = useNavigate();
	const [point, setPoint] = useState(null);
	const [notFound, setNotFound] = useState(false);

	// Punto central: coordenadas recibidas o la dirección geocodificada
	useEffect(() => {
		let cancelled = false;
		setNotFound(false);
		const lat = latitude != null ? Number(latitude) : NaN;
		const lon = longitude != null ? Number(longitude) : NaN;
		if (Number.isFinite(lat) && Number.isFinite(lon)) {
			setPoint({ lat, lon });
		} else if (address) {
			setPoint(null);
			geocodeAddress(address)
				.then((place) => {
					if (cancelled) return;
					if (place) setPoint({ lat: place.lat, lon: place.lon });
					else setNotFound(true);
				})
				.catch(() => !cancelled && setNotFound(true));
		} else {
			setPoint(null);
		}
		return () => { cancelled = true; };
	}, [latitude, longitude, address]);

	// Crear el mapa una sola vez
	useEffect(() => {
		if (!containerRef.current || mapRef.current) return;
		const map = L.map(containerRef.current, { scrollWheelZoom: false });
		const tiles = tileLayer(L.Browser.retina);
		L.tileLayer(tiles.url, { attribution: tiles.attribution, maxZoom: tiles.maxZoom }).addTo(map);
		layerRef.current = L.layerGroup().addTo(map);
		mapRef.current = map;

		// la rueda del ratón solo hace zoom tras hacer clic en el mapa
		map.on("click", () => map.scrollWheelZoom.enable());
		map.on("mouseout", () => map.scrollWheelZoom.disable());

		return () => {
			map.remove();
			mapRef.current = null;
			layerRef.current = null;
		};
	}, [point !== null || markers.length > 0]); // eslint-disable-line react-hooks/exhaustive-deps

	// Pintar los pines y encuadrar
	useEffect(() => {
		const map = mapRef.current;
		const layer = layerRef.current;
		if (!map || !layer) return;
		layer.clearLayers();

		const bounds = [];
		if (point) {
			const marker = L.marker([point.lat, point.lon], {
				icon: center === "user" ? userIcon : eventIcon,
				zIndexOffset: center === "user" ? 1000 : 0,
			}).addTo(layer);
			if (center === "user") marker.bindTooltip("Tu ubicación");
			else if (title || address) {
				marker.bindPopup(popupHtml({ title: title || address, subtitle: title ? address : "" }));
			}
			bounds.push([point.lat, point.lon]);
		}

		markers
			.filter((m) => Number.isFinite(Number(m.lat)) && Number.isFinite(Number(m.lon)))
			.forEach((m) => {
				const lat = Number(m.lat), lon = Number(m.lon);
				L.marker([lat, lon], { icon: eventIcon }).bindPopup(popupHtml(m)).addTo(layer);
				bounds.push([lat, lon]);
			});

		if (bounds.length > 1) map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
		else if (bounds.length === 1) map.setView(bounds[0], zoom);

		// el mapa puede crearse dentro de un contenedor que aún no tenía tamaño
		setTimeout(() => map.invalidateSize(), 0);
	}, [point, markers, center, zoom, title, address]);

	// Los enlaces de las ventanitas navegan sin recargar la página
	const handleClick = (e) => {
		const link = e.target.closest?.("a[data-internal-link]");
		if (link) {
			e.preventDefault();
			navigate(link.getAttribute("href"));
		}
	};

	if (!point && markers.length === 0) {
		return (
			<div className={`map-container ${className}`}>
				<p className="map-empty">
					{notFound || !address ? "No hay ubicación disponible" : "Cargando mapa..."}
				</p>
			</div>
		);
	}

	return (
		<div className={`map-container ${className}`}>
			<div ref={containerRef} className="desvan-map" onClick={handleClick} />
		</div>
	);
};
