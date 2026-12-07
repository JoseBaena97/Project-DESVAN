// Fuentes de marca (fonts.serif y fonts.sans de @desvan/shared/theme).
// En React Native cada peso es una familia distinta, así que el grosor se
// elige con la familia y no con fontWeight (en Android mezclarlos falla).
import { isLoaded } from "expo-font";
import { DMSerifText_400Regular } from "@expo-google-fonts/dm-serif-text/400Regular";
import { SpaceGrotesk_400Regular } from "@expo-google-fonts/space-grotesk/400Regular";
import { SpaceGrotesk_500Medium } from "@expo-google-fonts/space-grotesk/500Medium";
import { SpaceGrotesk_600SemiBold } from "@expo-google-fonts/space-grotesk/600SemiBold";
import { SpaceGrotesk_700Bold } from "@expo-google-fonts/space-grotesk/700Bold";

// Lo que se pasa a useFonts() al arrancar
export const fontAssets = {
    DMSerifText_400Regular,
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
};

const families = {
    serif: "DMSerifText_400Regular", // DM Serif Text
    sans: "SpaceGrotesk_400Regular", // Space Grotesk
    sansMedium: "SpaceGrotesk_500Medium",
    sansSemibold: "SpaceGrotesk_600SemiBold",
    sansBold: "SpaceGrotesk_700Bold",
};

// Familia lista para un estilo. Si aún no se ha cargado (pantalla de arranque)
// o falló la carga, devuelve undefined y se usa la fuente del sistema.
export function fontFamily(name) {
    const family = families[name];
    return family && isLoaded(family) ? family : undefined;
}
