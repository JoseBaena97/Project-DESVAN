// Prepara una foto de la galería para uploadService.uploadImage:
// - La reduce y la comprime en JPEG. Las fotos del móvil pesan varios MB y la
//   API (en Vercel) rechaza peticiones de más de 4,5 MB.
// - La devuelve como File de expo-file-system. El fetch de Expo (SDK 58) no
//   acepta en un FormData el objeto { uri, name, type } de React Native
//   ("Unsupported FormDataPart implementation"), pero sí un File.
import { File } from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";

const MAX_SIDE = 1600; // px del lado mayor; de sobra para la web y la app
const QUALITY = 0.7;

export async function preparePhoto(asset) {
    const context = ImageManipulator.manipulate(asset.uri);
    const { width = 0, height = 0 } = asset;
    if (Math.max(width, height) > MAX_SIDE) {
        context.resize(width >= height ? { width: MAX_SIDE } : { height: MAX_SIDE });
    }
    const image = await context.renderAsync();
    const result = await image.saveAsync({ compress: QUALITY, format: SaveFormat.JPEG });
    return new File(result.uri);
}
