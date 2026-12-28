// Formato de fechas de los eventos en español, en la zona horaria del móvil.
//   formatEventDate(event)  → "sáb, 13 dic · 10:00 - 14:00"   (tarjeta)
//                           → "13 – 14 dic · 10:00 - 14:00"    (varios días)
//   formatEventDays(event)  → "sábado, 13 de diciembre"        (detalle)
//                           → "Del 13 al 14 de diciembre"
//   formatEventHours(event) → "10:00 – 14:00", "Desde las 10:00" o null
//   formatLongDate(value)   → "27 de enero de 2027" (o null si no es fecha)

const dayFormat = new Intl.DateTimeFormat("es-ES", { weekday: "short", day: "numeric", month: "short" });
const shortFormat = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short" });
const longDayFormat = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long" });
const dayMonthFormat = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long" });
const fullDateFormat = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric" });
const timeFormat = new Intl.DateTimeFormat("es-ES", { hour: "2-digit", minute: "2-digit", hour12: false });

const toDate = (value) => {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
};

const sameDay = (a, b) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export function formatLongDate(value) {
    const date = toDate(value);
    return date ? fullDateFormat.format(date) : null;
}

// Igual que la web: si falta start_date se usa start_time (evento de un día)
export function formatEventDate(event) {
    const start = toDate(event?.start_date) ?? toDate(event?.start_time);
    if (!start) return "Fecha por confirmar";

    const end = toDate(event?.end_date);
    const time = toDate(event?.start_time);
    const endTime = toDate(event?.end_time);

    let day;
    if (end && !sameDay(start, end)) {
        day =
            start.getMonth() === end.getMonth()
                ? `${start.getDate()} – ${shortFormat.format(end)}`
                : `${shortFormat.format(start)} – ${shortFormat.format(end)}`;
    } else {
        day = dayFormat.format(start);
    }

    if (!time) return day;
    const hours = endTime ? `${timeFormat.format(time)} - ${timeFormat.format(endTime)}` : timeFormat.format(time);
    return `${day} · ${hours}`;
}

export function formatEventDays(event) {
    const start = toDate(event?.start_date) ?? toDate(event?.start_time);
    if (!start) return "Fecha por confirmar";

    const end = toDate(event?.end_date);
    if (!end || sameDay(start, end)) {
        const text = longDayFormat.format(start);
        return text.charAt(0).toUpperCase() + text.slice(1);
    }
    const from =
        start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()
            ? String(start.getDate())
            : dayMonthFormat.format(start);
    return `Del ${from} al ${dayMonthFormat.format(end)}`;
}

export function formatEventHours(event) {
    const start = toDate(event?.start_time);
    if (!start) return null;
    const end = toDate(event?.end_time);
    return end ? `${timeFormat.format(start)} – ${timeFormat.format(end)}` : `Desde las ${timeFormat.format(start)}`;
}

// Hace cuánto llegó una notificación, como en la campana de la web:
//   "Ahora mismo", "Hace 5 min", "Hace 3 h" o "12 dic, 18:30"
const agoFormat = new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
});

export function formatTimeAgo(value, now = Date.now()) {
    if (!value) return "";
    // la API manda fechas UTC sin zona: se interpretan como UTC
    const iso = /Z$|[+-]\d\d:?\d\d$/.test(value) ? value : `${value}Z`;
    const date = toDate(iso);
    if (!date) return "";
    const seconds = Math.floor((now - date.getTime()) / 1000);
    if (seconds < 60) return "Ahora mismo";
    if (seconds < 3600) return `Hace ${Math.floor(seconds / 60)} min`;
    if (seconds < 86400) return `Hace ${Math.floor(seconds / 3600)} h`;
    return agoFormat.format(date);
}
