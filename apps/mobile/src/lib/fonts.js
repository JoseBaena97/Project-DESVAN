// Fuentes de marca (fonts de @desvan/shared/theme), las mismas que la web:
//   serif      DM Serif Text  → títulos
//   sans       Space Grotesk  → texto general
//   authSans   Outfit         → login, registro y recuperar contraseña
//   mono       Courier Prime  → detalles "de archivo" (login, perfil)
// En React Native cada peso es una familia distinta, así que el grosor se
// elige con la familia y no con fontWeight (en Android mezclarlos falla).
import { isLoaded } from "expo-font";
import { DMSerifText_400Regular } from "@expo-google-fonts/dm-serif-text/400Regular";
import { SpaceGrotesk_400Regular } from "@expo-google-fonts/space-grotesk/400Regular";
import { SpaceGrotesk_500Medium } from "@expo-google-fonts/space-grotesk/500Medium";
import { SpaceGrotesk_600SemiBold } from "@expo-google-fonts/space-grotesk/600SemiBold";
import { SpaceGrotesk_700Bold } from "@expo-google-fonts/space-grotesk/700Bold";
import { Outfit_400Regular } from "@expo-google-fonts/outfit/400Regular";
import { Outfit_500Medium } from "@expo-google-fonts/outfit/500Medium";
import { Outfit_700Bold } from "@expo-google-fonts/outfit/700Bold";
import { Outfit_800ExtraBold } from "@expo-google-fonts/outfit/800ExtraBold";
import { CourierPrime_400Regular } from "@expo-google-fonts/courier-prime/400Regular";

// Lo que se pasa a useFonts() al arrancar
export const fontAssets = {
    DMSerifText_400Regular,
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_700Bold,
    Outfit_800ExtraBold,
    CourierPrime_400Regular,
};

const families = {
    serif: "DMSerifText_400Regular",
    sans: "SpaceGrotesk_400Regular",
    sansMedium: "SpaceGrotesk_500Medium",
    sansSemibold: "SpaceGrotesk_600SemiBold",
    sansBold: "SpaceGrotesk_700Bold",
    authSans: "Outfit_400Regular",
    authSansMedium: "Outfit_500Medium",
    authSansBold: "Outfit_700Bold",
    authSansBlack: "Outfit_800ExtraBold",
    mono: "CourierPrime_400Regular",
    // El área personal de la web usa Roboto: en Android es la fuente del
    // sistema, así que no hace falta cargarla
    account: null,
};

// Familia lista para un estilo. Si aún no se ha cargado (pantalla de arranque)
// o falló la carga, devuelve undefined y se usa la fuente del sistema.
export function fontFamily(name) {
    const family = families[name];
    return family && isLoaded(family) ? family : undefined;
}
