// Campo de texto con etiqueta, icono y error, como los formularios de la web.
//   <Input label="Email" icon="mail-outline" value={email} onChangeText={setEmail}
//          keyboardType="email-address" error={errors.email} />
//   <Input label="Contraseña" secureTextEntry … />   ← añade el botón de ver/ocultar
//   <Input label="Contraseña" labelRight={<Enlace />} … />  ← algo junto a la etiqueta
//   <Input font="authSans" … />   ← familia de la fuente (ver lib/fonts.js)
import { useState } from "react";
import { Platform, Pressable, StyleSheet, TextInput, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, spacing } from "@desvan/shared/theme";
import { fontFamily } from "../../lib/fonts";
import { Text } from "./Text";

export function Input({
    label,
    labelRight,
    icon,
    error,
    hint,
    font = "sans",
    secureTextEntry,
    style,
    ref,
    onFocus,
    onBlur,
    ...props
}) {
    const [focused, setFocused] = useState(false);
    const [hidden, setHidden] = useState(Boolean(secureTextEntry));

    const borderColor = error ? colors.danger : focused ? colors.borderFocus : colors.borderStrong;
    const boldFont = font === "authSans" ? "authSansBold" : "sansBold";

    return (
        <View style={[styles.wrapper, style]}>
            {(label || labelRight) && (
                <View style={styles.labelRow}>
                    {label && (
                        <Text font={boldFont} style={styles.label}>
                            {label}
                        </Text>
                    )}
                    {labelRight}
                </View>
            )}

            <View style={[styles.field, { borderColor }, focused && styles.focused]}>
                {icon && <Ionicons name={icon} size={19} color={colors.iconMuted} />}
                <TextInput
                    ref={ref}
                    style={[styles.input, { fontFamily: fontFamily(font) }]}
                    placeholderTextColor={colors.placeholder}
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
                            color={colors.iconMuted}
                        />
                    </Pressable>
                )}
            </View>

            {error ? (
                <Text variant="small" font={font} color={colors.danger}>
                    {error}
                </Text>
            ) : hint ? (
                <Text variant="small" font={font}>
                    {hint}
                </Text>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: { gap: 7 },
    labelRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.xs },
    label: { fontSize: 12, letterSpacing: 0.8, textTransform: "uppercase", color: colors.text },
    field: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm,
        minHeight: 54,
        paddingHorizontal: 14,
        backgroundColor: colors.surface,
        borderWidth: 1.5,
        borderRadius: 12,
    },
    // Brillo al enfocar solo en iOS (sombra). En Android NO se usa elevation:
    // cambiarla al enfocar recrea la vista nativa, el campo pierde el foco y
    // el teclado se cierra nada más abrirse. Allí basta el color del borde.
    focused: Platform.select({
        ios: {
            shadowColor: colors.borderFocus,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.3,
            shadowRadius: 6,
        },
        default: {},
    }),
    input: {
        flex: 1,
        paddingVertical: spacing.sm,
        fontSize: 15,
        color: colors.text,
    },
});
