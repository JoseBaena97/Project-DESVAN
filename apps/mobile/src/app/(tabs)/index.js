// Explorar. El listado de eventos llega en E5-01; de momento muestra las
// categorías reales de la API para comprobar la conexión.
import { StyleSheet, View } from "react-native";
import { eventService } from "@desvan/shared/services";
import { Badge, EmptyState, ErrorState, Loader, Screen, Text } from "../../components/ui";
import { SLOW_MESSAGE, useRequest } from "../../lib/network";

export default function Explore() {
    const { data, loading, slow, error, retry } = useRequest(() => eventService.getCategories());

    if (loading) return <Loader fullScreen message={slow ? SLOW_MESSAGE : "Cargando…"} />;
    if (error) return <ErrorState message={error} onRetry={retry} />;

    const categories = data?.data ?? [];

    return (
        <Screen scroll>
            <View style={styles.intro}>
                <Text variant="title">Descubre tesoros</Text>
                <Text variant="caption">Rastros, ferias y mercados cerca de ti.</Text>
            </View>

            <View style={styles.categories}>
                {categories.map((category) => (
                    <Badge key={category.id} label={category.name} />
                ))}
            </View>

            <EmptyState
                icon="map-outline"
                title="Muy pronto, los eventos"
                message="Aquí verás los rastros y mercadillos que se celebran cerca de ti."
            />
        </Screen>
    );
}

const styles = StyleSheet.create({
    intro: { gap: 4 },
    categories: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});
