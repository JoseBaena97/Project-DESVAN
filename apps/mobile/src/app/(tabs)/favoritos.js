// Favoritos (privada), con el encabezado de la web (account/Favorites.jsx).
// El listado llega en el sprint 5 (E6).
import { images } from "../../lib/images";
import { AuthGate } from "../../components/AuthGate";
import { ComingSoon } from "../../components/ComingSoon";
import { PageHeader, Screen } from "../../components/ui";

export default function Favorites() {
    return (
        <AuthGate
            mascot={images.mascotFavorites}
            title="Tus favoritos"
            message="Inicia sesión para guardar los eventos que te interesan."
        >
            <Screen scroll>
                <PageHeader title="Mis favoritos" subtitle="Cosas que te guiñaron el ojo." mascot={images.mascotFavorites} />
                <ComingSoon message="Muy pronto verás aquí los rastros que guardes como favoritos." />
            </Screen>
        </AuthGate>
    );
}
