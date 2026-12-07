// Inicio de sesión. El formulario llega en E4-01 (PR 2 del sprint 3).
import { router } from "expo-router";
import { EmptyState, Screen } from "../../components/ui";

export default function Login() {
    return (
        <Screen>
            <EmptyState
                icon="log-in-outline"
                title="Muy pronto"
                message="Aquí podrás iniciar sesión con tu cuenta de El Desván."
                secondaryAction={{ label: "Crear cuenta", onPress: () => router.push("/registro") }}
                style={{ flex: 1 }}
            />
        </Screen>
    );
}
