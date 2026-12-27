// "Crear evento" (botón de la cabecera), como CreateEvent.jsx de la web:
// información básica, ubicación con autocompletado, fecha y horario,
// categoría y etiquetas, imagen principal y galería, y consejos.
// Para publicar hace falta tener teléfono y dirección en el perfil (si no,
// el modal "Perfil incompleto" lleva a completarlo, como en la web).
// "Publicar evento" sube las fotos, crea el evento y abre su detalle.
// Con ?eventId=… (desde Mis eventos) es "Editar evento": carga el evento en el
// formulario, sube solo las fotos nuevas y "Actualizar evento" lo guarda,
// avisa con "¡Evento actualizado!" y vuelve a Mis eventos.
import { useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as ImagePicker from "expo-image-picker";
import { colors, palette, spacing } from "@desvan/shared/theme";
import { authService, eventService, uploadService } from "@desvan/shared/services";
import { useStore } from "../lib/store";
import { preparePhoto } from "../lib/photo";
import { fontFamily } from "../lib/fonts";
import { images } from "../lib/images";
import { AddressAutocomplete } from "../components/AddressAutocomplete";
import { AuthGate } from "../components/AuthGate";
import { ConfirmModal } from "../components/ConfirmModal";
import { DateTimeModal } from "../components/DateTimeModal";
import { Button, ErrorState, Loader, PageHeader, Text } from "../components/ui";

const EVENT_TYPES = [
    { value: "publico", label: "Público", icon: "globe-outline" },
    { value: "privado", label: "Privado", icon: "lock-closed-outline" },
];
const DESCRIPTION_MAX = 500;
const PICKER_TITLES = {
    startDate: "Fecha de inicio",
    endDate: "Fecha de fin",
    startTime: "Hora de inicio",
    endTime: "Hora de fin",
};
const GALLERY_MAX = 5;

const TIPS = [
    {
        icon: "checkmark-circle",
        title: "Sé claro y específico",
        text: "Incluye toda la información importante sobre tu evento.",
    },
    {
        icon: "chatbubble-ellipses",
        title: "Añade una buena descripción",
        text: "Cuéntales a los asistentes qué podrán encontrar y disfrutar.",
    },
    {
        icon: "clipboard",
        title: "Revisa los detalles",
        text: "Asegúrate de que las fechas, horarios y ubicación sean correctos.",
    },
    {
        icon: "megaphone",
        title: "¡Promociónalo!",
        text: "Comparte tu evento para que más personas puedan verlo.",
    },
];

const EMPTY_FORM = {
    title: "",
    event_type: "",
    description: "",
    max_capacity: "",
    exact_address: "",
    latitude: null,
    longitude: null,
    startDate: null, // Date (solo el día)
    endDate: null,
    startTime: null, // Date (solo la hora)
    endTime: null,
    category_id: null,
};

const dateFormat = new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
});
const timeFormat = new Intl.DateTimeFormat("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
});

const pad = (n) => String(n).padStart(2, "0");
const dayString = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const startOfToday = () => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
};
// Día de una fecha + hora de otra, en la hora local del móvil
const combine = (day, time) =>
    new Date(day.getFullYear(), day.getMonth(), day.getDate(), time.getHours(), time.getMinutes());

// Foto ya subida (al editar): se guarda como { uri, remote: true } para
// tratarla igual que las elegidas en la galería del móvil
const remoteImage = (url) => (url ? { uri: url, remote: true } : null);

// Evento de la API → valores del formulario (fechas y horas en hora local)
function eventToForm(event) {
    const start = event.start_time ? new Date(event.start_time) : null;
    const end = event.end_time ? new Date(event.end_time) : null;
    const day = (date, fallback) => {
        const d = date ?? (fallback ? new Date(fallback) : null);
        if (!d || Number.isNaN(d.getTime())) return null;
        return new Date(d.getFullYear(), d.getMonth(), d.getDate());
    };
    return {
        title: event.title ?? "",
        event_type: event.event_type ?? "",
        description: event.description ?? "",
        max_capacity: event.max_capacity ? String(event.max_capacity) : "",
        exact_address: event.exact_address ?? "",
        latitude: event.latitude ?? null,
        longitude: event.longitude ?? null,
        startDate: day(start, event.start_date),
        endDate: day(end, event.end_date),
        startTime: start,
        endTime: end,
        category_id: event.event_categories?.[0]?.category?.id ?? null,
    };
}

// URL de una foto: la que ya tenía o la que devuelve al subirla
async function photoUrl(image, folder) {
    if (image.remote) return image.uri;
    const uploaded = await uploadService.uploadImage(await preparePhoto(image), folder);
    return uploaded.url;
}

export default function CreateEvent() {
    return (
        <AuthGate
            icon="megaphone-outline"
            title="Crea tu evento"
            message="Inicia sesión para publicar tu rastro, feria o mercado."
        >
            <CreateEventForm />
        </AuthGate>
    );
}

function CreateEventForm() {
    const { store, dispatch } = useStore();
    const { eventId } = useLocalSearchParams();
    const editingId = eventId ? Number(eventId) : null;
    // Al editar: "loading" mientras se pide el evento, "error" si falla
    const [loadState, setLoadState] = useState(editingId ? "loading" : "ready");
    const [form, setForm] = useState(EMPTY_FORM);
    const [tagIds, setTagIds] = useState([]);
    const [cover, setCover] = useState(null); // foto elegida (o la que ya tenía)
    const [gallery, setGallery] = useState([]);
    const [categories, setCategories] = useState([]);
    const [tags, setTags] = useState([]);
    // Selector de fecha u hora: cuál es ({ field, mode }) y si está abierto.
    // Se guarda por separado para que no cambie mientras se cierra.
    const [picker, setPicker] = useState(null);
    const [pickerOpen, setPickerOpen] = useState(false);
    const [publishing, setPublishing] = useState(false);
    const [error, setError] = useState(null); // { title, message }
    const [updated, setUpdated] = useState(false); // aviso tras editar
    // null = aún se está comprobando (no se enseña "Perfil incompleto")
    const [verified, setVerified] = useState(store.user?.is_verified ? true : null);

    useEffect(() => {
        eventService.getCategories().then((res) => {
            if (res?.data) setCategories(res.data);
        });
        eventService.getTags().then((res) => {
            if (Array.isArray(res)) setTags(res);
        });
        // Se piden los datos del usuario por si ha completado el perfil en la web
        authService
            .getMe()
            .then((data) => {
                const fresh = data?.data ?? data;
                if (!fresh?.id) throw new Error("sin datos");
                dispatch({ type: "auth", payload: { user: fresh } });
                setVerified(Boolean(fresh.is_verified));
            })
            // sin conexión: se usa lo que ya se sabía del usuario
            .catch(() => setVerified(Boolean(store.user?.is_verified)));
        // solo al abrir la pantalla
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const loadEvent = async () => {
        setLoadState("loading");
        const resp = await eventService.getEvent(editingId).catch(() => null);
        const event = resp?.data;
        if (!event?.id) {
            setLoadState("error");
            return;
        }
        setForm(eventToForm(event));
        setTagIds((event.event_tags ?? []).map((et) => et.tag?.id).filter(Boolean));
        setCover(remoteImage(event.image_url?.cover));
        setGallery((event.image_url?.gallery ?? []).map(remoteImage).filter(Boolean));
        setLoadState("ready");
    };

    useEffect(() => {
        if (editingId) loadEvent();
        // solo al abrir la pantalla
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [editingId]);

    const setField = (name) => (value) => setForm((prev) => ({ ...prev, [name]: value }));

    const toggleTag = (id) =>
        setTagIds((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]));

    const pickCover = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [16, 9],
            quality: 0.7,
        }).catch(() => null);
        if (result && !result.canceled && result.assets?.[0]) setCover(result.assets[0]);
    };

    const addToGallery = async () => {
        const left = GALLERY_MAX - gallery.length;
        if (left <= 0) return;
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsMultipleSelection: true,
            selectionLimit: left,
            quality: 0.7,
        }).catch(() => null);
        if (result && !result.canceled && result.assets?.length) {
            setGallery((prev) => [...prev, ...result.assets].slice(0, GALLERY_MAX));
        }
    };

    // Fecha u hora elegida en el selector
    const applyPick = (field, value) => {
        setForm((prev) => {
            const next = { ...prev, [field]: value };
            // si el fin queda antes del inicio, se mueve al mismo día
            if (field === "startDate" && prev.endDate && prev.endDate < value) {
                next.endDate = value;
            }
            return next;
        });
    };

    const today = startOfToday();
    // Valor con el que se abre el selector: lo ya elegido o uno razonable
    const pickerValue = (field, mode) => {
        if (form[field]) return form[field];
        if (field === "endDate") return form.startDate ?? today;
        if (mode === "date") return today;
        const hour = new Date();
        hour.setMinutes(0, 0, 0);
        return hour;
    };
    // Días que se pueden elegir: desde hoy, y el fin desde el inicio
    const minimumDate = (field, mode) =>
        mode !== "date" ? undefined : field === "endDate" ? (form.startDate ?? today) : today;

    const openPicker = (field, mode) => {
        setPicker({ field, mode });
        setPickerOpen(true);
    };

    const validate = () => {
        const missing = [];
        if (!form.title.trim()) missing.push("Nombre del evento");
        if (!form.event_type) missing.push("Tipo de evento");
        if (!form.description.trim()) missing.push("Descripción");
        if (form.event_type === "privado") {
            const cap = Number(form.max_capacity);
            if (!form.max_capacity || !Number.isInteger(cap) || cap <= 0) {
                missing.push("Aforo máximo válido");
            }
        }
        if (!form.exact_address.trim()) missing.push("Dirección");
        if (!form.startDate) missing.push("Fecha de inicio");
        if (!form.endDate) missing.push("Fecha de fin");
        if (!form.startTime) missing.push("Hora de inicio");
        if (!form.endTime) missing.push("Hora de fin");
        if (!form.category_id) missing.push("Categoría");

        if (missing.length) {
            return {
                title:
                    missing.length === 1
                        ? "Falta un campo obligatorio"
                        : "Faltan campos obligatorios",
                message: `Completa: ${missing.join(", ")}.`,
            };
        }
        const start = combine(form.startDate, form.startTime);
        const end = combine(form.endDate, form.endTime);
        if (end <= start) {
            return {
                title: "Revisa el horario",
                message: "El evento tiene que terminar después de empezar.",
            };
        }
        return null;
    };

    const publish = async () => {
        const problem = validate();
        if (problem) {
            setError(problem);
            return;
        }

        setPublishing(true);
        // Al editar se manda siempre (null si no queda ninguna), así quitar una
        // foto también se guarda
        let image_url = editingId ? null : undefined;
        try {
            if (cover || gallery.length) {
                image_url = {};
                if (cover) image_url.cover = await photoUrl(cover, "events");
                if (gallery.length) {
                    image_url.gallery = [];
                    for (const image of gallery) {
                        image_url.gallery.push(await photoUrl(image, "events/gallery"));
                    }
                }
            }
        } catch {
            setPublishing(false);
            setError({
                title: "No se han podido subir las fotos",
                message: editingId
                    ? "Comprueba tu conexión e inténtalo de nuevo. Los cambios aún no se han guardado."
                    : "Comprueba tu conexión e inténtalo de nuevo. El evento aún no se ha publicado.",
            });
            return;
        }

        const payload = {
            title: form.title.trim(),
            event_type: form.event_type,
            description: form.description.trim(),
            exact_address: form.exact_address.trim(),
            latitude: form.latitude,
            longitude: form.longitude,
            start_date: dayString(form.startDate),
            end_date: dayString(form.endDate),
            start_time: combine(form.startDate, form.startTime).toISOString(),
            end_time: combine(form.endDate, form.endTime).toISOString(),
            category_id: form.category_id,
            tag_ids: tagIds,
            ...(form.event_type === "privado"
                ? { max_capacity: Number(form.max_capacity) }
                : editingId
                  ? { max_capacity: null } // al pasar a público ya no hay aforo
                  : {}),
            ...(image_url !== undefined ? { image_url } : {}),
        };

        if (editingId) {
            const data = await eventService.updateEvent(editingId, payload).catch(() => null);
            setPublishing(false);
            if (data) {
                setUpdated(true); // al cerrar el aviso vuelve a Mis eventos
                return;
            }
            setError({
                title: "No se ha actualizado el evento",
                message:
                    "Ha habido un problema al guardar los cambios. Comprueba tu conexión e inténtalo de nuevo.",
            });
            return;
        }

        const data = await eventService.createEvent(payload);
        setPublishing(false);
        if (data?.success && data?.data) {
            // Se cierra el formulario (está encima de las pestañas) y se abre el
            // detalle del evento nuevo, como hace la web
            router.back();
            router.navigate(`/evento/${data.data}`);
            return;
        }
        setError({
            title: "No se ha publicado el evento",
            message:
                "Ha habido un problema al guardarlo. Comprueba tu conexión y que tu perfil tenga teléfono y dirección, e inténtalo de nuevo.",
        });
    };

    if (loadState !== "ready") {
        return loadState === "error" ? (
            <ErrorState message="No hemos podido cargar el evento." onRetry={loadEvent} />
        ) : (
            <Loader message="Cargando el evento…" style={styles.loader} />
        );
    }

    return (
        <>
            <ScrollView
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
                automaticallyAdjustKeyboardInsets
            >
                <PageHeader
                    title={editingId ? "Editar evento" : "Crea tu evento"}
                    subtitle={
                        editingId
                            ? "Actualiza los datos de tu rastro, feria o mercado."
                            : "Comparte tu rastro, feria o mercado con la comunidad de Desván."
                    }
                />

                <Section icon="create-outline" title="Información básica">
                    <Field label="Nombre del evento" required>
                        <FormInput
                            value={form.title}
                            onChangeText={setField("title")}
                            placeholder="Ej: Rastro de San Fernando"
                            accessibilityLabel="Nombre del evento"
                            maxLength={120}
                        />
                    </Field>

                    <Field label="Tipo de evento" required>
                        <View style={styles.typeRow}>
                            {EVENT_TYPES.map((type) => {
                                const active = form.event_type === type.value;
                                return (
                                    <Pressable
                                        key={type.value}
                                        onPress={() => setField("event_type")(type.value)}
                                        accessibilityRole="radio"
                                        accessibilityState={{ checked: active }}
                                        style={({ pressed }) => [
                                            styles.typeOption,
                                            active && styles.typeOptionActive,
                                            pressed && styles.pressed,
                                        ]}
                                    >
                                        <Ionicons
                                            name={type.icon}
                                            size={18}
                                            color={active ? colors.textOnPrimary : colors.primary}
                                        />
                                        <Text
                                            font="sansBold"
                                            color={active ? colors.textOnPrimary : colors.text}
                                            style={styles.typeText}
                                        >
                                            {type.label}
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </View>
                    </Field>

                    <Field label="Descripción" required>
                        <FormInput
                            value={form.description}
                            onChangeText={setField("description")}
                            placeholder="Cuéntanos más sobre tu evento..."
                            accessibilityLabel="Descripción"
                            multiline
                            maxLength={DESCRIPTION_MAX}
                            style={styles.textarea}
                        />
                        <Text color={colors.placeholder} style={styles.counter}>
                            {form.description.length}/{DESCRIPTION_MAX}
                        </Text>
                    </Field>

                    {form.event_type === "privado" && (
                        <Field label="Aforo máximo" required hint="Número máximo de asistentes">
                            <FormInput
                                value={form.max_capacity}
                                onChangeText={(text) =>
                                    setField("max_capacity")(text.replace(/[^0-9]/g, ""))
                                }
                                placeholder="Ej: 50"
                                accessibilityLabel="Aforo máximo"
                                keyboardType="number-pad"
                                maxLength={5}
                            />
                        </Field>
                    )}
                </Section>

                <Section icon="location-outline" title="Ubicación">
                    <Field
                        label="Dirección"
                        required
                        hint="Escribe para buscar y selecciona una opción de la lista"
                    >
                        <AddressAutocomplete
                            value={form.exact_address}
                            onChangeText={(text) =>
                                setForm((prev) => ({
                                    ...prev,
                                    exact_address: text,
                                    latitude: null,
                                    longitude: null,
                                }))
                            }
                            onSelect={(place) =>
                                setForm((prev) => ({
                                    ...prev,
                                    exact_address: place.address,
                                    latitude: place.lat,
                                    longitude: place.lon,
                                }))
                            }
                            placeholder="Busca una dirección o lugar..."
                            accessibilityLabel="Dirección"
                            renderInput={(props) => <FormInput {...props} />}
                        />
                    </Field>
                </Section>

                <Section icon="calendar-outline" title="Fecha y horario">
                    <View style={styles.row}>
                        <Field label="Fecha de inicio" required style={styles.flex}>
                            <PickerField
                                icon="calendar-outline"
                                text={form.startDate && dateFormat.format(form.startDate)}
                                placeholder="Elegir día"
                                onPress={() => openPicker("startDate", "date")}
                            />
                        </Field>
                        <Field label="Fecha de fin" required style={styles.flex}>
                            <PickerField
                                icon="calendar-outline"
                                text={form.endDate && dateFormat.format(form.endDate)}
                                placeholder="Elegir día"
                                onPress={() => openPicker("endDate", "date")}
                            />
                        </Field>
                    </View>
                    <View style={styles.row}>
                        <Field label="Hora de inicio" required style={styles.flex}>
                            <PickerField
                                icon="time-outline"
                                text={form.startTime && timeFormat.format(form.startTime)}
                                placeholder="Elegir hora"
                                onPress={() => openPicker("startTime", "time")}
                            />
                        </Field>
                        <Field label="Hora de fin" required style={styles.flex}>
                            <PickerField
                                icon="time-outline"
                                text={form.endTime && timeFormat.format(form.endTime)}
                                placeholder="Elegir hora"
                                onPress={() => openPicker("endTime", "time")}
                            />
                        </Field>
                    </View>
                </Section>

                <Section icon="pricetag-outline" title="Categoría y etiquetas">
                    <Field label="Categoría" required>
                        <View style={styles.chips}>
                            {categories.map((category) => (
                                <Chip
                                    key={category.id}
                                    label={category.name}
                                    active={form.category_id === category.id}
                                    onPress={() => setField("category_id")(category.id)}
                                    radio
                                />
                            ))}
                        </View>
                    </Field>
                    <Field label="Qué se puede encontrar" hint="Selecciona todo lo que aplique">
                        <View style={styles.chips}>
                            {tags.map((tag) => (
                                <Chip
                                    key={tag.id}
                                    label={tag.name}
                                    active={tagIds.includes(tag.id)}
                                    onPress={() => toggleTag(tag.id)}
                                />
                            ))}
                        </View>
                    </Field>
                </Section>

                <Section icon="image-outline" title="Imagen del evento">
                    <Pressable
                        onPress={pickCover}
                        accessibilityRole="button"
                        accessibilityLabel={
                            cover ? "Cambiar imagen principal" : "Subir imagen principal"
                        }
                        style={({ pressed }) => [
                            styles.uploadZone,
                            pressed && styles.uploadZonePressed,
                        ]}
                    >
                        {cover ? (
                            <>
                                <Image source={{ uri: cover.uri }} style={styles.coverPreview} />
                                <RemoveButton
                                    large
                                    label="Quitar imagen principal"
                                    onPress={() => setCover(null)}
                                />
                            </>
                        ) : (
                            <>
                                <Ionicons
                                    name="cloud-upload-outline"
                                    size={30}
                                    color={colors.primary}
                                    style={styles.uploadIcon}
                                />
                                <Text
                                    font="sansBold"
                                    color={colors.primary}
                                    style={styles.uploadText}
                                >
                                    Sube una imagen principal
                                </Text>
                                <Text color={colors.placeholder} style={styles.hint}>
                                    Elige una foto de la galería del móvil
                                </Text>
                            </>
                        )}
                    </Pressable>

                    {gallery.length > 0 && (
                        <View style={styles.thumbs}>
                            {gallery.map((image, i) => (
                                <View key={image.uri} style={styles.thumb}>
                                    <Image source={{ uri: image.uri }} style={styles.thumbImage} />
                                    <RemoveButton
                                        label={`Quitar imagen ${i + 1}`}
                                        onPress={() =>
                                            setGallery((prev) => prev.filter((_, j) => j !== i))
                                        }
                                    />
                                </View>
                            ))}
                        </View>
                    )}

                    {gallery.length < GALLERY_MAX && (
                        <Pressable
                            onPress={addToGallery}
                            accessibilityRole="button"
                            style={({ pressed }) => [
                                styles.addImages,
                                pressed && styles.uploadZonePressed,
                            ]}
                        >
                            <Ionicons name="add" size={18} color={colors.primary} />
                            <Text
                                font="sansBold"
                                color={colors.primary}
                                style={styles.addImagesText}
                            >
                                Añadir más imágenes ({gallery.length}/{GALLERY_MAX})
                            </Text>
                        </Pressable>
                    )}
                </Section>

                <View style={styles.tips}>
                    <Text font="sansBold" style={styles.tipsTitle}>
                        Consejos para un buen evento
                    </Text>
                    <View style={styles.tipsList}>
                        {TIPS.map((tip) => (
                            <View key={tip.title} style={styles.tip}>
                                <Ionicons name={tip.icon} size={18} color={colors.primary} />
                                <View style={styles.flex}>
                                    <Text font="sansBold" style={styles.tipTitle}>
                                        {tip.title}
                                    </Text>
                                    <Text color={colors.textMuted} style={styles.tipText}>
                                        {tip.text}
                                    </Text>
                                </View>
                            </View>
                        ))}
                    </View>
                    <Image
                        source={images.mascotDetail}
                        style={styles.mascot}
                        resizeMode="contain"
                        accessible={false}
                    />
                </View>

                <Button
                    title={editingId ? "Actualizar evento" : "Publicar evento"}
                    icon={editingId ? "save-outline" : "megaphone-outline"}
                    onPress={publish}
                    loading={publishing}
                />
            </ScrollView>

            <DateTimeModal
                visible={pickerOpen}
                mode={picker?.mode}
                title={picker && PICKER_TITLES[picker.field]}
                value={picker && pickerValue(picker.field, picker.mode)}
                minimumDate={picker && minimumDate(picker.field, picker.mode)}
                onConfirm={(value) => {
                    applyPick(picker.field, value);
                    setPickerOpen(false);
                }}
                onClose={() => setPickerOpen(false)}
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
                visible={updated}
                icon="checkmark-circle"
                title="¡Evento actualizado!"
                message={
                    <>
                        Los cambios de{" "}
                        <Text font="sansBold" style={styles.modalBold}>
                            {form.title.trim() || "tu evento"}
                        </Text>{" "}
                        se han guardado correctamente.
                    </>
                }
                confirmLabel="Entendido"
                onClose={() => {
                    setUpdated(false);
                    router.back(); // vuelve a Mis eventos, que se recarga
                }}
            />
            <ConfirmModal
                visible={verified === false && !editingId}
                icon="id-card-outline"
                title="Perfil incompleto"
                message="Para publicar eventos en el Desván necesitas tener tu teléfono de contacto y tu dirección registrados en tu perfil. Una vez completados, tu identidad quedará verificada y podrás crear eventos."
                cancelLabel="Volver"
                confirmLabel="Completar mi perfil"
                onConfirm={() => router.navigate("/perfil")}
                onClose={() => router.back()}
            />
        </>
    );
}

function Section({ icon, title, children }) {
    return (
        <View style={styles.section}>
            <View style={styles.sectionHeader}>
                <Ionicons name={icon} size={19} color={colors.primary} />
                <Text font="sansBold" style={styles.sectionTitle} accessibilityRole="header">
                    {title}
                </Text>
            </View>
            {children}
        </View>
    );
}

function Field({ label, required, hint, style, children }) {
    return (
        <View style={[styles.field, style]}>
            <Text font="sansBold" style={styles.label}>
                {label}
                {required ? <Text color={colors.primary}> *</Text> : null}
            </Text>
            {children}
            {hint ? (
                <Text color={colors.placeholder} style={styles.hint}>
                    {hint}
                </Text>
            ) : null}
        </View>
    );
}

// Campo de texto de la web (.form-group input): borde fino, fondo gris
// claro y borde más oscuro al escribir
function FormInput({ style, onFocus, onBlur, ...props }) {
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
                styles.input,
                { fontFamily: fontFamily("sans") },
                focused && styles.inputFocused,
                style,
            ]}
        />
    );
}

// Botón con aspecto de campo que abre el selector de fecha u hora
function PickerField({ icon, text, placeholder, onPress }) {
    return (
        <Pressable
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={text || placeholder}
            style={({ pressed }) => [
                styles.input,
                styles.pickerField,
                pressed && styles.inputFocused,
            ]}
        >
            <Ionicons name={icon} size={16} color={colors.iconMuted} />
            <Text
                numberOfLines={1}
                color={text ? colors.text : colors.placeholder}
                style={styles.pickerText}
            >
                {text || placeholder}
            </Text>
        </Pressable>
    );
}

// Píldora de categoría (una) o etiqueta (varias), como .tag-chip de la web
function Chip({ label, active, onPress, radio = false }) {
    return (
        <Pressable
            onPress={onPress}
            accessibilityRole={radio ? "radio" : "checkbox"}
            accessibilityState={{ checked: active }}
            style={({ pressed }) => [
                styles.chip,
                active && styles.chipActive,
                pressed && styles.pressed,
            ]}
        >
            {active && <Ionicons name="checkmark" size={14} color={colors.textOnPrimary} />}
            <Text
                font="sansMedium"
                color={active ? colors.textOnPrimary : colors.text}
                style={styles.chipText}
            >
                {label}
            </Text>
        </Pressable>
    );
}

function RemoveButton({ label, onPress, large = false }) {
    return (
        <Pressable
            onPress={onPress}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={label}
            style={({ pressed }) => [
                styles.remove,
                large && styles.removeLarge,
                pressed && styles.removePressed,
            ]}
        >
            <Ionicons name="close" size={large ? 16 : 12} color={palette.white} />
        </Pressable>
    );
}

const CARD_BORDER = "#f0d9be";
const UPLOAD_BORDER = "#dfc9b4";

const styles = StyleSheet.create({
    content: { padding: spacing.md, paddingBottom: spacing.xl, gap: spacing.lg },
    loader: { flex: 1 },
    flex: { flex: 1 },
    pressed: { opacity: 0.8 },

    section: {
        padding: spacing.lg,
        gap: spacing.md,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: CARD_BORDER,
        backgroundColor: colors.surface,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 },
    sectionTitle: { fontSize: 17, color: colors.text },

    field: { gap: 6 },
    label: { fontSize: 13, color: colors.text },
    hint: { fontSize: 12, lineHeight: 17 },
    row: { flexDirection: "row", gap: spacing.sm },

    input: {
        minHeight: 46,
        paddingHorizontal: 13,
        paddingVertical: 10,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 8,
        backgroundColor: "#fafafa",
        fontSize: 15,
        color: colors.text,
    },
    inputFocused: { borderColor: colors.borderFocus, backgroundColor: colors.surface },
    textarea: { minHeight: 120, textAlignVertical: "top" },
    counter: { fontSize: 12, textAlign: "right" },

    typeRow: { flexDirection: "row", gap: spacing.sm },
    typeOption: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        minHeight: 46,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: "#fafafa",
    },
    typeOptionActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    typeText: { fontSize: 15 },

    pickerField: { flexDirection: "row", alignItems: "center", gap: 8 },
    pickerText: { flex: 1, fontSize: 14 },

    chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    chip: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: colors.cardBorder,
        backgroundColor: colors.chip,
    },
    chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    chipText: { fontSize: 13.5 },

    uploadZone: {
        minHeight: 140,
        alignItems: "center",
        justifyContent: "center",
        padding: spacing.lg,
        borderRadius: 12,
        borderWidth: 2,
        borderStyle: "dashed",
        borderColor: UPLOAD_BORDER,
        backgroundColor: "#fbeee1",
    },
    uploadZonePressed: { borderColor: colors.primary },
    uploadIcon: { opacity: 0.75, marginBottom: 6 },
    uploadText: { fontSize: 15, marginBottom: 2 },
    coverPreview: { width: "100%", aspectRatio: 16 / 9, borderRadius: 8 },

    thumbs: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    thumb: {
        width: 70,
        height: 52,
        borderRadius: 8,
        overflow: "hidden",
        borderWidth: 2,
        borderColor: palette.sand400,
    },
    thumbImage: { width: "100%", height: "100%" },
    remove: {
        position: "absolute",
        top: 3,
        right: 3,
        width: 20,
        height: 20,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(0, 0, 0, 0.6)",
    },
    removeLarge: { top: 22, right: 22, width: 30, height: 30, borderRadius: 15 },
    removePressed: { backgroundColor: "rgba(180, 30, 20, 0.85)" },
    addImages: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        minHeight: 44,
        borderRadius: 10,
        borderWidth: 1.5,
        borderStyle: "dashed",
        borderColor: UPLOAD_BORDER,
    },
    addImagesText: { fontSize: 14 },

    tips: {
        overflow: "hidden",
        borderRadius: 14,
        borderWidth: 1,
        borderColor: CARD_BORDER,
        backgroundColor: colors.surface,
    },
    tipsTitle: {
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
        fontSize: 16,
        textAlign: "center",
        color: colors.text,
        backgroundColor: CARD_BORDER,
    },
    tipsList: { padding: spacing.lg, gap: spacing.md },
    tip: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
    tipTitle: { fontSize: 14, color: colors.text },
    tipText: { fontSize: 13.5, lineHeight: 19, marginTop: 1 },
    mascot: { alignSelf: "center", width: 120, height: 120, marginBottom: spacing.md },
    modalBold: { color: colors.text },
});
