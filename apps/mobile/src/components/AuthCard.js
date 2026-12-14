// Pantallas de acceso con el diseño de la web (Login.css): tarjeta crema con
// "Volver", icono de caja, título en mayúsculas y, al pie, las tres
// promesas (Seguro, Privado, Personal).
//   <AuthCard icon="cube" title="Iniciar sesión" subtitle="…" onBack={close} valueProps>
//       …formulario…
//   </AuthCard>
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, palette, spacing } from "@desvan/shared/theme";
import { Text } from "./ui";

const VALUE_PROPS = [
    { icon: "shield-half", title: "Seguro", text: "Tus datos siempre protegidos" },
    { icon: "cube", title: "Privado", text: "Solo tú tienes acceso a tus recuerdos" },
    { icon: "heart-outline", title: "Personal", text: "Hecho para guardar lo que más importa" },
];

export function AuthCard({ icon, title, subtitle, onBack, valueProps = false, children }) {
    return (
        <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
            <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
                <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
                    <View style={styles.card}>
                        {onBack && (
                            <Pressable
                                onPress={onBack}
                                hitSlop={8}
                                accessibilityRole="button"
                                style={({ pressed }) => [styles.back, pressed && styles.backPressed]}
                            >
                                <Ionicons name="arrow-back" size={18} color={palette.brown500} />
                                <Text font="authSansMedium" color={palette.brown500} style={styles.backText}>
                                    Volver
                                </Text>
                            </Pressable>
                        )}

                        <View style={styles.brand}>
                            <View style={styles.brandIcon}>
                                <Ionicons name={icon} size={24} color={colors.primary} />
                            </View>
                            <Text font="authSansBlack" style={styles.title} align="center" accessibilityRole="header">
                                {title}
                            </Text>
                            {subtitle ? (
                                <Text font="authSans" color={palette.brown500} style={styles.subtitle} align="center">
                                    {subtitle}
                                </Text>
                            ) : null}
                        </View>

                        <View style={styles.form}>{children}</View>

                        {valueProps && <ValueProps />}
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

// Línea discontinua: en Android un borde discontinuo solo arriba no se pinta,
// así que se recorta un recuadro discontinuo y se deja ver su borde superior.
function DashedLine() {
    return (
        <View style={styles.dashedClip}>
            <View style={styles.dashed} />
        </View>
    );
}

// "o continúa con" en letra de máquina de escribir
export function MonoText({ children, style }) {
    return (
        <Text font="mono" color={palette.brown500} style={[styles.mono, style]} align="center">
            {children}
        </Text>
    );
}

// "¿Eres nuevo? Registrarse" / "¿Ya tienes cuenta? Iniciar sesión"
export function AuthSwitch({ question, action, onPress }) {
    return (
        <Pressable
            onPress={onPress}
            hitSlop={8}
            accessibilityRole="link"
            style={({ pressed }) => [styles.switch, pressed && styles.backPressed]}
        >
            <Ionicons name="person-outline" size={16} color={palette.brown500} />
            <Text font="authSans" color={palette.brown500} style={styles.switchText}>
                {question}
            </Text>
            <Ionicons name="create-outline" size={16} color={colors.primary} />
            <Text font="authSansBold" color={colors.primary} style={styles.switchText}>
                {action}
            </Text>
        </Pressable>
    );
}

function ValueProps() {
    return (
        <View style={styles.values}>
            <DashedLine />
            {VALUE_PROPS.map((item) => (
                <View key={item.title} style={styles.value}>
                    <View style={styles.valueHeader}>
                        <Ionicons name={item.icon} size={15} color={colors.primary} />
                        <Text font="serif" style={styles.valueTitle}>
                            {item.title}
                        </Text>
                    </View>
                    <MonoText style={styles.valueText}>{item.text}</MonoText>
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.authBackground },
    flex: { flex: 1 },
    scroll: { flexGrow: 1, justifyContent: "center", padding: spacing.md },
    card: {
        backgroundColor: colors.authCard,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: "rgba(181, 146, 122, 0.15)",
        paddingHorizontal: 22,
        paddingTop: spacing.lg,
        paddingBottom: spacing.lg,
        shadowColor: colors.text,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.06,
        shadowRadius: 25,
        elevation: 3,
    },
    back: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: 7,
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: 8,
        marginBottom: spacing.lg,
    },
    backPressed: { backgroundColor: "rgba(61, 39, 29, 0.04)" },
    backText: { fontSize: 15 },
    brand: { alignItems: "center", marginBottom: spacing.xl },
    brandIcon: {
        width: 52,
        height: 52,
        borderRadius: 12,
        backgroundColor: colors.cardBorder,
        borderWidth: 1,
        borderStyle: "dashed",
        borderColor: colors.primary,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: spacing.md,
    },
    title: { fontSize: 30, lineHeight: 36, letterSpacing: 0.5, textTransform: "uppercase", color: colors.text },
    subtitle: { fontSize: 15, lineHeight: 21, marginTop: spacing.xs },
    form: { gap: 22 },
    mono: { fontSize: 13, letterSpacing: 0.5 },
    switch: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        alignSelf: "center",
        gap: 6,
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 8,
    },
    switchText: { fontSize: 15 },
    values: { marginTop: spacing.xl, gap: spacing.md },
    dashedClip: { height: 1.5, overflow: "hidden", marginBottom: spacing.xs },
    dashed: { height: 6, borderWidth: 1.5, borderStyle: "dashed", borderColor: colors.borderStrong },
    value: { alignItems: "center", gap: 4 },
    valueHeader: { flexDirection: "row", alignItems: "center", gap: 6 },
    valueTitle: { fontSize: 17, lineHeight: 22 },
    valueText: { fontSize: 12, lineHeight: 16 },
});
