// Tarjeta blanca de esquinas redondeadas y sombra suave, como las de la web.
// Con onPress se puede pulsar.
//   <Card>…</Card>
//   <Card onPress={() => router.push(`/evento/${id}`)}>…</Card>
//   <Card title="Sobre el evento">…</Card>   ← título con la rayita roja
import { Pressable, StyleSheet, View } from "react-native";
import { colors, spacing } from "@desvan/shared/theme";
import { Text } from "./Text";

export function Card({ children, title, onPress, padded = true, style }) {
    const base = [styles.card, padded && styles.padded, style];
    const content = (
        <>
            {title && <CardTitle>{title}</CardTitle>}
            {children}
        </>
    );

    if (!onPress) return <View style={base}>{content}</View>;

    return (
        <Pressable
            onPress={onPress}
            accessibilityRole="button"
            style={({ pressed }) => [...base, pressed && styles.pressed]}
        >
            {content}
        </Pressable>
    );
}

// Título serif con una rayita roja debajo (.card-title de la web)
export function CardTitle({ children }) {
    return (
        <View style={styles.titleWrap}>
            <Text variant="heading" style={styles.title}>
                {children}
            </Text>
            <View style={styles.titleLine} />
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: colors.cardBorder,
        shadowColor: colors.text,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 14,
        elevation: 2,
    },
    padded: { padding: spacing.lg },
    pressed: { opacity: 0.9 },
    titleWrap: { alignSelf: "flex-start", marginBottom: spacing.md },
    title: { fontSize: 24, lineHeight: 30 },
    titleLine: { width: 25, height: 2.5, borderRadius: 2, backgroundColor: colors.primary, marginTop: 2 },
});
