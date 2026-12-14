// "Crear evento" (botón de la cabecera). El formulario aún no está en la app:
// de momento, el encabezado de la web y un aviso de próximamente.
import { ScrollView, StyleSheet } from "react-native";
import { spacing } from "@desvan/shared/theme";
import { PageHeader } from "../components/ui";
import { AuthGate } from "../components/AuthGate";
import { ComingSoon } from "../components/ComingSoon";

export default function CreateEvent() {
    return (
        <AuthGate
            icon="megaphone-outline"
            title="Crea tu evento"
            message="Inicia sesión para publicar tu rastro, feria o mercado."
        >
            <ScrollView contentContainerStyle={styles.content}>
                <PageHeader
                    title="Crea tu evento"
                    subtitle="Comparte tu rastro, feria o mercado con la comunidad de Desván."
                    style={styles.header}
                />
                <ComingSoon message="Muy pronto podrás publicar tus eventos desde la app. Mientras tanto, puedes crearlos en la web." />
            </ScrollView>
        </AuthGate>
    );
}

const styles = StyleSheet.create({
    content: { padding: spacing.md, paddingBottom: spacing.xl },
    header: { marginBottom: spacing.lg },
});
