// Perfil (privada): la "cédula personal" de la web (account/Profile.jsx),
// de momento solo para consultar; editarla llega con E4-05.
import { useRef, useState } from "react";
import { Image, RefreshControl, StyleSheet, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, palette, spacing } from "@desvan/shared/theme";
import { authService } from "@desvan/shared/services";
import { useStore } from "../../lib/store";
import { useTabRefresh } from "../../lib/tabRefresh";
import { logout } from "../../lib/auth";
import { images } from "../../lib/images";
import { AuthGate } from "../../components/AuthGate";
import { ConfirmModal } from "../../components/ConfirmModal";
import { Button, PageHeader, Screen, Text } from "../../components/ui";

export default function Profile() {
    return (
        <AuthGate
            mascot={images.mascotPointing}
            title="Tu cuenta"
            message="Inicia sesión o crea una cuenta para reservar, guardar favoritos y publicar eventos."
        >
            <ProfileContent />
        </AuthGate>
    );
}

function ProfileContent() {
    const { store, dispatch } = useStore();
    const [confirmingLogout, setConfirmingLogout] = useState(false);
    const [leaving, setLeaving] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const scrollRef = useRef(null);
    const { user } = store;
    const profile = user.profile ?? {};

    // Vuelve a pedir los datos del usuario. Si falla (sin conexión), se queda
    // con los que había: no cierra la sesión.
    const refresh = async () => {
        setRefreshing(true);
        try {
            const data = await authService.getMe();
            const fresh = data?.data ?? data;
            if (fresh) dispatch({ type: "auth", payload: { user: fresh } });
        } catch {
            // se mantienen los datos anteriores
        } finally {
            setRefreshing(false);
        }
    };

    // Doble toque en "Perfil": vuelve arriba y recarga los datos
    useTabRefresh("perfil", () => {
        if (refreshing) return;
        scrollRef.current?.scrollTo({ y: 0, animated: true });
        refresh();
    });

    return (
        <Screen
            scroll
            scrollRef={scrollRef}
            contentStyle={styles.content}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={refresh}
                    colors={[colors.primary]}
                    tintColor={colors.primary}
                />
            }
        >
            <PageHeader
                title="Mi perfil"
                subtitle="Gestiona tu identidad. Exclusivo para quienes saben mirar entre lo olvidado."
            />

            <View style={styles.file}>
                <View style={styles.fileTop}>
                    <View style={styles.flex}>
                        <Text font="account" color={colors.primary} style={styles.library}>
                            REGISTRO DEL DESVÁN
                        </Text>
                        <Text font="serif" style={styles.fileTitle}>
                            CÉDULA PERSONAL
                        </Text>
                    </View>
                    <Text font="mono" color={colors.textMuted} style={styles.fileNumber}>
                        Nº {String(user.id).padStart(6, "0")}
                    </Text>
                </View>

                <View style={styles.photoBlock}>
                    <View style={styles.photo}>
                        {user.profile_picture_url ? (
                            <Image
                                source={{ uri: user.profile_picture_url }}
                                style={styles.photoImage}
                            />
                        ) : (
                            <Text
                                font="account"
                                color={colors.textMuted}
                                style={styles.photoEmpty}
                                align="center"
                            >
                                Sin foto
                            </Text>
                        )}
                    </View>
                    <Text font="serif" style={styles.photoName} align="center">
                        {user.username}
                    </Text>
                    <Stamp verified={user.is_verified} />
                </View>

                <Section title="IDENTIDAD PRIVADA">
                    <Field icon="person" label="NOMBRE" value={profile.firstname} />
                    <Field icon="person" label="APELLIDOS" value={profile.lastname} />
                    <Field icon="call" label="TELÉFONO DE CONTACTO" value={profile.phone} />
                    <Field icon="mail" label="CORREO ELECTRÓNICO" value={user.email} />
                </Section>

                <Section title="LOGÍSTICA Y RESIDENCIA">
                    <Field icon="location" label="DIRECCIÓN" value={profile.address} />
                </Section>
            </View>

            <View style={styles.banner}>
                <Ionicons name="id-card-outline" size={30} color={colors.text} />
                <View style={styles.flex}>
                    <Text font="serif" style={styles.bannerTitle}>
                        Este es tu registro en el Desván
                    </Text>
                    <Text font="account" color={colors.textMuted} style={styles.bannerText}>
                        Tu ficha queda archivada en nuestros registros. Mantén tus datos
                        actualizados para que el Desván pueda localizarte cuando surja un rastro
                        imprescindible.
                    </Text>
                </View>
            </View>

            <Button
                title="Cerrar sesión"
                variant="secondary"
                icon="log-out-outline"
                onPress={() => setConfirmingLogout(true)}
            />

            <ConfirmModal
                visible={confirmingLogout}
                icon="log-out-outline"
                title="Cerrar sesión"
                message="¿Seguro que quieres salir de tu cuenta? Podrás volver a entrar cuando quieras."
                cancelLabel="Cancelar"
                confirmLabel="Cerrar sesión"
                loading={leaving}
                onConfirm={async () => {
                    setLeaving(true);
                    await logout(dispatch);
                    // al cerrar sesión la pantalla pasa a la invitación a entrar
                }}
                onClose={() => setConfirmingLogout(false)}
            />

            <Text variant="small" align="center" color={colors.textSubtle}>
                BIBLIOTECA DEL DESVÁN · EST. 2026
            </Text>
        </Screen>
    );
}

// Sello de la cédula: verde apagado si está verificada, dorado si no
function Stamp({ verified }) {
    const color = verified ? colors.textMuted : palette.gold;
    return (
        <View style={[styles.stamp, { borderColor: verified ? "#b8a894" : palette.gold }]}>
            <Ionicons name={verified ? "eye" : "time"} size={18} color={color} />
            <Text font="account" color={color} style={styles.stampText} align="center">
                {verified ? "IDENTIDAD VERIFICADA" : "PENDIENTE DE VERIFICAR"}
            </Text>
        </View>
    );
}

function Section({ title, children }) {
    return (
        <View style={styles.section}>
            <Text font="account" color={colors.textOnPrimary} style={styles.sectionHeader}>
                {title}
            </Text>
            <View style={styles.fields}>{children}</View>
        </View>
    );
}

function Field({ icon, label, value }) {
    return (
        <View style={styles.field}>
            <View style={styles.fieldLabel}>
                <Ionicons name={icon} size={11} color={colors.textMuted} />
                <Text font="account" color={colors.textMuted} style={styles.fieldLabelText}>
                    {label}
                </Text>
            </View>
            <Text font="mono" style={styles.fieldValue}>
                {value || "—"}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    content: { paddingTop: spacing.lg, paddingBottom: spacing.xl, gap: spacing.lg },
    flex: { flex: 1 },

    file: {
        backgroundColor: colors.surfaceMuted,
        borderRadius: 16,
        padding: spacing.lg,
        gap: spacing.lg,
        shadowColor: colors.text,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 24,
        elevation: 3,
    },
    fileTop: { flexDirection: "row", alignItems: "flex-start", gap: spacing.md },
    library: { fontSize: 10, fontWeight: "700", letterSpacing: 1.2, marginBottom: 4 },
    fileTitle: { fontSize: 22, lineHeight: 28, letterSpacing: 0.8 },
    fileNumber: { fontSize: 13 },

    photoBlock: { alignItems: "center", gap: spacing.sm },
    photo: {
        width: 160,
        height: 190,
        borderRadius: 18,
        overflow: "hidden",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#f4e9de",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 18,
        elevation: 4,
    },
    photoImage: { width: "100%", height: "100%" },
    photoEmpty: { fontSize: 14 },
    photoName: { fontSize: 18 },
    stamp: {
        borderWidth: 2,
        borderStyle: "dashed",
        borderRadius: 8,
        paddingVertical: 10,
        paddingHorizontal: 16,
        alignItems: "center",
        gap: 4,
        maxWidth: 160,
        opacity: 0.9,
    },
    stampText: { fontSize: 10, fontWeight: "700", letterSpacing: 0.6, lineHeight: 14 },

    section: { backgroundColor: "rgba(255, 255, 255, 0.55)", borderRadius: 10, overflow: "hidden" },
    sectionHeader: {
        backgroundColor: colors.primary,
        fontSize: 11,
        fontWeight: "700",
        letterSpacing: 0.9,
        paddingVertical: 8,
        paddingHorizontal: spacing.md,
    },
    fields: { paddingHorizontal: 20, paddingTop: spacing.md, paddingBottom: 18, gap: spacing.md },
    field: { gap: 4 },
    fieldLabel: { flexDirection: "row", alignItems: "center", gap: 5 },
    fieldLabelText: { fontSize: 10, fontWeight: "700", letterSpacing: 0.5 },
    fieldValue: {
        fontSize: 15,
        color: colors.text,
        paddingVertical: 4,
        borderBottomWidth: 1,
        borderStyle: "dotted",
        borderBottomColor: "#b8a894",
    },

    banner: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        backgroundColor: colors.surfaceMuted,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        padding: 20,
    },
    bannerTitle: { fontSize: 17, lineHeight: 22, marginBottom: 4 },
    bannerText: { fontSize: 13, lineHeight: 20 },
});
