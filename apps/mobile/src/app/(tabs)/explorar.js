// Explorar: listado de próximos eventos (E5-01), con el diseño de la web
// ("Rastros para ti", tarjetas y "Descubre más").
// FlashList con paginación al llegar al final y pull-to-refresh, más los
// filtros y el orden de la web (E5-02), que se aplican en la API para que la
// paginación siga funcionando. El mapa llega en E5-04.
import { useCallback, useEffect, useRef, useState } from "react";
import { Image, RefreshControl, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { FlashList } from "@shopify/flash-list";
import { colors, spacing } from "@desvan/shared/theme";
import { eventService } from "@desvan/shared/services";
import { Button, EmptyState, ErrorState, Loader, PageHeader, Text } from "../../components/ui";
import { EventCard } from "../../components/EventCard";
import {
    EMPTY_FILTERS,
    FiltersPanel,
    SortControl,
    activeFilterCount,
} from "../../components/ExploreFilters";
import { images } from "../../lib/images";
import { SLOW_MESSAGE } from "../../lib/network";
import { usePaginatedList } from "../../lib/pagination";
import { useStore } from "../../lib/store";
import { useTabRefresh } from "../../lib/tabRefresh";

const PAGE_SIZE = 10;

export default function Explore() {
    const [filters, setFilters] = useState(EMPTY_FILTERS);
    const [sort, setSort] = useState("hot"); // como la web
    const { categories, tags } = useFilterOptions();
    const filtered = activeFilterCount(filters) > 0;

    const fetchEvents = (page) => eventService.getEventsList({ page, perPage: PAGE_SIZE, ...filters, sort });
    const list = usePaginatedList(fetchEvents, JSON.stringify({ filters, sort }));
    const { store } = useStore();
    const loggedIn = Boolean(store.auth && store.user);
    const listRef = useRef(null);

    // Doble toque en "Explorar": vuelve arriba y recarga, con los mismos filtros
    useTabRefresh("explorar", () => {
        if (list.loading || list.refreshing) return;
        listRef.current?.scrollToOffset({ offset: 0, animated: true });
        if (list.error) list.reload();
        else list.refresh();
    });

    const renderItem = useCallback(
        ({ item }) => <EventCard event={item} onPress={openEvent} showDetails={loggedIn} />,
        [loggedIn],
    );

    if (list.loading) return <Loader fullScreen message={list.slow ? SLOW_MESSAGE : "Buscando rastros…"} />;

    return (
        <View style={styles.screen}>
            <FlashList
                ref={listRef}
                data={list.items}
                extraData={loggedIn}
                renderItem={renderItem}
                keyExtractor={keyExtractor}
                ItemSeparatorComponent={Separator}
                contentContainerStyle={styles.content}
                ListHeaderComponent={
                    <View>
                        <PageHeader title="Rastros para ti" subtitle="Descubre tesoros ocultos." style={styles.header} />
                        <SortControl value={sort} onChange={setSort} />
                        <FiltersPanel filters={filters} onChange={setFilters} categories={categories} tags={tags} />
                    </View>
                }
                ListEmptyComponent={
                    list.replacing ? (
                        <Loader message="Buscando rastros…" />
                    ) : list.error ? (
                        <ErrorState message={list.error} onRetry={list.reload} />
                    ) : filtered ? (
                        <EmptyState
                            icon="search-outline"
                            title="Ningún rastro con estos filtros"
                            message="Prueba con otra fecha o quita alguno de los filtros."
                            action={{ label: "Limpiar filtros", onPress: () => setFilters(EMPTY_FILTERS) }}
                        />
                    ) : (
                        <EmptyState
                            icon="calendar-clear-outline"
                            title="No hay rastros próximos"
                            message="Vuelve pronto: cada semana se publican nuevos rastros y mercadillos."
                        />
                    )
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

// Categorías y etiquetas para el panel de filtros. Si fallan, el panel se
// queda con "Todos" y sin etiquetas: la lista sigue funcionando.
function useFilterOptions() {
    const [options, setOptions] = useState({ categories: [], tags: [] });
    useEffect(() => {
        let alive = true;
        Promise.all([eventService.getCategories(), eventService.getTags()]).then(([cats, tagList]) => {
            if (!alive) return;
            setOptions({
                categories: Array.isArray(cats?.data) ? cats.data : [],
                tags: Array.isArray(tagList) ? tagList : [],
            });
        });
        return () => {
            alive = false;
        };
    }, []);
    return options;
}

const openEvent = (event) => router.push(`/evento/${event.id}`);

function Separator() {
    return <View style={styles.separator} />;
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
    if (list.hasMore) return null;
    return list.items.length > 0 ? <DiscoverCard /> : null;
}

// Tarjeta "Descubre más" del final de la lista, con la mascota (caja05)
function DiscoverCard() {
    return (
        <View style={styles.discover}>
            <Image source={images.mascotDiscover} style={styles.discoverMascot} resizeMode="contain" accessible={false} />
            <Text variant="heading" align="center" style={styles.discoverTitle}>
                Descubre más
            </Text>
            <Text variant="caption" align="center">
                No hay más rastros por ahora. Vuelve pronto: aparecen tesoros escondidos cada semana.
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    content: { paddingHorizontal: spacing.md, paddingTop: spacing.lg, paddingBottom: spacing.xl },
    header: { marginBottom: spacing.lg },
    separator: { height: spacing.lg },
    footer: { gap: spacing.sm, paddingVertical: spacing.lg },
    discover: {
        marginTop: spacing.lg,
        alignItems: "center",
        gap: spacing.xs,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.xl,
        borderRadius: 14,
        backgroundColor: colors.discover,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.07,
        shadowRadius: 12,
        elevation: 2,
    },
    discoverMascot: { width: 110, height: 92, marginBottom: spacing.xs },
    discoverTitle: { fontSize: 26, lineHeight: 32 },
});
