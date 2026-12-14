// "Cómo llegar" (E5-06): abre la app de mapas con el destino del evento.
//   openDirections(event)
// En Android usa un intent geo:, que abre Google Maps (o la app de mapas que
// elija el usuario). Si no hay ninguna, o en iOS, abre Google Maps en la web,
// que a su vez ofrece la app si está instalada.
import { Linking, Platform } from "react-native";

const hasCoordinates = (event) => Number.isFinite(event?.latitude) && Number.isFinite(event?.longitude);

export const canGetDirections = (event) => hasCoordinates(event) || Boolean(event?.exact_address);

function destination(event) {
    return hasCoordinates(event) ? `${event.latitude},${event.longitude}` : event.exact_address;
}

export function googleMapsUrl(event) {
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination(event))}`;
}

function geoUrl(event) {
    // geo:0,0?q=lat,lng(Etiqueta) marca el punto con el nombre del evento
    const label = event.title ? `(${encodeURIComponent(event.title)})` : "";
    const query = hasCoordinates(event) ? `${destination(event)}${label}` : encodeURIComponent(destination(event));
    return `geo:0,0?q=${query}`;
}

export async function openDirections(event) {
    if (!canGetDirections(event)) return;
    if (Platform.OS === "android") {
        try {
            await Linking.openURL(geoUrl(event));
            return;
        } catch {
            // Sin app de mapas: seguimos con la web
        }
    }
    await Linking.openURL(googleMapsUrl(event));
}
