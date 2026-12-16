// Reglas de "Mis reservas", las mismas que en la web (account/Reservations.jsx):
//   Próximas     → confirmada, el evento no ha terminado ni se ha cancelado
//   Completadas  → asistida, o confirmada de un evento ya terminado
//   Canceladas   → cancelada por el usuario, o el evento se canceló

export const RESERVATION_TABS = ["Próximas", "Completadas", "Canceladas"];

const toDate = (value) => {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
};

export function isEventEnded(reservation, now = new Date()) {
    const end = toDate(reservation.event?.end_date) ?? toDate(reservation.event?.end_time);
    return Boolean(end && end < now);
}

export const isEventCancelled = (reservation) => reservation.event?.status === "cancelled";

export function reservationTab(reservation, now = new Date()) {
    const { status } = reservation;
    if (status === "cancelled" || isEventCancelled(reservation)) return "Canceladas";
    if (status === "attended") return "Completadas";
    if (status === "confirmed") return isEventEnded(reservation, now) ? "Completadas" : "Próximas";
    return null;
}

// Una reserva cancelada no cuenta si el usuario volvió a reservar ese evento
// (datos de antes de que el backend reactivara la cancelada).
export function dedupeReservations(list) {
    const reservedAgain = new Set(
        list.filter((r) => r.status !== "cancelled").map((r) => r.event?.id),
    );
    return list.filter((r) => r.status !== "cancelled" || !reservedAgain.has(r.event?.id));
}

// Etiqueta de estado de la tarjeta
export function reservationStatus(reservation) {
    if (isEventCancelled(reservation)) return { label: "Evento cancelado", variant: "cancelled" };
    if (reservation.status === "cancelled") return { label: "Cancelada", variant: "cancelled" };
    if (reservation.status === "attended" || isEventEnded(reservation)) {
        return { label: "Completada", variant: "completed" };
    }
    return { label: "Confirmada", variant: "confirmed" };
}

// Las próximas, de la más cercana a la más lejana; el resto, de la más reciente
export function sortReservations(list, tab) {
    const start = (r) =>
        (
            toDate(r.event?.start_date) ??
            toDate(r.event?.start_time) ??
            toDate(r.created_at)
        )?.getTime() ?? 0;
    const sorted = [...list].sort((a, b) => start(a) - start(b));
    return tab === "Próximas" ? sorted : sorted.reverse();
}
