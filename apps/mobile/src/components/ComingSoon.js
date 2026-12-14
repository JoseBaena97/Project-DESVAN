// Recuadro para lo que aún no está en la app (favoritos, reservas…),
// con el aspecto del aviso de lista vacía de la web y un botón a Explorar.
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, spacing } from "@desvan/shared/theme";
import { Button, Text } from "./ui";

export function ComingSoon({ message }) {
    return (
        <View style={styles.box}>
            <Ionicons name="hourglass-outline" size={28} color={colors.primary} />
            <Text variant="caption" align="center" style={styles.text}>
                {message}
            </Text>
            <Button
                title="Explorar rastros"
                variant="secondary"
                shape="pill"
                size="sm"
                fullWidth={false}
                onPress={() => router.navigate("/explorar")}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    box: {
        alignItems: "center",
        gap: spacing.sm,
        padding: spacing.xl,
        borderRadius: 16,
        borderWidth: 2,
        borderStyle: "dashed",
        borderColor: colors.noticeBorder,
        backgroundColor: colors.notice,
    },
    text: { fontSize: 15, lineHeight: 23 },
});
