// Contenedor de pantalla: fondo de marca, márgenes y scroll opcional.
//   <Screen scroll>…</Screen>
//   <Screen safe>…</Screen>   ← sin cabecera: respeta la barra de estado
//   <Screen scroll scrollRef={ref} refreshControl={<RefreshControl … />}>
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing } from "@desvan/shared/theme";

export function Screen({
    children,
    scroll = false,
    safe = false,
    padded = true,
    style,
    contentStyle,
    scrollRef,
    refreshControl,
}) {
    const Container = safe ? SafeAreaView : View;
    const inner = [padded && styles.padded, styles.gap, contentStyle];

    return (
        <Container style={[styles.screen, style]}>
            {scroll ? (
                <ScrollView
                    ref={scrollRef}
                    contentContainerStyle={inner}
                    keyboardShouldPersistTaps="handled"
                    refreshControl={refreshControl}
                >
                    {children}
                </ScrollView>
            ) : (
                <View style={[styles.fill, ...inner]}>{children}</View>
            )}
        </Container>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    fill: { flex: 1 },
    padded: { padding: spacing.md },
    gap: { gap: spacing.md },
});
