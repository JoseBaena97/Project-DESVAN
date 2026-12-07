// Favoritos (privada). El listado llega en el sprint 5 (E6).
import { AuthGate } from "../../components/AuthGate";
import { EmptyState, Screen } from "../../components/ui";

export default function Favorites() {
    return (
        <AuthGate
            icon="heart-outline"
            title="Tus favoritos"
            message="Inicia sesión para guardar los eventos que te interesan."
        >
            <Screen>
                <EmptyState
                    icon="heart-outline"
                    title="Muy pronto"
                    message="Aquí verás los eventos que guardes como favoritos."
                    style={{ flex: 1 }}
                />
            </Screen>
        </AuthGate>
    );
}
