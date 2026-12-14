// Aviso de la tarjeta de evento, con las mismas reglas que la web
// (getEventBadge de Explore.jsx), en este orden:
//   Finalizado → Activo ahora → Hot → Hoy → Mañana
// Devuelve { label, variant, icon? } para <Badge> o null.

const dateOnly = (value) => {
    if (!value) return null;
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return null;
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};

const minutesOf = (value) => {
    const d = new Date(value);
    return d.getHours() * 60 + d.getMinutes();
};

export function eventBadge(event, now = new Date()) {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    // Sin start_date se usa la fecha de start_time; sin end_date, el evento es de un día
    const start = dateOnly(event.start_date || event.start_time);
    const end = dateOnly(event.end_date || event.start_date || event.start_time);

    if (end && end < today) return { label: "Finalizado", variant: "finished" };

    if (start && end && start <= today && end >= today && event.start_time && event.end_time) {
        const nowMins = now.getHours() * 60 + now.getMinutes();
        const open = minutesOf(event.start_time);
        const close = minutesOf(event.end_time);
        // Si cierra antes de abrir, el horario cruza la medianoche (22:30–02:30)
        const active = close < open ? nowMins >= open || nowMins <= close : nowMins >= open && nowMins <= close;
        if (active) return { label: "Activo ahora", variant: "active" };
    }

    // Hot: evento privado con al menos el 35 % del aforo reservado
    // (el detalle trae las reservas; el listado, solo reservations_count)
    if (
        event.event_type === "privado" &&
        event.max_capacity > 0 &&
        (event.reservations?.length ?? event.reservations_count ?? 0) / event.max_capacity >= 0.35
    ) {
        return { label: "Hot", variant: "hot", icon: "flame" };
    }

    if (start && start.getTime() === today.getTime()) return { label: "Hoy", variant: "today" };
    if (start && start.getTime() === tomorrow.getTime()) return { label: "Mañana", variant: "today" };
    return null;
}
