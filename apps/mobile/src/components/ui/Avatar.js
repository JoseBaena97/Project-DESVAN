// Foto de perfil redonda; sin foto muestra la inicial (como la web).
//   <Avatar uri={user.profile_picture_url} name={user.username} size={64} />
import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import { colors } from "@desvan/shared/theme";
import { Text } from "./Text";

export function Avatar({ uri, name = "", size = 48, style }) {
    const [failed, setFailed] = useState(false);
    const circle = { width: size, height: size, borderRadius: size / 2 };

    if (uri && !failed) {
        return (
            <Image
                source={{ uri }}
                style={[circle, styles.image, style]}
                onError={() => setFailed(true)}
                accessibilityLabel={name ? `Foto de ${name}` : "Foto de perfil"}
            />
        );
    }

    return (
        <View style={[circle, styles.fallback, style]} accessibilityLabel={name || "Perfil"}>
            <Text variant="heading" color={colors.primary} style={{ fontSize: size * 0.42, lineHeight: size * 0.55 }}>
                {name.trim().charAt(0).toUpperCase() || "?"}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    image: { backgroundColor: colors.iconBackground },
    fallback: {
        backgroundColor: colors.iconBackground,
        alignItems: "center",
        justifyContent: "center",
    },
});
