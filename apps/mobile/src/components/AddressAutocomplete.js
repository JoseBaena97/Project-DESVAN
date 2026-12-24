// Campo de dirección con sugerencias de Geoapify, como el de la web
// (apps/web/src/components/AddressAutocomplete.jsx).
// - onChangeText(texto): cada vez que se escribe.
// - onSelect({ address, lat, lon }): al elegir una sugerencia.
// - renderInput(props): dibuja el TextInput, para que cada pantalla use su
//   propio estilo de campo. Por defecto, un TextInput sin estilo.
// La lista se muestra debajo del campo (no flotando), así nunca queda
// tapada ni recortada dentro del ScrollView. Sin clave funciona como un
// campo normal.
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, palette } from "@desvan/shared/theme";
import { autocompleteAddress, hasGeoapifyKey } from "../lib/geoapify";
import { Text } from "./ui";

const defaultInput = (props) => <TextInput {...props} />;

export function AddressAutocomplete({
    value,
    onChangeText,
    onSelect,
    editable = true,
    renderInput = defaultInput,
    ...inputProps
}) {
    const [suggestions, setSuggestions] = useState([]);
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    // Solo se busca cuando el usuario escribe: no al abrir el formulario con
    // una dirección ya guardada ni después de elegir una sugerencia
    const typed = useRef(false);

    // Buscar con una pequeña espera, cancelando la búsqueda anterior
    useEffect(() => {
        if (!editable) typed.current = false;
        if (!typed.current || !hasGeoapifyKey || !value || value.trim().length < 3) {
            setSuggestions([]);
            return;
        }
        const controller = new AbortController();
        // Si la búsqueda ya no vale (se ha seguido escribiendo o se ha elegido
        // una sugerencia), su respuesta se ignora aunque llegue tarde: con la
        // red lenta, si no, volvía a abrir la lista después de elegir
        let stale = false;
        const timer = setTimeout(async () => {
            setLoading(true);
            try {
                const results = await autocompleteAddress(value, { signal: controller.signal });
                if (stale) return;
                setSuggestions(results);
                setOpen(true);
            } catch (err) {
                if (!stale && err.name !== "AbortError") setSuggestions([]);
            } finally {
                if (!stale) setLoading(false);
            }
        }, 300);
        return () => {
            stale = true;
            clearTimeout(timer);
            controller.abort();
            setLoading(false);
        };
    }, [value, editable]);

    const choose = (place) => {
        typed.current = false;
        setOpen(false);
        setSuggestions([]);
        onSelect?.(place);
    };

    const showList = open && suggestions.length > 0;

    return (
        <View>
            <View style={styles.inputRow}>
                {renderInput({
                    ...inputProps,
                    value,
                    editable,
                    autoCorrect: false,
                    onChangeText: (text) => {
                        typed.current = true;
                        onChangeText?.(text);
                    },
                    onFocus: () => suggestions.length > 0 && setOpen(true),
                    style: [styles.flex, inputProps.style],
                })}
                {loading && (
                    <ActivityIndicator
                        size="small"
                        color={colors.textMuted}
                        style={styles.spinner}
                    />
                )}
            </View>
            {showList && (
                <View style={styles.list} accessibilityRole="menu">
                    {suggestions.map((s) => (
                        <Pressable
                            key={s.id || `${s.lat},${s.lon}`}
                            onPress={() => choose(s)}
                            accessibilityRole="menuitem"
                            accessibilityLabel={s.address}
                            style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}
                        >
                            <Ionicons
                                name="location"
                                size={16}
                                color={colors.danger}
                                style={styles.itemIcon}
                            />
                            <View style={styles.flex}>
                                <Text style={styles.itemTitle}>{s.line1}</Text>
                                {s.line2 ? (
                                    <Text color={colors.textMuted} style={styles.itemSubtitle}>
                                        {s.line2}
                                    </Text>
                                ) : null}
                            </View>
                        </Pressable>
                    ))}
                    <Text color={colors.placeholder} style={styles.credit}>
                        Powered by Geoapify
                    </Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    inputRow: { flexDirection: "row", alignItems: "center" },
    spinner: { marginLeft: 8 },
    list: {
        marginTop: 6,
        paddingVertical: 4,
        backgroundColor: palette.white,
        borderWidth: 1.5,
        borderColor: palette.sand500,
        borderRadius: 8,
    },
    item: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 10,
        paddingVertical: 10,
        paddingHorizontal: 14,
    },
    itemPressed: { backgroundColor: palette.cream300 },
    itemIcon: { marginTop: 2 },
    itemTitle: { fontSize: 14, fontWeight: "600" },
    itemSubtitle: { fontSize: 12.5, marginTop: 1 },
    credit: { fontSize: 11, textAlign: "right", paddingHorizontal: 14, paddingTop: 4 },
});
