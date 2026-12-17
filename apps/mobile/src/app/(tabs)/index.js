// Inicio: la portada de la web (Home.jsx) adaptada al móvil.
//   portada → El Método Desván → "Nunca sabes qué vas a encontrar" → pie
import { useRef } from "react";
import { Image, ImageBackground, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, spacing } from "@desvan/shared/theme";
import { Button, Text } from "../../components/ui";
import { images } from "../../lib/images";
import { useStore } from "../../lib/store";
import { useTabRefresh } from "../../lib/tabRefresh";

const FEATURES = [
    { icon: "cube", title: "Organiza", text: "Crea tu evento, elige fecha, lugar y añade tus objetos." },
    { icon: "heart-outline", title: "Publica", text: "Comparte tu evento y llega a personas cerca de ti." },
    { icon: "search", title: "Descubre", text: "Explora eventos únicos y encuentra lo que buscas rápido." },
    { icon: "shield-half", title: "Conserva", text: "Da una nueva vida a objetos que merecen seguir teniendo historia." },
];

const goExplore = () => router.navigate("/explorar");

export default function Home() {
    const { store } = useStore();
    const loggedIn = Boolean(store.auth && store.user);
    const scrollRef = useRef(null);
    // Doble toque en "Inicio": la portada no carga datos, solo vuelve arriba
    useTabRefresh("index", () => scrollRef.current?.scrollTo({ y: 0, animated: true }));

    return (
        <ScrollView ref={scrollRef} style={styles.screen} contentContainerStyle={styles.scroll}>
            <Hero />
            <Features />
            <Banner loggedIn={loggedIn} />
            <Footer />
        </ScrollView>
    );
}

function Hero() {
    return (
        <View style={styles.hero}>
            <Text style={styles.heroTags} align="center">
                EXPLORA <Text color={colors.primary}>•</Text> CONECTA <Text color={colors.primary}>•</Text> REVIVE
            </Text>
            <Text font="serif" color={colors.text} style={styles.heroTitle} align="center" accessibilityRole="header">
                Entre cajas viejas siempre aparece <Text font="serif" color={colors.primary} style={styles.heroTitle}>algo increíble.</Text>
            </Text>
            <Text style={styles.heroSubtitle} align="center">
                Desván es el lugar que reúne organizadores y exploradores en eventos donde objetos únicos
                encuentran una nueva historia.
            </Text>
            <Button
                title="Explora eventos"
                uppercase
                shape="square"
                iconRight="arrow-forward"
                fullWidth={false}
                onPress={goExplore}
                style={styles.center}
            />

            <View style={styles.heroBox}>
                <View style={styles.tagEst}>
                    <Text font="sansBold" style={styles.tagEstText}>
                        EST. 2026
                    </Text>
                </View>
                <Image
                    source={images.mascotLanding}
                    style={styles.heroImage}
                    resizeMode="contain"
                    accessibilityLabel="La mascota de El Desván saluda desde una caja"
                />
                <View style={styles.tagSell}>
                    <Text font="sansBold" color={colors.textOnPrimary} style={styles.tagSellText}>
                        Vende aquí
                    </Text>
                </View>
            </View>
        </View>
    );
}

function Features() {
    return (
        <View style={styles.features}>
            <Text font="serif" style={styles.sectionTitle} align="center" accessibilityRole="header">
                El Método Desván
            </Text>
            {FEATURES.map((feature) => (
                <View key={feature.title} style={styles.featureCard}>
                    <View style={styles.featureIcon}>
                        <Ionicons name={feature.icon} size={22} color={colors.primary} />
                    </View>
                    <Text font="sansSemibold" style={styles.featureTitle}>
                        {feature.title}
                    </Text>
                    <Text variant="caption" style={styles.featureText}>
                        {feature.text}
                    </Text>
                </View>
            ))}
        </View>
    );
}

function Banner({ loggedIn }) {
    return (
        <View style={styles.bannerWrap}>
            <ImageBackground source={images.bannerBg} style={styles.banner} imageStyle={styles.bannerImage}>
                <Text font="serif" style={styles.sectionTitle} align="center">
                    Nunca sabes qué vas a encontrar
                </Text>
                <Text style={styles.bannerText} align="center">
                    Únete a Desván, explora eventos locales llenos de objetos únicos, historias y descubrimientos
                    inesperados, o bien, créalos tú.
                </Text>

                {loggedIn ? (
                    <Button
                        title="Explora eventos"
                        uppercase
                        shape="square"
                        iconRight="arrow-forward"
                        fullWidth={false}
                        onPress={goExplore}
                        style={styles.center}
                    />
                ) : (
                    <View style={styles.bannerActions}>
                        <Button
                            title="Crear cuenta gratuita"
                            uppercase
                            shape="square"
                            iconRight="arrow-forward"
                            fullWidth={false}
                            onPress={() => router.push("/registro")}
                        />
                        <Pressable onPress={() => router.push("/login")} hitSlop={8} accessibilityRole="link">
                            <Text color={colors.text} style={styles.loginLink}>
                                ¿Ya tienes cuenta?{" "}
                                <Text font="sansBold" color={colors.primary} style={styles.loginLink}>
                                    Iniciar sesión
                                </Text>
                            </Text>
                        </Pressable>
                    </View>
                )}

                <Image
                    source={images.mascotPointing}
                    style={styles.bannerMascot}
                    resizeMode="contain"
                    accessible={false}
                />
            </ImageBackground>
        </View>
    );
}

function Footer() {
    return (
        <View style={styles.footer}>
            <Image source={images.logo} style={styles.footerLogo} resizeMode="contain" accessibilityLabel="El Desván" />
            <Text style={styles.footerText}>
                Desván es el mapa de los tesoros escondidos de tu ciudad. La plataforma definitiva para organizar tu
                propio rastro en casa, descubrir antigüedades y conectar con una comunidad.
            </Text>
            <Text variant="small">© 2026 El Desván</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingBottom: 0 },
    center: { alignSelf: "center" },

    // Portada
    hero: {
        backgroundColor: colors.hero,
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.xxl,
        paddingBottom: spacing.xxl,
        gap: spacing.lg,
    },
    heroTags: { fontSize: 12, letterSpacing: 2.4, color: colors.text },
    heroTitle: { fontSize: 46, lineHeight: 52 },
    heroSubtitle: { fontSize: 17, lineHeight: 27, color: colors.textSoft },
    heroBox: {
        marginTop: spacing.lg,
        backgroundColor: colors.heroCard,
        borderRadius: 20,
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.xl,
        paddingBottom: spacing.lg,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 30,
        elevation: 10,
    },
    heroImage: { width: "85%", aspectRatio: 579 / 514, height: undefined, alignSelf: "center" },
    tagEst: {
        position: "absolute",
        top: 15,
        left: 15,
        backgroundColor: colors.surface,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        zIndex: 1,
    },
    tagEstText: { fontSize: 11, color: colors.text },
    tagSell: {
        position: "absolute",
        bottom: 18,
        right: -8,
        backgroundColor: colors.primary,
        paddingHorizontal: 16,
        paddingVertical: 8,
        transform: [{ rotate: "-5deg" }],
        shadowColor: "#000",
        shadowOffset: { width: 2, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 6,
    },
    tagSellText: { fontSize: 13 },

    // El Método Desván
    features: { paddingHorizontal: spacing.md, paddingVertical: spacing.xxl, gap: spacing.lg },
    sectionTitle: { fontSize: 40, lineHeight: 46, color: colors.text, marginBottom: spacing.xs },
    featureCard: {
        backgroundColor: colors.surface,
        borderRadius: 12,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.xl,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.03,
        shadowRadius: 30,
        elevation: 1,
    },
    featureIcon: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: colors.iconBackground,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: spacing.lg,
    },
    featureTitle: { fontSize: 20, lineHeight: 26, marginBottom: spacing.sm },
    featureText: { fontSize: 15, lineHeight: 24 },

    // Nunca sabes qué vas a encontrar
    bannerWrap: {
        marginHorizontal: spacing.md,
        marginBottom: spacing.xxl,
        borderRadius: 20,
        shadowColor: "#949494",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 3,
        backgroundColor: colors.backgroundAlt,
    },
    banner: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, gap: spacing.lg, overflow: "hidden", borderRadius: 20 },
    bannerImage: { borderRadius: 20 },
    bannerText: { fontSize: 17, lineHeight: 26, color: colors.textSoft },
    bannerActions: { alignItems: "center", gap: spacing.md },
    loginLink: { fontSize: 15 },
    bannerMascot: { width: 220, height: 236, alignSelf: "center", marginBottom: -12 },

    // Pie
    footer: {
        backgroundColor: colors.header,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.xl,
        gap: spacing.md,
    },
    footerLogo: { width: 130, height: 58 },
    footerText: { fontSize: 15, lineHeight: 25, color: colors.textMuted },
});
