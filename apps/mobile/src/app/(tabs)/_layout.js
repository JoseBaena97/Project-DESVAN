// Pestañas principales (E3-04)
import { Tabs } from "expo-router/js-tabs";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, fontSizes } from "@desvan/shared/theme";
import { fontFamily } from "../../lib/fonts";

// Icono relleno en la pestaña activa y de contorno en el resto
function tabIcon(name) {
    return function TabIcon({ color, size, focused }) {
        return <Ionicons name={focused ? name : `${name}-outline`} size={size} color={color} />;
    };
}

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                headerStyle: { backgroundColor: colors.background },
                headerShadowVisible: false,
                headerTitleStyle: {
                    fontFamily: fontFamily("serif"),
                    fontSize: fontSizes.xl,
                    color: colors.text,
                },
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textSubtle,
                tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
                tabBarLabelStyle: { fontFamily: fontFamily("sansMedium"), fontSize: fontSizes.xs },
                sceneStyle: { backgroundColor: colors.background },
            }}
        >
            <Tabs.Screen name="index" options={{ title: "Explorar", tabBarIcon: tabIcon("compass") }} />
            <Tabs.Screen name="favoritos" options={{ title: "Favoritos", tabBarIcon: tabIcon("heart") }} />
            <Tabs.Screen name="reservas" options={{ title: "Reservas", tabBarIcon: tabIcon("calendar") }} />
            <Tabs.Screen name="perfil" options={{ title: "Perfil", tabBarIcon: tabIcon("person") }} />
        </Tabs>
    );
}
