// Recuperar contraseña (E4-03). Envía el email; el enlace abre la web para
// elegir la nueva contraseña (hasta que existan deep links en el sprint 7).
// Diseño y textos de la web (ForgotPassword.jsx).
import { useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { colors } from "@desvan/shared/theme";
import { authService } from "@desvan/shared/services";
import { validateEmail } from "@desvan/shared/utils";
import { Button, Input, Text } from "../../components/ui";
import { AuthCard } from "../../components/AuthCard";
import { FormError } from "../../components/FormError";
import { describeError } from "../../lib/network";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [error, setError] = useState(null);
    const [formError, setFormError] = useState(null);
    const [sent, setSent] = useState(null);
    const [sending, setSending] = useState(false);

    const submit = async () => {
        const found = validateEmail(email);
        setError(found);
        setFormError(null);
        setSent(null);
        if (found) return;

        setSending(true);
        try {
            await authService.forgotPassword(email.trim());
            setSent(
                `Si existe una cuenta con ${email.trim()}, te hemos enviado un enlace para elegir una contraseña nueva. El enlace se abre en la web.`,
            );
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

    return (
        <AuthCard
            icon="mail-open"
            title="Recuperar contraseña"
            subtitle="Ingresa tu email para recibir el enlace de restablecimiento."
            onBack={() => router.back()}
        >
            <FormError message={sent} tone="success" />
            <FormError message={formError} />

            <Input
                font="authSans"
                label="Email"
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

            <Button title="Enviar enlace" font="authSansBold" onPress={submit} loading={sending} />

            <Pressable onPress={() => router.back()} hitSlop={8} accessibilityRole="link" style={styles.back}>
                <Text font="authSansBold" color={colors.primary} style={styles.backText}>
                    Volver a iniciar sesión
                </Text>
            </Pressable>
        </AuthCard>
    );
}

const styles = StyleSheet.create({
    back: { alignSelf: "center" },
    backText: { fontSize: 15 },
});
