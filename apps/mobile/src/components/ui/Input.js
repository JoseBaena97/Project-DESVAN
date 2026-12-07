// Campo de texto con etiqueta, icono y error.
//   <Input label="Email" icon="mail-outline" value={email} onChangeText={setEmail}
//          keyboardType="email-address" error={errors.email} />
//   <Input label="Contraseña" secureTextEntry … />   ← añade el botón de ver/ocultar
import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, fontSizes, radii, spacing } from "@desvan/shared/theme";
import { fontFamily } from "../../lib/fonts";
import { Text } from "./Text";

export function Input({ label, icon, error, hint, secureTextEntry, style, ref, onFocus, onBlur, ...props }) {
    const [focused, setFocused] = useState(false);
    const [hidden, setHidden] = useState(Boolean(secureTextEntry));

    const borderColor = error ? colors.danger : focused ? colors.borderFocus : colors.borderStrong;

    return (
        <View style={[styles.wrapper, style]}>
            {label && <Text variant="label">{label}</Text>}

            <View style={[styles.field, { borderColor }]}>
                {icon && <Ionicons name={icon} size={20} color={colors.textSubtle} />}
                <TextInput
                    ref={ref}
                    style={[styles.input, { fontFamily: fontFamily("sans") }]}
                    placeholderTextColor={colors.textSubtle}
                    secureTextEntry={hidden}
                    onFocus={(e) => {
                        setFocused(true);
                        onFocus?.(e);
                    }}
                    onBlur={(e) => {
                        setFocused(false);
                        onBlur?.(e);
                    }}
                    accessibilityLabel={label}
                    {...props}
                />
                {secureTextEntry && (
                    <Pressable
                        onPress={() => setHidden((h) => !h)}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel={hidden ? "Mostrar contraseña" : "Ocultar contraseña"}
                    >
                        <Ionicons
                            name={hidden ? "eye-outline" : "eye-off-outline"}
                            size={20}
                            color={colors.textSubtle}
                        />
                    </Pressable>
                )}
            </View>

            {error ? (
                <Text variant="small" color={colors.danger}>
                    {error}
                </Text>
            ) : hint ? (
                <Text variant="small">{hint}</Text>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: { gap: spacing.xxs },
    field: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.xs,
        minHeight: 48,
        paddingHorizontal: spacing.sm,
        backgroundColor: colors.surface,
        borderWidth: 1.5,
        borderRadius: radii.md,
    },
    input: {
        flex: 1,
        paddingVertical: spacing.xs,
        fontSize: fontSizes.md,
        color: colors.text,
    },
});
