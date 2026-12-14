// Encabezado de página como el de la web: título serif, raya roja y subtítulo.
// Con mascot, la mascota asoma a la derecha (Favoritos, Reservas).
//   <PageHeader title="Rastros para ti" subtitle="Descubre tesoros ocultos." />
//   <PageHeader title="Mis favoritos" subtitle="…" mascot={require("…png")} />
import { Image, StyleSheet, View } from "react-native";
import { colors, spacing } from "@desvan/shared/theme";
import { Text } from "./Text";

export function PageHeader({ title, subtitle, mascot, style }) {
    return (
        <View style={[styles.header, style]}>
            <View style={styles.text}>
                <Text variant="title" accessibilityRole="header">
                    {title}
                </Text>
                <TitleLine />
                {subtitle ? (
                    <Text variant="caption" style={styles.subtitle}>
                        {subtitle}
                    </Text>
                ) : null}
            </View>
            {mascot && <Image source={mascot} style={styles.mascot} resizeMode="contain" accessible={false} />}
        </View>
    );
}

// Raya roja bajo los títulos (.create-event-title-line de la web)
export function TitleLine({ style }) {
    return <View style={[styles.line, style]} />;
}

const styles = StyleSheet.create({
    header: { flexDirection: "row", alignItems: "flex-start", gap: spacing.sm },
    text: { flex: 1 },
    subtitle: { marginTop: 2, fontSize: 15 },
    line: {
        width: 45,
        height: 3,
        borderRadius: 2,
        backgroundColor: colors.primary,
        marginTop: spacing.xs,
        marginBottom: spacing.xs,
    },
    mascot: { width: 84, height: 84, opacity: 0.9 },
});
