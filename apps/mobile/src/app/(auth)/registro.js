// Registro (E4-02): mismas validaciones que la web (@desvan/shared/utils)
// y sesión iniciada automáticamente al terminar. Diseño y textos de la web.
import { useRef, useState } from "react";
import { router } from "expo-router";
import {
    PASSWORD_MIN_LENGTH,
    authErrorMessage,
    hasErrors,
    validateRegister,
} from "@desvan/shared/utils";
import { Button, Input } from "../../components/ui";
import { AuthCard, AuthSwitch } from "../../components/AuthCard";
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
        <AuthCard
            icon="cube"
            title="Regístrate"
            subtitle="Presente sus credenciales para acceder a la sala de artefactos."
            onBack={close}
            valueProps
        >
            <FormError message={formError} />

            <Input
                font="authSans"
                label="Username"
                icon="person-outline"
                placeholder="Tu nombre de usuario"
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
                icon="lock-closed"
                placeholder="••••••••"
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

            <Button
                title="Unirse al Desván"
                font="authSansBold"
                uppercase
                iconRight="arrow-forward"
                onPress={submit}
                loading={sending}
            />

            <AuthSwitch question="¿Ya tienes cuenta?" action="Iniciar sesión" onPress={() => router.replace("/login")} />
        </AuthCard>
    );
}
