// Perfil: datos básicos del usuario y cerrar sesión.
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { authService } from "@desvan/shared/services";
import { colors } from "@desvan/shared/theme";
import { useStore } from "../../lib/store";
import { LoginPrompt } from "../../components/LoginPrompt";
import { Avatar, Badge, Button, Card, Screen, Text } from "../../components/ui";

export default function Profile() {
    const { store, dispatch } = useStore();
    const [leaving, setLeaving] = useState(false);

    if (!store.auth || !store.user) {
        return (
            <LoginPrompt
                icon="person-outline"
                title="Tu cuenta"
                message="Inicia sesión o crea una cuenta para reservar, guardar favoritos y publicar eventos."
            />
        );
    }

    const { user } = store;

    const logout = async () => {
        setLeaving(true);
        await authService.logout(); // borra el token de SecureStore
        dispatch({ type: "logout" });
    };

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

            <View style={styles.actions}>
                <Button
                    title="Cerrar sesión"
                    variant="secondary"
                    icon="log-out-outline"
                    loading={leaving}
                    onPress={logout}
                />
            </View>

            <Text variant="small" align="center" color={colors.textSubtle}>
                El Desván · versión de desarrollo
            </Text>
        </Screen>
    );
}

const styles = StyleSheet.create({
    header: { alignItems: "center", gap: 8 },
    actions: { gap: 12 },
});
