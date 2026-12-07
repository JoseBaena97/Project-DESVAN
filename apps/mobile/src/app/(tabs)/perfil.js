// Perfil (privada): datos básicos del usuario y cerrar sesión.
import { StyleSheet } from "react-native";
import { colors } from "@desvan/shared/theme";
import { useStore } from "../../lib/store";
import { confirmLogout } from "../../lib/auth";
import { AuthGate } from "../../components/AuthGate";
import { Avatar, Badge, Button, Card, Screen, Text } from "../../components/ui";

export default function Profile() {
    return (
        <AuthGate
            icon="person-outline"
            title="Tu cuenta"
            message="Inicia sesión o crea una cuenta para reservar, guardar favoritos y publicar eventos."
        >
            <ProfileContent />
        </AuthGate>
    );
}

function ProfileContent() {
    const { store, dispatch } = useStore();
    const { user } = store;

    return (
        <Screen scroll>
            <Card style={styles.header}>
                <Avatar uri={user.profile_picture_url} name={user.username} size={88} />
                <Text variant="heading" align="center">
                    {user.username}
                </Text>
                {user.email && <Text variant="caption">{user.email}</Text>}
                {user.is_verified && <Badge label="Verificado" variant="success" icon="checkmark-circle" />}
            </Card>

            <Button
                title="Cerrar sesión"
                variant="secondary"
                icon="log-out-outline"
                onPress={() => confirmLogout(dispatch)}
            />

            <Text variant="small" align="center" color={colors.textSubtle}>
                El Desván · versión de desarrollo
            </Text>
        </Screen>
    );
}

const styles = StyleSheet.create({
    header: { alignItems: "center", gap: 8 },
});
