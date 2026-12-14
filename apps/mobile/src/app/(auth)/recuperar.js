// Recuperar contraseña (E4-03). Envía el email; el enlace abre la web para
// elegir la nueva contraseña (hasta que existan deep links en el sprint 7).
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { authService } from "@desvan/shared/services";
import { validateEmail } from "@desvan/shared/utils";
import { Button, EmptyState, Input, Screen, Text } from "../../components/ui";
import { FormError } from "../../components/FormError";
import { describeError } from "../../lib/network";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [error, setError] = useState(null);
    const [formError, setFormError] = useState(null);
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);

    const submit = async () => {
        const found = validateEmail(email);
        setError(found);
        setFormError(null);
        if (found) return;

        setSending(true);
        try {
            await authService.forgotPassword(email.trim());
            setSent(true);
        } catch (err) {
            // Sin conexión: aviso de red. Si responde el servidor, su mensaje.
            setFormError(
                err instanceof TypeError
                    ? describeError(err)
                    : err.message || "No se ha podido enviar el correo. Inténtalo de nuevo en un momento.",
            );
        } finally {
            setSending(false);
        }
    };

    if (sent) {
        return (
            <Screen>
                <EmptyState
                    icon="mail-outline"
                    title="Revisa tu correo"
                    message={`Si existe una cuenta con ${email.trim()}, te hemos enviado un enlace para elegir una contraseña nueva. El enlace se abre en la web.`}
                    action={{ label: "Volver a iniciar sesión", icon: "log-in-outline", onPress: () => router.back() }}
                    style={{ flex: 1 }}
                />
            </Screen>
        );
    }

    return (
        <Screen scroll contentStyle={styles.content}>
            <View style={styles.intro}>
                <Text variant="title">¿Olvidaste tu contraseña?</Text>
                <Text variant="caption">
                    Escribe el correo de tu cuenta y te enviaremos un enlace para crear una nueva.
                </Text>
            </View>

            <FormError message={formError} />

            <Input
                label="Correo electrónico"
                icon="mail-outline"
                placeholder="correo@ejemplo.com"
                value={email}
                onChangeText={(value) => {
                    setEmail(value);
                    setError(null);
                }}
                error={error}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="send"
                onSubmitEditing={submit}
            />

            <Button title="Enviar enlace" icon="paper-plane-outline" onPress={submit} loading={sending} />
        </Screen>
    );
}

const styles = StyleSheet.create({
    content: { paddingTop: 8 },
    intro: { gap: 4, marginBottom: 8 },
});
