// Favoritos. El listado llega en el sprint 5 (E6).
import { useStore } from "../../lib/store";
import { LoginPrompt } from "../../components/LoginPrompt";
import { EmptyState, Screen } from "../../components/ui";

export default function Favorites() {
    const { store } = useStore();

    if (!store.auth) {
        return (
            <LoginPrompt
                icon="heart-outline"
                title="Tus favoritos"
                message="Inicia sesión para guardar los eventos que te interesan."
            />
        );
    }

    return (
        <Screen>
            <EmptyState
                icon="heart-outline"
                title="Muy pronto"
                message="Aquí verás los eventos que guardes como favoritos."
                style={{ flex: 1 }}
            />
        </Screen>
    );
}
