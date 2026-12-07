// Inicio de sesión (E4-01): JWT guardado en SecureStore, sesión persistente.
import { useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { colors } from "@desvan/shared/theme";
import { authErrorMessage, hasErrors, validateLogin } from "@desvan/shared/utils";
import { Button, Input, Screen, Text } from "../../components/ui";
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
            await login(dispatch, form);
            close();
        } catch (error) {
            setFormError(authErrorMessage(error, "login") ?? describeError(error));
            setSending(false);
        }
    };

    return (
        <Screen scroll contentStyle={styles.content}>
            <View style={styles.intro}>
                <Text variant="title">Bienvenido de nuevo</Text>
                <Text variant="caption">Entra para reservar, guardar favoritos y publicar tus eventos.</Text>
            </View>

            <FormError message={formError} />

            <Input
                label="Correo electrónico"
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
                label="Contraseña"
                icon="lock-closed-outline"
                placeholder="Tu contraseña"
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

            <Pressable
                onPress={() => router.push("/recuperar")}
                style={styles.forgot}
                hitSlop={8}
                accessibilityRole="link"
            >
                <Text variant="label" color={colors.primary}>
                    ¿Olvidaste tu contraseña?
                </Text>
            </Pressable>

            <Button title="Entrar" icon="log-in-outline" onPress={submit} loading={sending} />

            <View style={styles.footer}>
                <Text variant="caption">¿No tienes cuenta?</Text>
                <Pressable onPress={() => router.replace("/registro")} hitSlop={8} accessibilityRole="link">
                    <Text variant="label" color={colors.primary}>
                        Crear cuenta
                    </Text>
                </Pressable>
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    content: { paddingTop: 8 },
    intro: { gap: 4, marginBottom: 8 },
    forgot: { alignSelf: "flex-end" },
    footer: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 8 },
});
