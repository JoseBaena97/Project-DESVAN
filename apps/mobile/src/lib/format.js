// Formato de fechas de los eventos en español, en la zona horaria del móvil.
//   formatEventDate(event) → "sáb, 13 dic · 10:00"
//                          → "13 – 14 dic · 10:00"   (varios días)

const dayFormat = new Intl.DateTimeFormat("es-ES", { weekday: "short", day: "numeric", month: "short" });
const shortFormat = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short" });
const timeFormat = new Intl.DateTimeFormat("es-ES", { hour: "2-digit", minute: "2-digit", hour12: false });

const toDate = (value) => {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
};

const sameDay = (a, b) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

// Igual que la web: si falta start_date se usa start_time (evento de un día)
export function formatEventDate(event) {
    const start = toDate(event?.start_date) ?? toDate(event?.start_time);
    if (!start) return "Fecha por confirmar";

    const end = toDate(event?.end_date);
    const time = toDate(event?.start_time);

    let day;
    if (end && !sameDay(start, end)) {
        day =
            start.getMonth() === end.getMonth()
                ? `${start.getDate()} – ${shortFormat.format(end)}`
                : `${shortFormat.format(start)} – ${shortFormat.format(end)}`;
    } else {
        day = dayFormat.format(start);
    }

    return time ? `${day} · ${timeFormat.format(time)}` : day;
}
