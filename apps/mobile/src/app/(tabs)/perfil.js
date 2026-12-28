// Perfil (privada): la "cédula personal" de la web (account/Profile.jsx).
// Con "Editar perfil" los datos pasan a ser campos (E4-05): nombre,
// apellidos, teléfono con prefijo, correo, dirección y foto. "Guardar
// cambios" sube la foto nueva (si la hay) y guarda el resto; "Descartar
// cambios" vuelve a los datos guardados. Los fallos y el "¡Perfil
// actualizado!" salen en el modal de avisos de la app (ConfirmModal).
// Abajo del todo, "Eliminar cuenta" pide la contraseña (DeleteAccountModal) y
// desactiva la cuenta: se borra a los 30 días si no se vuelve a iniciar sesión.
// El aviso final, con la fecha del borrado, sale ya con la sesión cerrada.
import { useRef, useState } from "react";
import {
    FlatList,
    Image,
    Modal,
    Pressable,
    RefreshControl,
    StyleSheet,
    TextInput,
    View,
} from "react-native";
import { router } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as ImagePicker from "expo-image-picker";
import { colors, palette, spacing } from "@desvan/shared/theme";
import { authService, uploadService } from "@desvan/shared/services";
import { useStore } from "../../lib/store";
import { preparePhoto } from "../../lib/photo";
import { useTabRefresh } from "../../lib/tabRefresh";
import { deleteAccount, logout } from "../../lib/auth";
import { fontFamily } from "../../lib/fonts";
import { formatLongDate } from "../../lib/format";
import { images } from "../../lib/images";
import { PHONE_PREFIXES, joinPhone, prefixLabel, splitPhone } from "../../lib/phone";
import { AddressAutocomplete } from "../../components/AddressAutocomplete";
import { AuthGate } from "../../components/AuthGate";
import { ConfirmModal } from "../../components/ConfirmModal";
import { DeleteAccountModal } from "../../components/DeleteAccountModal";
import { Button, PageHeader, Screen, Text } from "../../components/ui";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Profile() {
    // Fuera del AuthGate: al borrar la cuenta se cierra la sesión y el
    // contenido del perfil desaparece, pero el aviso tiene que seguir
    // false, o { purgeAfter } con la fecha del borrado definitivo
    const [accountDeleted, setAccountDeleted] = useState(false);
    const purgeDate = formatLongDate(accountDeleted?.purgeAfter);
    return (
        <>
            <AuthGate
                mascot={images.mascotPointing}
                title="Tu cuenta"
                message="Inicia sesión o crea una cuenta para reservar, guardar favoritos y publicar eventos."
            >
                <ProfileContent
                    onAccountDeleted={(purgeAfter) => setAccountDeleted({ purgeAfter })}
                />
            </AuthGate>
            <ConfirmModal
                visible={Boolean(accountDeleted)}
                icon="checkmark-circle"
                title="Cuenta eliminada"
                message={`Tu cuenta está desactivada y se borrará para siempre ${
                    purgeDate ? `el ${purgeDate}` : "en 30 días"
                }. Si cambias de opinión, inicia sesión antes de esa fecha. Gracias por haber pasado por el Desván.`}
                confirmLabel="Entendido"
                onClose={() => setAccountDeleted(false)}
            />
        </>
    );
}

// Datos del formulario a partir del usuario guardado
function formFromUser(user) {
    const profile = user.profile ?? {};
    const { prefix, number } = splitPhone(profile.phone);
    return {
        firstname: profile.firstname ?? "",
        lastname: profile.lastname ?? "",
        prefix,
        number,
        email: user.email ?? "",
        address: profile.address ?? "",
    };
}

function ProfileContent({ onAccountDeleted }) {
    const { store, dispatch } = useStore();
    const [confirmingLogout, setConfirmingLogout] = useState(false);
    const [leaving, setLeaving] = useState(false);
    const [confirmingDelete, setConfirmingDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState(null);
    const [refreshing, setRefreshing] = useState(false);
    const scrollRef = useRef(null);
    const { user } = store;
    const profile = user.profile ?? {};

    // Edición: null = consultando; si no, los valores de los campos
    const [form, setForm] = useState(null);
    const [photo, setPhoto] = useState(null); // foto elegida, aún sin subir
    const [saving, setSaving] = useState(false);
    // Fallo al guardar: { title, message }, en el modal de avisos de la app
    const [error, setError] = useState(null);
    const [choosingPrefix, setChoosingPrefix] = useState(false);
    const [saved, setSaved] = useState(false);
    const editing = form !== null;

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

    const setField = (name) => (value) => {
        setForm((prev) => ({ ...prev, [name]: value }));
        setError(null);
    };

    const startEditing = () => {
        setForm(formFromUser(user));
        setPhoto(null);
        setError(null);
        setSaved(false);
    };

    const discard = () => {
        setForm(null);
        setPhoto(null);
        setError(null);
    };

    const pickPhoto = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [4, 5],
            quality: 0.7,
        }).catch(() => null);
        if (result && !result.canceled && result.assets?.[0]) {
            setPhoto(result.assets[0]);
            setError(null);
        }
    };

    const save = async () => {
        const email = form.email.trim();
        if (!EMAIL_PATTERN.test(email)) {
            setError({
                title: "Correo no válido",
                message: "Escribe un correo electrónico válido, por ejemplo nombre@correo.com.",
            });
            return;
        }

        setSaving(true);
        setError(null);

        let profile_picture_url;
        if (photo) {
            try {
                const uploaded = await uploadService.uploadImage(
                    await preparePhoto(photo),
                    "profiles",
                );
                profile_picture_url = uploaded?.url;
            } catch {
                // se avisa abajo
            }
            if (!profile_picture_url) {
                setSaving(false);
                setError({
                    title: "No se ha podido subir la foto",
                    message:
                        "Comprueba tu conexión e inténtalo de nuevo. El resto de cambios siguen sin guardar.",
                });
                return;
            }
        }

        const resp = await authService.updateProfile({
            email,
            firstname: form.firstname.trim(),
            lastname: form.lastname.trim(),
            phone: joinPhone(form.prefix, form.number),
            address: form.address.trim(),
            ...(profile_picture_url ? { profile_picture_url } : {}),
        });
        setSaving(false);

        const updated = resp?.data;
        if (!updated) {
            setError({
                title: "No se han guardado los cambios",
                message:
                    "Puede que ese correo ya lo use otra cuenta o que haya un problema de conexión. Revísalo e inténtalo de nuevo.",
            });
            return;
        }
        dispatch({ type: "auth", payload: { user: updated } });
        setForm(null);
        setPhoto(null);
        setSaved(true);
    };

    const photoUri = photo?.uri ?? user.profile_picture_url;

    return (
        <Screen
            scroll
            scrollRef={scrollRef}
            contentStyle={styles.content}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={refresh}
                    enabled={!editing}
                    colors={[colors.primary]}
                    tintColor={colors.primary}
                />
            }
        >
            <PageHeader
                title="Mi perfil"
                subtitle="Gestiona tu identidad. Exclusivo para quienes saben mirar entre lo olvidado."
            />

            {!editing && (
                <View style={styles.links}>
                    <ProfileLink
                        icon="calendar-outline"
                        title="Mis eventos creados"
                        text="Edita, cancela o elimina los eventos que has publicado"
                        onPress={() => router.push("/mis-eventos")}
                    />
                    <ProfileLink
                        icon="star-outline"
                        title="Mis valoraciones"
                        text="Las valoraciones que has recibido y las que has escrito"
                        onPress={() => router.push("/mis-valoraciones")}
                    />
                </View>
            )}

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
                    <Pressable
                        onPress={pickPhoto}
                        disabled={!editing || saving}
                        accessibilityRole={editing ? "button" : "image"}
                        accessibilityLabel={editing ? "Cambiar foto" : "Foto de perfil"}
                        style={styles.photo}
                    >
                        {photoUri ? (
                            <Image source={{ uri: photoUri }} style={styles.photoImage} />
                        ) : (
                            <Text
                                font="account"
                                color={colors.textMuted}
                                style={styles.photoEmpty}
                                align="center"
                            >
                                {editing ? "Sube tu foto" : "Sin foto"}
                            </Text>
                        )}
                        {editing && (
                            <View style={styles.photoUpload}>
                                <Ionicons name="camera" size={15} color={colors.textOnPrimary} />
                                <Text
                                    font="sansBold"
                                    color={colors.textOnPrimary}
                                    style={styles.photoUploadText}
                                >
                                    Cambiar foto
                                </Text>
                            </View>
                        )}
                    </Pressable>
                    <Text font="serif" style={styles.photoName} align="center">
                        {user.username}
                    </Text>
                    <Stamp verified={user.is_verified} />
                </View>

                <Section title="IDENTIDAD PRIVADA">
                    {editing ? (
                        <>
                            <EditField
                                icon="person"
                                label="NOMBRE"
                                value={form.firstname}
                                onChangeText={setField("firstname")}
                                autoComplete="given-name"
                                textContentType="givenName"
                                editable={!saving}
                            />
                            <EditField
                                icon="person"
                                label="APELLIDOS"
                                value={form.lastname}
                                onChangeText={setField("lastname")}
                                autoComplete="family-name"
                                textContentType="familyName"
                                editable={!saving}
                            />
                            <View style={styles.field}>
                                <FieldLabel icon="call" label="TELÉFONO DE CONTACTO" />
                                <View style={styles.phoneRow}>
                                    <Pressable
                                        onPress={() => setChoosingPrefix(true)}
                                        disabled={saving}
                                        accessibilityRole="button"
                                        accessibilityLabel={`Prefijo ${form.prefix}. Cambiar prefijo`}
                                        style={({ pressed }) => [
                                            styles.prefix,
                                            pressed && styles.pressed,
                                        ]}
                                    >
                                        <Text font="mono" style={styles.prefixText}>
                                            {prefixLabel(form.prefix)}
                                        </Text>
                                        <Ionicons
                                            name="chevron-down"
                                            size={14}
                                            color={colors.textMuted}
                                        />
                                    </Pressable>
                                    <FieldInput
                                        value={form.number}
                                        onChangeText={setField("number")}
                                        placeholder="600 000 000"
                                        keyboardType="phone-pad"
                                        autoComplete="tel"
                                        textContentType="telephoneNumber"
                                        accessibilityLabel="Teléfono de contacto"
                                        editable={!saving}
                                        style={styles.flex}
                                    />
                                </View>
                            </View>
                            <EditField
                                icon="mail"
                                label="CORREO ELECTRÓNICO"
                                value={form.email}
                                onChangeText={setField("email")}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                                autoComplete="email"
                                textContentType="emailAddress"
                                editable={!saving}
                            />
                        </>
                    ) : (
                        <>
                            <Field icon="person" label="NOMBRE" value={profile.firstname} />
                            <Field icon="person" label="APELLIDOS" value={profile.lastname} />
                            <Field icon="call" label="TELÉFONO DE CONTACTO" value={profile.phone} />
                            <Field icon="mail" label="CORREO ELECTRÓNICO" value={user.email} />
                        </>
                    )}
                </Section>

                <Section title="LOGÍSTICA Y RESIDENCIA">
                    {editing ? (
                        <View style={styles.field}>
                            <FieldLabel icon="location" label="DIRECCIÓN" />
                            <AddressAutocomplete
                                value={form.address}
                                onChangeText={setField("address")}
                                onSelect={(place) => setField("address")(place.address)}
                                placeholder="Busca tu dirección..."
                                accessibilityLabel="dirección"
                                editable={!saving}
                                renderInput={(props) => <FieldInput {...props} />}
                            />
                        </View>
                    ) : (
                        <Field icon="location" label="DIRECCIÓN" value={profile.address} />
                    )}
                </Section>
            </View>

            {editing ? (
                <View style={styles.actions}>
                    <Button
                        title="Descartar cambios"
                        variant="secondary"
                        icon="close"
                        onPress={discard}
                        disabled={saving}
                        style={styles.flex}
                    />
                    <Button
                        title="Guardar cambios"
                        icon="save-outline"
                        onPress={save}
                        loading={saving}
                        style={styles.flex}
                    />
                </View>
            ) : (
                <Button title="Editar perfil" icon="create-outline" onPress={startEditing} />
            )}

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

            {!editing && (
                <Button
                    title="Eliminar cuenta"
                    variant="danger"
                    icon="trash-outline"
                    size="sm"
                    onPress={() => {
                        setDeleteError(null);
                        setConfirmingDelete(true);
                    }}
                />
            )}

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

            <DeleteAccountModal
                visible={confirmingDelete}
                deleting={deleting}
                error={deleteError}
                onConfirm={async (password) => {
                    setDeleting(true);
                    setDeleteError(null);
                    try {
                        const purgeAfter = await deleteAccount(dispatch, password);
                        // la sesión ya está cerrada: el perfil pasa a la invitación
                        // a entrar y el aviso sale desde fuera del AuthGate
                        onAccountDeleted?.(purgeAfter);
                    } catch (err) {
                        setDeleting(false);
                        setDeleteError(
                            err instanceof TypeError
                                ? "No hay conexión a internet. Comprueba tu red e inténtalo de nuevo."
                                : err.message,
                        );
                    }
                }}
                onForgot={() => {
                    setConfirmingDelete(false);
                    router.push("/recuperar");
                }}
                onClose={() => setConfirmingDelete(false)}
            />

            <ConfirmModal
                visible={Boolean(error)}
                icon="alert-circle"
                title={error?.title}
                message={error?.message}
                confirmLabel="Entendido"
                onClose={() => setError(null)}
            />
            <ConfirmModal
                visible={saved}
                icon="checkmark-circle"
                title="¡Perfil actualizado!"
                message="Tus datos se han guardado correctamente."
                confirmLabel="Entendido"
                onClose={() => setSaved(false)}
            />

            {editing && (
                <PrefixPicker
                    visible={choosingPrefix}
                    selected={form.prefix}
                    onSelect={(code) => {
                        setField("prefix")(code);
                        setChoosingPrefix(false);
                    }}
                    onClose={() => setChoosingPrefix(false)}
                />
            )}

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

function FieldLabel({ icon, label }) {
    return (
        <View style={styles.fieldLabel}>
            <Ionicons name={icon} size={11} color={colors.textMuted} />
            <Text font="account" color={colors.textMuted} style={styles.fieldLabelText}>
                {label}
            </Text>
        </View>
    );
}

function Field({ icon, label, value }) {
    return (
        <View style={styles.field}>
            <FieldLabel icon={icon} label={label} />
            <Text font="mono" style={styles.fieldValue}>
                {value || "—"}
            </Text>
        </View>
    );
}

// Campo de la cédula en modo edición: la misma línea punteada, que se pone
// roja al escribir en él
function FieldInput({ style, onFocus, onBlur, ...props }) {
    const [focused, setFocused] = useState(false);
    return (
        <TextInput
            placeholderTextColor={colors.placeholder}
            {...props}
            onFocus={(e) => {
                setFocused(true);
                onFocus?.(e);
            }}
            onBlur={(e) => {
                setFocused(false);
                onBlur?.(e);
            }}
            style={[
                styles.fieldValue,
                styles.fieldInput,
                { fontFamily: fontFamily("mono") },
                focused && styles.fieldInputFocused,
                style,
            ]}
            {...props}
        />
    );
}

function EditField({ icon, label, ...props }) {
    return (
        <View style={styles.field}>
            <FieldLabel icon={icon} label={label} />
            <FieldInput accessibilityLabel={label.toLowerCase()} {...props} />
        </View>
    );
}

// Lista de prefijos con el marco de los modales de la app
function PrefixPicker({ visible, selected, onSelect, onClose }) {
    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            statusBarTranslucent
            onRequestClose={onClose}
        >
            <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Cerrar">
                <Pressable style={styles.pickerCard} onPress={() => {}} accessible={false}>
                    <View style={styles.pickerHeader}>
                        <Text font="sansBold" style={styles.pickerTitle} accessibilityRole="header">
                            Prefijo del teléfono
                        </Text>
                        <Pressable
                            onPress={onClose}
                            hitSlop={10}
                            accessibilityRole="button"
                            accessibilityLabel="Cerrar"
                        >
                            <Ionicons name="close" size={20} color={colors.textMuted} />
                        </Pressable>
                    </View>
                    <FlatList
                        data={PHONE_PREFIXES}
                        keyExtractor={(item) => item.code}
                        renderItem={({ item }) => {
                            const active = item.code === selected;
                            return (
                                <Pressable
                                    onPress={() => onSelect(item.code)}
                                    accessibilityRole="radio"
                                    accessibilityState={{ checked: active }}
                                    style={({ pressed }) => [
                                        styles.prefixOption,
                                        active && styles.prefixOptionActive,
                                        pressed && styles.pressed,
                                    ]}
                                >
                                    <Text
                                        font={active ? "sansBold" : "sans"}
                                        color={active ? colors.primary : colors.text}
                                        style={styles.flex}
                                    >
                                        {item.label}
                                    </Text>
                                    {active && (
                                        <Ionicons
                                            name="checkmark"
                                            size={18}
                                            color={colors.primary}
                                        />
                                    )}
                                </Pressable>
                            );
                        }}
                    />
                </Pressable>
            </Pressable>
        </Modal>
    );
}

// Enlace a otra sección de la cuenta (Mis eventos, Mis valoraciones)
function ProfileLink({ icon, title, text, onPress }) {
    return (
        <Pressable
            onPress={onPress}
            accessibilityRole="button"
            style={({ pressed }) => [styles.link, pressed && styles.linkPressed]}
        >
            <Ionicons name={icon} size={24} color={colors.primary} />
            <View style={styles.flex}>
                <Text font="sansBold" style={styles.linkTitle}>
                    {title}
                </Text>
                <Text color={colors.textMuted} style={styles.linkText}>
                    {text}
                </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.iconMuted} />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    content: { paddingTop: spacing.lg, paddingBottom: spacing.xl, gap: spacing.lg },
    flex: { flex: 1 },
    pressed: { opacity: 0.7 },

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
    photoUpload: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        paddingVertical: 9,
        backgroundColor: "rgba(61, 39, 29, 0.72)",
    },
    photoUploadText: { fontSize: 13 },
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
    fieldInput: {
        minHeight: 40,
        paddingHorizontal: 8,
        borderTopLeftRadius: 6,
        borderTopRightRadius: 6,
        backgroundColor: "rgba(255, 255, 255, 0.75)",
    },
    fieldInputFocused: {
        borderBottomColor: colors.primary,
        borderBottomWidth: 2,
        borderStyle: "solid",
    },
    phoneRow: { flexDirection: "row", alignItems: "stretch", gap: spacing.xs },
    prefix: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingHorizontal: 10,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: "#d9c9b6",
        backgroundColor: "rgba(255, 255, 255, 0.75)",
    },
    prefixText: { fontSize: 14, color: colors.text },

    actions: { flexDirection: "row", gap: spacing.sm },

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

    links: { gap: spacing.sm },
    link: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        paddingVertical: 16,
        paddingHorizontal: 18,
    },
    linkPressed: { backgroundColor: colors.surfaceMuted },
    linkTitle: { fontSize: 15, color: colors.text },
    linkText: { fontSize: 13, lineHeight: 18, marginTop: 2 },

    backdrop: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: spacing.lg,
        backgroundColor: "rgba(61, 39, 29, 0.72)",
    },
    pickerCard: {
        width: "100%",
        maxWidth: 360,
        maxHeight: "75%",
        paddingTop: 22,
        paddingBottom: 12,
        borderRadius: 24,
        backgroundColor: colors.surface,
        elevation: 12,
    },
    pickerHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 22,
        marginBottom: spacing.sm,
    },
    pickerTitle: { fontSize: 18, color: colors.text },
    prefixOption: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 13,
        paddingHorizontal: 22,
    },
    prefixOptionActive: { backgroundColor: "#fbf4ec" },
});
