// Explorar: listado de próximos eventos (E5-01).
// FlashList con paginación al llegar al final y pull-to-refresh. Los filtros
// por categoría llegan en E5-02; de momento las categorías solo se muestran.
import { useCallback } from "react";
import { RefreshControl, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { FlashList } from "@shopify/flash-list";
import { colors, spacing } from "@desvan/shared/theme";
import { eventService } from "@desvan/shared/services";
import { Badge, Button, EmptyState, ErrorState, Loader, Text } from "../../components/ui";
import { EventCard } from "../../components/EventCard";
import { SLOW_MESSAGE, useRequest } from "../../lib/network";
import { usePaginatedList } from "../../lib/pagination";

const PAGE_SIZE = 10;

const fetchEvents = (page) => eventService.getEventsList({ page, perPage: PAGE_SIZE });

export default function Explore() {
    const list = usePaginatedList(fetchEvents);
    const categories = useRequest(() => eventService.getCategories());

    const renderItem = useCallback(({ item }) => <EventCard event={item} onPress={openEvent} />, []);

    if (list.loading) return <Loader fullScreen message={list.slow ? SLOW_MESSAGE : "Buscando eventos…"} />;
    if (list.error) return <ErrorState message={list.error} onRetry={list.retry} />;

    return (
        <View style={styles.screen}>
            <FlashList
                data={list.items}
                renderItem={renderItem}
                keyExtractor={keyExtractor}
                ItemSeparatorComponent={Separator}
                contentContainerStyle={styles.content}
                ListHeaderComponent={<Header categories={categories.data?.data ?? []} />}
                ListEmptyComponent={
                    <EmptyState
                        icon="calendar-clear-outline"
                        title="No hay eventos próximos"
                        message="Vuelve pronto: cada semana se publican nuevos rastros y mercadillos."
                    />
                }
                ListFooterComponent={<Footer list={list} />}
                onEndReached={list.loadMore}
                onEndReachedThreshold={0.5}
                refreshControl={
                    <RefreshControl
                        refreshing={list.refreshing}
                        onRefresh={list.refresh}
                        colors={[colors.primary]}
                        tintColor={colors.primary}
                    />
                }
            />
        </View>
    );
}

const keyExtractor = (item) => String(item.id);

const openEvent = (event) => router.push(`/evento/${event.id}`);

function Separator() {
    return <View style={styles.separator} />;
}

function Header({ categories }) {
    return (
        <View style={styles.header}>
            <View style={styles.intro}>
                <Text variant="title">Descubre tesoros</Text>
                <Text variant="caption">Rastros, ferias y mercados cerca de ti.</Text>
            </View>
            {categories.length > 0 && (
                <View style={styles.categories}>
                    {categories.map((category) => (
                        <Badge key={category.id} label={category.name} />
                    ))}
                </View>
            )}
        </View>
    );
}

function Footer({ list }) {
    if (list.loadingMore) return <Loader />;
    if (list.loadMoreError) {
        return (
            <View style={styles.footer}>
                <Text variant="caption" align="center">
                    {list.loadMoreError}
                </Text>
                <Button title="Reintentar" variant="secondary" icon="refresh" onPress={list.retryMore} />
            </View>
        );
    }
    if (!list.hasMore && list.items.length > 0) {
        return (
            <Text variant="small" align="center" style={styles.end}>
                No hay más eventos por ahora.
            </Text>
        );
    }
    return null;
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.md },
    header: { gap: spacing.md, marginBottom: spacing.md },
    intro: { gap: spacing.xxs },
    categories: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
    separator: { height: spacing.md },
    footer: { gap: spacing.sm, paddingVertical: spacing.lg },
    end: { paddingVertical: spacing.lg },
});
