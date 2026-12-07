// Reservas. El listado llega en el sprint 5 (E6).
import { useStore } from "../../lib/store";
import { LoginPrompt } from "../../components/LoginPrompt";
import { EmptyState, Screen } from "../../components/ui";

export default function Reservations() {
    const { store } = useStore();

    if (!store.auth) {
        return (
            <LoginPrompt
                icon="calendar-outline"
                title="Tus reservas"
                message="Inicia sesión para reservar plaza en rastros y mercadillos."
            />
        );
    }

    return (
        <Screen>
            <EmptyState
                icon="calendar-outline"
                title="Muy pronto"
                message="Aquí verás tus próximas reservas."
                style={{ flex: 1 }}
            />
        </Screen>
    );
}
