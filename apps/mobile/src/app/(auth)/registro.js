// Registro (E4-02): mismas validaciones que la web (@desvan/shared/utils)
// y sesión iniciada automáticamente al terminar.
import { useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { colors } from "@desvan/shared/theme";
import {
    PASSWORD_MIN_LENGTH,
    authErrorMessage,
    hasErrors,
    validateRegister,
} from "@desvan/shared/utils";
import { Button, Input, Screen, Text } from "../../components/ui";
import { FormError } from "../../components/FormError";
import { register, useCloseAuth } from "../../lib/auth";
import { describeError } from "../../lib/network";
import { useStore } from "../../lib/store";

export default function Register() {
    const { dispatch } = useStore();
    const close = useCloseAuth();
    const emailRef = useRef(null);
    const passwordRef = useRef(null);

    const [form, setForm] = useState({ username: "", email: "", password: "" });
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState(null);
    const [sending, setSending] = useState(false);

    const update = (field) => (value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [field]: undefined }));
    };

    const submit = async () => {
        const found = validateRegister(form);
        setErrors(found);
        setFormError(null);
        if (hasErrors(found)) return;

        setSending(true);
        try {
            await register(dispatch, form);
            close();
        } catch (error) {
            setFormError(authErrorMessage(error, "register") ?? describeError(error));
            setSending(false);
        }
    };

    return (
        <Screen scroll contentStyle={styles.content}>
            <View style={styles.intro}>
                <Text variant="title">Únete a El Desván</Text>
                <Text variant="caption">Descubre rastros y mercadillos, reserva plaza y publica los tuyos.</Text>
            </View>

            <FormError message={formError} />

            <Input
                label="Nombre de usuario"
                icon="person-outline"
                placeholder="Cómo te verán los demás"
                value={form.username}
                onChangeText={update("username")}
                error={errors.username}
                autoCapitalize="none"
                autoComplete="username-new"
                textContentType="username"
                returnKeyType="next"
                onSubmitEditing={() => emailRef.current?.focus()}
                submitBehavior="submit"
            />
            <Input
                ref={emailRef}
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
                placeholder="Elige una contraseña"
                value={form.password}
                onChangeText={update("password")}
                error={errors.password}
                hint={`Mínimo ${PASSWORD_MIN_LENGTH} caracteres.`}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="go"
                onSubmitEditing={submit}
            />

            <Button title="Crear cuenta" icon="person-add-outline" onPress={submit} loading={sending} />

            <View style={styles.footer}>
                <Text variant="caption">¿Ya tienes cuenta?</Text>
                <Pressable onPress={() => router.replace("/login")} hitSlop={8} accessibilityRole="link">
                    <Text variant="label" color={colors.primary}>
                        Iniciar sesión
                    </Text>
                </Pressable>
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    content: { paddingTop: 8 },
    intro: { gap: 4, marginBottom: 8 },
    footer: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 8 },
});
