// Pestañas principales (E3-04). Arriba, la barra de la web (logo y perfil);
// abajo, las pestañas de la app.
import { Tabs } from "expo-router/js-tabs";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors } from "@desvan/shared/theme";
import { fontFamily } from "../../lib/fonts";
import { AppHeader } from "../../components/AppHeader";

// Icono relleno en la pestaña activa y de contorno en el resto
function tabIcon(name) {
    return function TabIcon({ color, size, focused }) {
        return <Ionicons name={focused ? name : `${name}-outline`} size={size} color={color} />;
    };
}

const header = () => <AppHeader />;

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                header,
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textSubtle,
                tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.cardBorder },
                tabBarLabelStyle: { fontFamily: fontFamily("sansSemibold"), fontSize: 11 },
                sceneStyle: { backgroundColor: colors.background },
            }}
        >
            <Tabs.Screen name="index" options={{ title: "Inicio", tabBarIcon: tabIcon("home") }} />
            <Tabs.Screen name="explorar" options={{ title: "Explorar", tabBarIcon: tabIcon("compass") }} />
            <Tabs.Screen name="favoritos" options={{ title: "Favoritos", tabBarIcon: tabIcon("heart") }} />
            <Tabs.Screen name="reservas" options={{ title: "Reservas", tabBarIcon: tabIcon("calendar") }} />
            <Tabs.Screen name="perfil" options={{ title: "Perfil", tabBarIcon: tabIcon("person") }} />
        </Tabs>
    );
}
