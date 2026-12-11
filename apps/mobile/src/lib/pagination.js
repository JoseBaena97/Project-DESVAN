// Listas paginadas con carga inicial, pull-to-refresh y "cargar más" (E5-01).
//
//   const list = usePaginatedList((page) => eventService.getEventsList({ page }));
//   <FlashList
//       data={list.items}
//       refreshing={list.refreshing}
//       onRefresh={list.refresh}
//       onEndReached={list.loadMore}
//   />
//
// fetchPage(page) debe devolver { data: [...], has_more: boolean }.
import { useCallback, useEffect, useRef, useState } from "react";
import { SLOW_AFTER_MS, describeError } from "./network";

const initialState = {
    items: [],
    page: 0,
    hasMore: true,
    loading: true, // primera carga (pantalla completa)
    slow: false,
    error: null, // error de la primera carga
    refreshing: false,
    loadingMore: false,
    loadMoreError: null, // error al pedir la página siguiente (se muestra al pie)
};

// Añade los nuevos sin repetir: si se publica un evento entre página y
// página, el desplazamiento cambia y alguno podría llegar dos veces.
function appendUnique(items, next) {
    const seen = new Set(items.map((item) => item.id));
    return [...items, ...next.filter((item) => !seen.has(item.id))];
}

export function usePaginatedList(fetchPage) {
    const [state, setState] = useState(initialState);
    const fetchRef = useRef(fetchPage);
    fetchRef.current = fetchPage;
    // Último estado renderizado, para decidir en loadMore sin esperar a React
    const stateRef = useRef(state);
    stateRef.current = state;
    // Evita peticiones solapadas y respuestas que llegan tarde tras un refresh
    const busy = useRef(false);
    const generation = useRef(0);

    const loadFirstPage = useCallback(async (mode) => {
        const current = ++generation.current;
        busy.current = true;
        setState((prev) =>
            mode === "refresh"
                ? { ...prev, refreshing: true, loadMoreError: null }
                : { ...initialState },
        );
        const timer =
            mode === "refresh"
                ? null
                : setTimeout(
                      () => setState((prev) => (prev.loading ? { ...prev, slow: true } : prev)),
                      SLOW_AFTER_MS,
                  );

        try {
            const result = await fetchRef.current(1);
            if (current !== generation.current) return;
            setState({
                ...initialState,
                items: result?.data ?? [],
                page: 1,
                hasMore: Boolean(result?.has_more),
                loading: false,
            });
        } catch (error) {
            if (current !== generation.current) return;
            setState((prev) =>
                mode === "refresh"
                    ? // Al refrescar se conserva lo que ya había y se avisa al pie
                      { ...prev, refreshing: false, loadMoreError: describeError(error) }
                    : { ...initialState, loading: false, error: describeError(error) },
            );
        } finally {
            if (timer) clearTimeout(timer);
            if (current === generation.current) busy.current = false;
        }
    }, []);

    const loadMore = useCallback(async ({ force = false } = {}) => {
        const prev = stateRef.current;
        if (busy.current || !prev.hasMore || prev.loading || prev.error) return;
        // Tras un fallo no se reintenta solo al hacer scroll: hay que pulsar "Reintentar"
        if (prev.loadMoreError && !force) return;

        const next = prev.page + 1;
        const current = generation.current;
        busy.current = true;
        setState((s) => ({ ...s, loadingMore: true, loadMoreError: null }));
        try {
            const result = await fetchRef.current(next);
            if (current !== generation.current) return;
            setState((s) => ({
                ...s,
                items: appendUnique(s.items, result?.data ?? []),
                page: next,
                hasMore: Boolean(result?.has_more),
                loadingMore: false,
            }));
        } catch (error) {
            if (current !== generation.current) return;
            setState((s) => ({ ...s, loadingMore: false, loadMoreError: describeError(error) }));
        } finally {
            if (current === generation.current) busy.current = false;
        }
    }, []);

    const retryMore = useCallback(() => loadMore({ force: true }), [loadMore]);

    useEffect(() => {
        loadFirstPage("initial");
    }, [loadFirstPage]);

    return {
        ...state,
        refresh: useCallback(() => loadFirstPage("refresh"), [loadFirstPage]),
        retry: useCallback(() => loadFirstPage("initial"), [loadFirstPage]),
        loadMore,
        retryMore,
    };
}
