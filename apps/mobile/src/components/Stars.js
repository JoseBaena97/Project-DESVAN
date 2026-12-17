// Valoración con cinco estrellas (rellenas hasta la nota redondeada), como
// en la web. Sin nota muestra "Sin valoración".
//   <Stars rating={4.3} />                 → ★★★★☆ 4.3 / 5
//   <Stars rating={4.3} suffix="(8 valoraciones)" />
//   <Stars rating={5} label="5.0" size={13} />
import { StyleSheet, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, palette } from "@desvan/shared/theme";
import { Text } from "./ui";

export function Stars({ rating, size = 15, label, suffix, style }) {
    const value = Number(rating);
    if (rating == null || !value) {
        return (
            <Text variant="caption" color={palette.brown400} style={style}>
                Sin valoración
            </Text>
        );
    }
    const rounded = Math.round(value);
    const text = label ?? `${value.toFixed(1)} / 5`;
    return (
        <View
            style={[styles.stars, style]}
            accessibilityLabel={`Valoración ${value.toFixed(1)} de 5`}
        >
            {[1, 2, 3, 4, 5].map((star) => (
                <Ionicons
                    key={star}
                    name={star <= rounded ? "star" : "star-outline"}
                    size={size}
                    color={colors.star}
                />
            ))}
            <Text variant="caption" color={palette.brown400} style={styles.text}>
                {suffix ? `${text} ${suffix}` : text}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    stars: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 2 },
    text: { marginLeft: 6 },
});
