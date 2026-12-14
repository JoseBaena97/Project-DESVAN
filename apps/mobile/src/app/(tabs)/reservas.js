// Reservas (privada), con el encabezado de la web (account/Reservations.jsx).
// El listado llega en el sprint 5 (E6).
import { images } from "../../lib/images";
import { AuthGate } from "../../components/AuthGate";
import { ComingSoon } from "../../components/ComingSoon";
import { PageHeader, Screen } from "../../components/ui";

export default function Reservations() {
    return (
        <AuthGate
            mascot={images.mascotReservations}
            title="Tus reservas"
            message="Inicia sesión para reservar plaza en rastros y mercadillos."
        >
            <Screen scroll>
                <PageHeader
                    title="Mis reservas"
                    subtitle="Tus próximos planes confirmados."
                    mascot={images.mascotReservations}
                />
                <ComingSoon message="Muy pronto verás aquí tus próximas reservas." />
            </Screen>
        </AuthGate>
    );
}
