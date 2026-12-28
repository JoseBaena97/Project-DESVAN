// Inicio de sesión (E4-01): JWT guardado en SecureStore, sesión persistente.
// Mismo diseño y textos que el login de la web.
// Si la cuenta estaba pendiente de eliminarse (30 días de plazo), entrar la
// recupera: se avisa con un modal antes de cerrar la pantalla.
import { useRef, useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { palette } from "@desvan/shared/theme";
import { authErrorMessage, hasErrors, validateLogin } from "@desvan/shared/utils";
import { Button, Input, Text } from "../../components/ui";
import { AuthCard, AuthSwitch, MonoText } from "../../components/AuthCard";
import { ConfirmModal } from "../../components/ConfirmModal";
import { FormError } from "../../components/FormError";
import { login, useCloseAuth } from "../../lib/auth";
import { describeError } from "../../lib/network";
import { useStore } from "../../lib/store";

export default function Login() {
    const { dispatch } = useStore();
    const close = useCloseAuth();
    const passwordRef = useRef(null);

    const [form, setForm] = useState({ email: "", password: "" });
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState(null);
    const [sending, setSending] = useState(false);
    const [restored, setRestored] = useState(false);

    const update = (field) => (value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [field]: undefined }));
    };

    const submit = async () => {
        const found = validateLogin(form);
        setErrors(found);
        setFormError(null);
        if (hasErrors(found)) return;

        setSending(true);
        try {
            const result = await login(dispatch, form);
            if (result.restored) setRestored(true);
            else close();
        } catch (error) {
            setFormError(authErrorMessage(error, "login") ?? describeError(error));
            setSending(false);
        }
    };

    return (
        <AuthCard
            icon="cube"
            title="Iniciar sesión"
            subtitle="Presente sus credenciales para acceder a la sala de artefactos."
            onBack={close}
            valueProps
        >
            <FormError message={formError} />

            <Input
                font="authSans"
                label="Email"
                icon="mail-outline"
                placeholder="correo@ejemplo.com"
                value={form.email}
                onChangeText={update("email")}
                error={errors.email}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
                submitBehavior="submit"
            />
            <Input
                ref={passwordRef}
                font="authSans"
                label="Contraseña"
                labelRight={
                    <Pressable onPress={() => router.push("/recuperar")} hitSlop={8} accessibilityRole="link">
                        <Text font="authSansMedium" color={palette.brown500} style={styles.forgot}>
                            ¿Olvidaste tu contraseña?
                        </Text>
                    </Pressable>
                }
                icon="lock-closed"
                placeholder="••••••••"
                value={form.password}
                onChangeText={update("password")}
                error={errors.password}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="current-password"
                textContentType="password"
                returnKeyType="go"
                onSubmitEditing={submit}
            />

            <Button
                title="Entrar al Desván"
                font="authSansBold"
                uppercase
                iconRight="arrow-forward"
                onPress={submit}
                loading={sending}
            />

            <MonoText>o continúa con</MonoText>
            <AuthSwitch question="¿Eres nuevo?" action="Registrarse" onPress={() => router.replace("/registro")} />

            <ConfirmModal
                visible={restored}
                icon="checkmark-circle"
                title="¡Cuenta recuperada!"
                message="Habías pedido eliminar tu cuenta. Al volver a entrar la hemos recuperado y ya no se borrará. Los eventos que se cancelaron siguen cancelados."
                confirmLabel="Entendido"
                onClose={() => {
                    setRestored(false);
                    close();
                }}
            />
        </AuthCard>
    );
}

const styles = StyleSheet.create({
    forgot: { fontSize: 13, textDecorationLine: "underline" },
});
