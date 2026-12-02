// Pantalla de comprobación de E3-02: la app usa @desvan/shared (services,
// configuración y design tokens) y habla con la API real.
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { eventService } from "@desvan/shared/services";
import { colors, fontSizes, radii, shadows, spacing } from "@desvan/shared/theme";
import { BACKEND_URL } from "../lib/setup";

export default function Home() {
    const [categories, setCategories] = useState(null);
    const [error, setError] = useState(null);

    const load = async () => {
        setError(null);
        setCategories(null);
        const res = await eventService.getCategories();
        if (res?.data) setCategories(res.data);
        else setError("No se ha podido conectar con la API");
    };

    useEffect(() => {
        load();
    }, []);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Categorías</Text>
            <Text style={styles.subtitle}>
                Datos reales desde {BACKEND_URL || "(sin configurar)"}
            </Text>

            {!categories && !error && (
                <ActivityIndicator color={colors.primary} style={styles.loader} />
            )}

            {error && (
                <View style={styles.card}>
                    <Text style={styles.error}>{error}</Text>
                    <Pressable style={styles.button} onPress={load}>
                        <Text style={styles.buttonText}>Reintentar</Text>
                    </Pressable>
                </View>
            )}

            {categories && (
                <FlatList
                    data={categories}
                    keyExtractor={(item) => String(item.id)}
                    contentContainerStyle={{ gap: spacing.sm }}
                    renderItem={({ item }) => (
                        <View style={styles.card}>
                            <Text style={styles.cardText}>{item.name}</Text>
                        </View>
                    )}
                />
            )}
        </View>
    );
}

const { css: _css, ...cardShadow } = shadows.md;

const styles = StyleSheet.create({
    container: { flex: 1, padding: spacing.md, backgroundColor: colors.background },
    title: { fontSize: fontSizes.xxl, fontWeight: "700", color: colors.text },
    subtitle: { fontSize: fontSizes.sm, color: colors.textMuted, marginBottom: spacing.md },
    loader: { marginTop: spacing.xl },
    card: {
        backgroundColor: colors.surface,
        borderRadius: radii.lg,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.md,
        ...cardShadow,
    },
    cardText: { fontSize: fontSizes.md, color: colors.text },
    error: { color: colors.danger, marginBottom: spacing.sm },
    button: {
        alignSelf: "flex-start",
        backgroundColor: colors.primary,
        borderRadius: radii.md,
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.md,
    },
    buttonText: { color: colors.textOnPrimary, fontWeight: "600" },
});
