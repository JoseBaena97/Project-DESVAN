// Foto de un evento con hueco de respaldo si no hay foto o no carga.
//   <EventImage uri={event.image_url?.cover} style={{ height: 168 }} />
// El estado de error va por URL: si FlashList recicla la celda con otra foto,
// el key cambia y empieza de cero.
import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors } from "@desvan/shared/theme";

function EventImageBase({ uri, style, iconSize = 36 }) {
    const [failed, setFailed] = useState(false);
    if (!uri || failed) {
        return (
            <View style={[styles.placeholder, style]}>
                <Ionicons name="image-outline" size={iconSize} color={colors.textSubtle} />
            </View>
        );
    }
    return (
        <Image
            source={{ uri }}
            style={[styles.image, style]}
            resizeMode="cover"
            onError={() => setFailed(true)}
            accessibilityIgnoresInvertColors
        />
    );
}

export function EventImage(props) {
    return <EventImageBase key={props.uri ?? "none"} {...props} />;
}

const styles = StyleSheet.create({
    image: { backgroundColor: colors.iconBackground },
    placeholder: { alignItems: "center", justifyContent: "center", backgroundColor: colors.iconBackground },
});
