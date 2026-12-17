// Pestañas principales (E3-04). Arriba, la barra de la web (logo, campana y
// "Crear evento"); abajo, las pestañas de la app.
// El detalle de evento (evento/[id]) y el perfil del vendedor (vendedor/[id])
// también viven aquí, como pestañas sin botón, para que la barra de abajo
// no desaparezca al abrirlos.
import { useRef } from "react";
import { Animated, Pressable } from "react-native";
import { Tabs } from "expo-router/js-tabs";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors } from "@desvan/shared/theme";
import { fontFamily } from "../../lib/fonts";
import { AppHeader } from "../../components/AppHeader";
import { backHeader } from "../../components/BackButton";
import { handleTabPress } from "../../lib/tabRefresh";

// Icono relleno en la pestaña activa y de contorno en el resto
function tabIcon(name) {
    return function TabIcon({ color, size, focused }) {
        return <Ionicons name={focused ? name : `${name}-outline`} size={size} color={color} />;
    };
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Botón de cada pestaña sin el círculo gris (ripple) de Android: al pulsar,
// la pestaña se encoge un poco y vuelve con un pequeño rebote.
// Las props de estilo propias del botón por defecto (ripple, opacidad, hover)
// se descartan.
function TabBarButton({
    style,
    children,
    android_ripple,
    pressOpacity,
    hoverEffect,
    href,
    ...props
}) {
    const scale = useRef(new Animated.Value(1)).current;
    const animateTo = (toValue) =>
        Animated.spring(scale, {
            toValue,
            useNativeDriver: true,
            speed: 40,
            bounciness: 10,
        }).start();

    return (
        <AnimatedPressable
            {...props}
            onPressIn={() => animateTo(0.86)}
            onPressOut={() => animateTo(1)}
            style={[style, { transform: [{ scale }] }]}
        >
            {children}
        </AnimatedPressable>
    );
}

const header = () => <AppHeader />;
const tabBarButton = (props) => <TabBarButton {...props} />;
const hiddenTabButton = () => null;
// Pantallas sin botón en la barra (detalle de evento y perfil del vendedor),
// con la cabecera de "← Volver". No se usa href: null porque en esta versión
// de expo-router oculta la ruta y redirige a la primera pestaña.
const hiddenScreen = {
    ...backHeader,
    header: undefined,
    headerLeftContainerStyle: { paddingLeft: 16 },
    tabBarButton: hiddenTabButton,
    tabBarItemStyle: { display: "none" },
};
const screenListeners = ({ route }) => ({
    tabPress: () => handleTabPress(route.name),
});

export default function TabsLayout() {
    return (
        <Tabs
            // "Volver" desde el detalle regresa a la pestaña de la que se vino
            backBehavior="history"
            // Doble toque en una pestaña: la sección se actualiza (lib/tabRefresh.js)
            screenListeners={screenListeners}
            screenOptions={{
                header,
                tabBarButton,
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textSubtle,
                tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.cardBorder },
                tabBarLabelStyle: { fontFamily: fontFamily("sansSemibold"), fontSize: 11 },
                sceneStyle: { backgroundColor: colors.background },
            }}
        >
            <Tabs.Screen name="index" options={{ title: "Inicio", tabBarIcon: tabIcon("home") }} />
            <Tabs.Screen
                name="explorar"
                options={{ title: "Explorar", tabBarIcon: tabIcon("compass") }}
            />
            <Tabs.Screen
                name="favoritos"
                options={{ title: "Favoritos", tabBarIcon: tabIcon("heart") }}
            />
            <Tabs.Screen
                name="reservas"
                options={{ title: "Reservas", tabBarIcon: tabIcon("calendar") }}
            />
            <Tabs.Screen
                name="perfil"
                options={{ title: "Perfil", tabBarIcon: tabIcon("person") }}
            />
            <Tabs.Screen name="evento/[id]" options={hiddenScreen} />
            <Tabs.Screen name="vendedor/[id]" options={hiddenScreen} />
        </Tabs>
    );
}
