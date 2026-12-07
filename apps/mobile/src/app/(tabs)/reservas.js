// Reservas (privada). El listado llega en el sprint 5 (E6).
import { AuthGate } from "../../components/AuthGate";
import { EmptyState, Screen } from "../../components/ui";

export default function Reservations() {
    return (
        <AuthGate
            icon="calendar-outline"
            title="Tus reservas"
            message="Inicia sesión para reservar plaza en rastros y mercadillos."
        >
            <Screen>
                <EmptyState
                    icon="calendar-outline"
                    title="Muy pronto"
                    message="Aquí verás tus próximas reservas."
                    style={{ flex: 1 }}
                />
            </Screen>
        </AuthGate>
    );
}
