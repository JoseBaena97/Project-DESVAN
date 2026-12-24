// Selector de fecha u hora con el diseño de los modales de la app (el de
// ConfirmModal): fondo marrón translúcido, tarjeta blanca redondeada, título
// con icono y cierre, y botones en píldora. Sustituye a los diálogos del
// sistema, que no seguían el estilo de la app ni su idioma.
//   <DateTimeModal
//       visible={open}
//       mode="date"            // o "time"
//       title="Fecha de inicio"
//       value={fecha}          // Date con el que se abre
//       minimumDate={hoy}      // solo en "date": días anteriores desactivados
//       onConfirm={(date) => …}
//       onClose={() => setOpen(false)}
//   />
import { useEffect, useState } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, spacing } from "@desvan/shared/theme";
import { Text } from "./ui";

const WEEKDAYS = ["L", "M", "X", "J", "V", "S", "D"];
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5);

const monthFormat = new Intl.DateTimeFormat("es-ES", { month: "long", year: "numeric" });
const longDateFormat = new Intl.DateTimeFormat("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
});

const pad = (n) => String(n).padStart(2, "0");
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const startOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1);
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a, b) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

export function DateTimeModal({
    visible,
    mode = "date",
    title,
    value,
    minimumDate,
    onConfirm,
    onClose,
}) {
    const [draft, setDraft] = useState(value ?? new Date());
    const [month, setMonth] = useState(startOfMonth(value ?? new Date()));

    // Cada vez que se abre, empieza en el valor actual
    useEffect(() => {
        if (!visible) return;
        const initial = value ?? new Date();
        setDraft(initial);
        setMonth(startOfMonth(initial));
        // solo al abrir
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [visible]);

    const isDate = mode === "date";
    const summary = isDate
        ? capitalize(longDateFormat.format(draft))
        : `${pad(draft.getHours())}:${pad(draft.getMinutes())}`;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            statusBarTranslucent
            onRequestClose={onClose}
        >
            <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Cerrar">
                {/* Pressable interior: los toques en la tarjeta no cierran el modal */}
                <Pressable style={styles.card} onPress={() => {}} accessible={false}>
                    <View style={styles.header}>
                        <View style={styles.titleRow}>
                            <View style={styles.icon}>
                                <Ionicons
                                    name={isDate ? "calendar-outline" : "time-outline"}
                                    size={20}
                                    color={colors.primary}
                                />
                            </View>
                            <Text font="sansBold" style={styles.title} accessibilityRole="header">
                                {title}
                            </Text>
                        </View>
                        <Pressable
                            onPress={onClose}
                            hitSlop={10}
                            accessibilityRole="button"
                            accessibilityLabel="Cerrar"
                            style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
                        >
                            <Ionicons name="close" size={20} color={colors.textMuted} />
                        </Pressable>
                    </View>

                    <Text font="serif" style={[styles.summary, !isDate && styles.summaryTime]}>
                        {summary}
                    </Text>

                    {isDate ? (
                        <Calendar
                            month={month}
                            onMonthChange={setMonth}
                            selected={draft}
                            minimumDate={minimumDate}
                            onSelect={setDraft}
                        />
                    ) : (
                        <TimeGrid value={draft} onChange={setDraft} />
                    )}

                    <View style={styles.actions}>
                        <Pressable
                            onPress={onClose}
                            accessibilityRole="button"
                            style={({ pressed }) => [
                                styles.btn,
                                styles.cancel,
                                pressed && styles.pressed,
                            ]}
                        >
                            <Text font="sansBold" color={colors.textMuted} style={styles.btnText}>
                                Cancelar
                            </Text>
                        </Pressable>
                        <Pressable
                            onPress={() => onConfirm?.(draft)}
                            accessibilityRole="button"
                            style={({ pressed }) => [
                                styles.btn,
                                styles.confirm,
                                pressed && styles.confirmPressed,
                            ]}
                        >
                            <Text
                                font="sansBold"
                                color={colors.textOnPrimary}
                                style={styles.btnText}
                            >
                                Aceptar
                            </Text>
                        </Pressable>
                    </View>
                </Pressable>
            </Pressable>
        </Modal>
    );
}

function Calendar({ month, onMonthChange, selected, minimumDate, onSelect }) {
    const today = new Date();
    const min = minimumDate ? startOfDay(minimumDate) : null;
    const canGoBack = !min || month > startOfMonth(min);

    const year = month.getFullYear();
    const monthIndex = month.getMonth();
    const offset = (month.getDay() + 6) % 7; // la semana empieza en lunes
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const cells = [
        ...Array.from({ length: offset }, () => null),
        ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, monthIndex, i + 1)),
    ];

    const shift = (delta) => onMonthChange(new Date(year, monthIndex + delta, 1));

    return (
        <View>
            <View style={styles.monthRow}>
                <Pressable
                    onPress={() => shift(-1)}
                    disabled={!canGoBack}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Mes anterior"
                    style={({ pressed }) => [
                        styles.monthBtn,
                        !canGoBack && styles.disabled,
                        pressed && styles.pressed,
                    ]}
                >
                    <Ionicons name="chevron-back" size={20} color={colors.primary} />
                </Pressable>
                <Text font="sansBold" style={styles.monthLabel}>
                    {capitalize(monthFormat.format(month))}
                </Text>
                <Pressable
                    onPress={() => shift(1)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Mes siguiente"
                    style={({ pressed }) => [styles.monthBtn, pressed && styles.pressed]}
                >
                    <Ionicons name="chevron-forward" size={20} color={colors.primary} />
                </Pressable>
            </View>

            <View style={styles.grid}>
                {WEEKDAYS.map((day) => (
                    <View key={day} style={styles.cell}>
                        <Text font="sansBold" color={colors.textSubtle} style={styles.weekday}>
                            {day}
                        </Text>
                    </View>
                ))}
                {cells.map((day, i) => {
                    if (!day) return <View key={`empty-${i}`} style={styles.cell} />;
                    const disabled = min && day < min;
                    const active = sameDay(day, selected);
                    const isToday = sameDay(day, today);
                    return (
                        <View key={day.getDate()} style={styles.cell}>
                            <Pressable
                                onPress={() => onSelect(day)}
                                disabled={disabled}
                                accessibilityRole="button"
                                accessibilityState={{ selected: active, disabled }}
                                accessibilityLabel={longDateFormat.format(day)}
                                style={({ pressed }) => [
                                    styles.day,
                                    isToday && styles.today,
                                    active && styles.dayActive,
                                    pressed && !active && styles.dayPressed,
                                ]}
                            >
                                <Text
                                    font={active || isToday ? "sansBold" : "sans"}
                                    color={
                                        active
                                            ? colors.textOnPrimary
                                            : disabled
                                              ? colors.border
                                              : colors.text
                                    }
                                    style={styles.dayText}
                                >
                                    {day.getDate()}
                                </Text>
                            </Pressable>
                        </View>
                    );
                })}
            </View>
        </View>
    );
}

function TimeGrid({ value, onChange }) {
    const setTime = (hours, minutes) => {
        const next = new Date(value);
        next.setHours(hours, minutes, 0, 0);
        onChange(next);
    };

    return (
        <View style={styles.timeGroups}>
            <View>
                <Text font="sansBold" color={colors.textMuted} style={styles.groupLabel}>
                    Hora
                </Text>
                <View style={styles.timeGrid}>
                    {HOURS.map((h) => (
                        <TimeOption
                            key={h}
                            label={pad(h)}
                            active={value.getHours() === h}
                            onPress={() => setTime(h, value.getMinutes())}
                        />
                    ))}
                </View>
            </View>
            <View>
                <Text font="sansBold" color={colors.textMuted} style={styles.groupLabel}>
                    Minutos
                </Text>
                <View style={styles.timeGrid}>
                    {MINUTES.map((m) => (
                        <TimeOption
                            key={m}
                            label={pad(m)}
                            active={value.getMinutes() === m}
                            onPress={() => setTime(value.getHours(), m)}
                        />
                    ))}
                </View>
            </View>
        </View>
    );
}

function TimeOption({ label, active, onPress }) {
    return (
        <View style={styles.timeCell}>
            <Pressable
                onPress={onPress}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [
                    styles.timeOption,
                    active && styles.timeOptionActive,
                    pressed && !active && styles.dayPressed,
                ]}
            >
                <Text
                    font={active ? "sansBold" : "sans"}
                    color={active ? colors.textOnPrimary : colors.text}
                    style={styles.timeText}
                >
                    {label}
                </Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: spacing.md,
        backgroundColor: "rgba(61, 39, 29, 0.72)",
    },
    card: {
        width: "100%",
        maxWidth: 420,
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: 20,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: "rgba(229, 205, 186, 0.7)",
        backgroundColor: colors.surface,
        shadowColor: "#3d271d",
        shadowOffset: { width: 0, height: 24 },
        shadowOpacity: 0.18,
        shadowRadius: 60,
        elevation: 12,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: spacing.sm,
    },
    titleRow: { flex: 1, flexDirection: "row", alignItems: "center", gap: spacing.sm },
    icon: {
        width: 38,
        height: 38,
        borderRadius: 19,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.cardBorder,
    },
    title: { flexShrink: 1, fontSize: 20, lineHeight: 26, color: colors.text },
    closeBtn: { padding: 6, borderRadius: 999 },
    summary: {
        marginTop: spacing.sm,
        marginBottom: spacing.sm,
        fontSize: 20,
        lineHeight: 28,
        color: colors.primary,
    },
    summaryTime: { fontSize: 30, lineHeight: 38 },

    monthRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: spacing.xs,
    },
    monthBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.chip,
    },
    monthLabel: { fontSize: 16, color: colors.text },
    grid: { flexDirection: "row", flexWrap: "wrap" },
    cell: { width: `${100 / 7}%`, aspectRatio: 1, alignItems: "center", justifyContent: "center" },
    weekday: { fontSize: 12 },
    day: {
        width: "86%",
        aspectRatio: 1,
        borderRadius: 999,
        alignItems: "center",
        justifyContent: "center",
    },
    today: { borderWidth: 1, borderColor: colors.primary },
    dayActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    dayPressed: { backgroundColor: colors.chip },
    dayText: { fontSize: 15 },

    timeGroups: { gap: spacing.sm },
    groupLabel: { fontSize: 13, marginBottom: 6 },
    timeGrid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -3 },
    timeCell: { width: `${100 / 6}%`, padding: 3 },
    timeOption: {
        height: 38,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.cardBorder,
        backgroundColor: "#fafafa",
        alignItems: "center",
        justifyContent: "center",
    },
    timeOptionActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    timeText: { fontSize: 15 },

    actions: {
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: spacing.sm,
        marginTop: spacing.md,
    },
    btn: {
        minWidth: 110,
        minHeight: 46,
        paddingHorizontal: 18,
        paddingVertical: 12,
        borderRadius: 999,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    btnText: { fontSize: 14.5 },
    cancel: { backgroundColor: "#f7f1ec", borderColor: "#eaded1" },
    confirm: { backgroundColor: colors.primary, borderColor: colors.primary },
    confirmPressed: { backgroundColor: colors.primaryHover, borderColor: colors.primaryHover },
    disabled: { opacity: 0.35 },
    pressed: { opacity: 0.75 },
});
