// Foto de un evento. Sin foto, o si no carga, el logo en gris de El Desván,
// como en la web.
//   <EventImage uri={eventCover(event)} style={{ height: 168 }} />
// El estado de error va por URL: si FlashList recicla la celda con otra foto,
// el key cambia y empieza de cero.
import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import { colors } from "@desvan/shared/theme";
import { images } from "../lib/images";

function EventImageBase({ uri, style }) {
    const [failed, setFailed] = useState(false);
    if (!uri || failed) {
        return (
            <View style={[styles.placeholder, style]} accessibilityLabel="Evento sin foto">
                <Image source={images.logoBw} style={styles.logo} resizeMode="contain" />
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

// Foto principal del evento o, si no tiene, la primera de la galería
export function eventCover(event) {
    return event?.image_url?.cover || event?.image_url?.gallery?.[0];
}

export function EventImage(props) {
    return <EventImageBase key={props.uri ?? "none"} {...props} />;
}

const styles = StyleSheet.create({
    image: { backgroundColor: colors.iconBackground },
    placeholder: {
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.surface,
        padding: 16,
    },
    logo: { width: "100%", height: "100%" },
});
