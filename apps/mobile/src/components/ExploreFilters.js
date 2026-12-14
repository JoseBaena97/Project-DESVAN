// Filtros y orden de Explorar, como en la web (E5-02):
//   <SortControl value={sort} onChange={setSort} />          "Ordenar por: Hot 🔥 ▾"
//   <FiltersPanel filters={filters} onChange={setFilters} …/> panel plegable
// En la web el panel es la barra lateral; en pantallas estrechas se pliega
// igual que aquí, con "Filtros / Refina tu búsqueda" y una flecha.
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, spacing } from "@desvan/shared/theme";
import { Text } from "./ui";

export const DATE_OPTIONS = [
    { value: "", label: "Cualquier fecha" },
    { value: "hoy", label: "Hoy" },
    { value: "finde", label: "Este fin de semana" },
    { value: "semana", label: "Esta semana" },
    { value: "mes", label: "Este mes" },
];

export const SORT_OPTIONS = [
    { value: "hot", label: "Hot 🔥" },
    { value: "novedades", label: "Novedades" },
    { value: "activos", label: "Activos ahora" },
    { value: "valorados", label: "Mejor valorados" },
];

export const EMPTY_FILTERS = { category: null, tags: [], date: "" };

export function activeFilterCount(filters) {
    return (filters.category ? 1 : 0) + filters.tags.length + (filters.date ? 1 : 0);
}

// ── Ordenar por ──
export function SortControl({ value, onChange }) {
    const [open, setOpen] = useState(false);
    const current = SORT_OPTIONS.find((o) => o.value === value) ?? SORT_OPTIONS[0];

    return (
        <View style={styles.sort}>
            <View style={styles.sortRow}>
                <Text style={styles.sortLabel}>Ordenar por: </Text>
                <Pressable
                    onPress={() => setOpen((o) => !o)}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: open }}
                    style={styles.sortTrigger}
                >
                    <Text font="sansSemibold" color={colors.primary} style={styles.sortValue}>
                        {current.label}
                    </Text>
                    <Ionicons name={open ? "chevron-up" : "chevron-down"} size={13} color={colors.primary} />
                </Pressable>
            </View>
            {open && (
                <View style={styles.sortPanel}>
                    {SORT_OPTIONS.map((opt) => {
                        const active = opt.value === current.value;
                        return (
                            <Pressable
                                key={opt.value}
                                onPress={() => {
                                    onChange(opt.value);
                                    setOpen(false);
                                }}
                                accessibilityRole="button"
                                accessibilityState={{ selected: active }}
                                style={({ pressed }) => [
                                    styles.sortOption,
                                    active && styles.sortOptionActive,
                                    pressed && !active && styles.pressed,
                                ]}
                            >
                                <Text
                                    font={active ? "sansBold" : "sans"}
                                    color={active ? colors.primary : colors.textSoft}
                                    style={styles.optionText}
                                >
                                    {opt.label}
                                </Text>
                            </Pressable>
                        );
                    })}
                </View>
            )}
        </View>
    );
}

// ── Panel de filtros ──
export function FiltersPanel({ filters, onChange, categories, tags }) {
    const [open, setOpen] = useState(false);
    const count = activeFilterCount(filters);
    const set = (patch) => onChange({ ...filters, ...patch });
    const toggleTag = (id) =>
        set({ tags: filters.tags.includes(id) ? filters.tags.filter((t) => t !== id) : [...filters.tags, id] });

    return (
        <View style={styles.panel}>
            <Pressable
                onPress={() => setOpen((o) => !o)}
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                style={styles.panelHeader}
            >
                <View style={styles.panelHeaderText}>
                    <Text font="sansBold" style={styles.heading}>
                        Filtros{count > 0 ? ` · ${count}` : ""}
                    </Text>
                    <Text color={colors.textSubtle} style={styles.sub}>
                        Refina tu búsqueda
                    </Text>
                </View>
                <Ionicons name={open ? "chevron-up" : "chevron-down"} size={16} color={colors.text} />
            </Pressable>

            {open && (
                <View>
                    <View style={styles.hr} />

                    <Block icon="storefront" title="Tipo de evento">
                        <OptionItem label="Todos" active={!filters.category} onPress={() => set({ category: null })} />
                        {categories.map((cat) => (
                            <OptionItem
                                key={cat.id}
                                label={cat.name}
                                active={filters.category === cat.id}
                                onPress={() => set({ category: cat.id })}
                            />
                        ))}
                    </Block>

                    {tags.length > 0 && (
                        <Block icon="pricetags" title="Qué hay">
                            <View style={styles.chips}>
                                {tags.map((tag) => {
                                    const active = filters.tags.includes(tag.id);
                                    return (
                                        <Pressable
                                            key={tag.id}
                                            onPress={() => toggleTag(tag.id)}
                                            accessibilityRole="checkbox"
                                            accessibilityState={{ checked: active }}
                                            style={[styles.chip, active && styles.chipActive]}
                                        >
                                            {active && (
                                                <Ionicons name="checkmark" size={13} color={colors.textOnPrimary} />
                                            )}
                                            <Text
                                                font="sansMedium"
                                                color={active ? colors.textOnPrimary : colors.textSoft}
                                                style={styles.chipText}
                                            >
                                                {tag.name}
                                            </Text>
                                        </Pressable>
                                    );
                                })}
                            </View>
                        </Block>
                    )}

                    <Block icon="calendar" title="Fecha">
                        {DATE_OPTIONS.map((opt) => (
                            <OptionItem
                                key={opt.value || "any"}
                                label={opt.label}
                                active={filters.date === opt.value}
                                onPress={() => set({ date: opt.value })}
                            />
                        ))}
                    </Block>

                    {count > 0 && (
                        <Pressable
                            onPress={() => onChange(EMPTY_FILTERS)}
                            accessibilityRole="button"
                            style={({ pressed }) => [styles.clear, pressed && styles.clearPressed]}
                        >
                            <Ionicons name="close" size={16} color={colors.textOnPrimary} />
                            <Text font="sansSemibold" color={colors.textOnPrimary} style={styles.clearText}>
                                Limpiar filtros
                            </Text>
                        </Pressable>
                    )}
                </View>
            )}
        </View>
    );
}

function Block({ icon, title, children }) {
    return (
        <View style={styles.block}>
            <View style={styles.blockTitle}>
                <Ionicons name={icon} size={13} color={colors.primary} />
                <Text font="sansSemibold" style={styles.blockTitleText}>
                    {title}
                </Text>
            </View>
            {children}
        </View>
    );
}

// Fila de una lista (.category-item): resaltada y con "›" si está elegida
function OptionItem({ label, active, onPress }) {
    return (
        <Pressable
            onPress={onPress}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            style={({ pressed }) => [styles.item, active && styles.itemActive, pressed && !active && styles.pressed]}
        >
            <Text
                font={active ? "sansSemibold" : "sans"}
                color={active ? colors.text : colors.textSoft}
                style={styles.optionText}
            >
                {label}
            </Text>
            {active && (
                <Text color={colors.textSubtle} style={styles.arrow}>
                    ›
                </Text>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    // Ordenar por
    sort: { marginBottom: spacing.md },
    sortRow: { flexDirection: "row", alignItems: "center" },
    sortLabel: { fontSize: 14, color: colors.text },
    sortTrigger: { flexDirection: "row", alignItems: "center", gap: 5 },
    sortValue: { fontSize: 14 },
    sortPanel: {
        alignSelf: "flex-start",
        minWidth: 190,
        marginTop: spacing.xs,
        padding: 5,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#e8ddd4",
        backgroundColor: colors.surface,
        shadowColor: "#3d271d",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.13,
        shadowRadius: 24,
        elevation: 6,
    },
    sortOption: { paddingVertical: 9, paddingHorizontal: 13, borderRadius: 7 },
    sortOptionActive: { backgroundColor: "#fef0e8" },
    optionText: { fontSize: 14 },
    pressed: { backgroundColor: "#fdf5ee" },

    // Panel
    panel: {
        marginBottom: spacing.lg,
        paddingHorizontal: 20,
        paddingVertical: 20,
        borderRadius: 14,
        backgroundColor: colors.surface,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
        elevation: 2,
    },
    panelHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    panelHeaderText: { gap: 2 },
    heading: { fontSize: 16, color: colors.text },
    sub: { fontSize: 12.5 },
    hr: { height: 1, backgroundColor: "#e8ddd6", marginTop: 14, marginBottom: 16 },
    block: { marginBottom: 20 },
    blockTitle: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
    blockTitleText: { fontSize: 13.5, color: colors.text },
    item: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 8,
        paddingHorizontal: 10,
        borderRadius: 7,
    },
    itemActive: { backgroundColor: "#f5e9d5" },
    arrow: { fontSize: 18, lineHeight: 20 },
    chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    chip: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: colors.cardBorder,
        backgroundColor: colors.chip,
    },
    chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    chipText: { fontSize: 13 },
    clear: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        paddingVertical: 12,
        borderRadius: 10,
        backgroundColor: colors.primary,
    },
    clearPressed: { backgroundColor: colors.primaryHover },
    clearText: { fontSize: 14 },
});
