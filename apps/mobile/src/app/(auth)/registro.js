// Registro. El formulario llega en E4-02 (PR 2 del sprint 3).
import { EmptyState, Screen } from "../../components/ui";

export default function Register() {
    return (
        <Screen>
            <EmptyState
                icon="person-add-outline"
                title="Muy pronto"
                message="Aquí podrás crear tu cuenta de El Desván."
                style={{ flex: 1 }}
            />
        </Screen>
    );
}
