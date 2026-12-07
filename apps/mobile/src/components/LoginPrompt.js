// Aviso para las pestañas que necesitan sesión (Favoritos, Reservas, Perfil).
import { router } from "expo-router";
import { EmptyState, Screen } from "./ui";

export function LoginPrompt({ icon, title, message }) {
    return (
        <Screen>
            <EmptyState
                icon={icon}
                title={title}
                message={message}
                action={{ label: "Iniciar sesión", icon: "log-in-outline", onPress: () => router.push("/login") }}
                secondaryAction={{
                    label: "Crear cuenta",
                    icon: "person-add-outline",
                    onPress: () => router.push("/registro"),
                }}
                style={{ flex: 1 }}
            />
        </Screen>
    );
}
