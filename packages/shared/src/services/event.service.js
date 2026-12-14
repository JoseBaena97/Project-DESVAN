import { getApiUrl } from "../config/index.js";
import { authHeader } from "../storage/index.js";

const createEvent = async (eventData) => {
  try {
    const resp = await fetch(getApiUrl() + "event", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(await authHeader()),
      },
      body: JSON.stringify(eventData),
    });

    if (!resp.ok) throw new Error("Error creating event");

    const data = await resp.json();

    return data;
  } catch (error) {
    // silently fail — callers handle undefined return
  }
};

// obtener todos los eventos
const getEventsPublic = async () => {
  try {
    const resp = await fetch(getApiUrl() + "event/public", {
      method: "GET",
    });

    if (!resp.ok) throw new Error("Error getting events");

    const data = await resp.json();

    return data;
  } catch (error) {
    // silently fail — callers handle undefined return
  }
};
// Listado paginado de próximos eventos (app móvil). A diferencia del resto,
// lanza el error para que la pantalla distinga "sin conexión" de "sin eventos".
//   const { data, has_more } = await eventService.getEventsList({ page: 2 });
// Filtros opcionales (los mismos que Explorar en la web):
//   category: id · tags: [ids] (todas) · date: hoy | finde | semana | mes
//   sort: proximos | hot | novedades | activos | valorados
const getEventsList = async ({ page = 1, perPage = 20, category, tags, date, sort } = {}) => {
  const params = new URLSearchParams({ page: String(page), per_page: String(perPage) });
  if (category) params.set("category", String(category));
  if (tags?.length) params.set("tags", tags.join(","));
  if (date) params.set("date", date);
  if (sort) params.set("sort", sort);
  const resp = await fetch(getApiUrl() + "event/list?" + params);
  if (!resp.ok) throw new Error(`Error getting events list (${resp.status})`);
  return resp.json();
};

const getEvents = async () => {
  try {
    const resp = await fetch(getApiUrl() + "event/private", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(await authHeader()),
      },
    });

    if (!resp.ok) throw new Error("Error getting events");

    const data = await resp.json();

    return data;
  } catch (error) {
    // silently fail — callers handle undefined return
  }
};

//obtener un evento
const getEvent = async (eventId) => {
  try {
    const resp = await fetch(getApiUrl() + "event/" + eventId, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(await authHeader()),
      },
    });

    if (resp.status === 401 || resp.status === 422) {
      throw new Error("UNAUTHORIZED");
    }

    if (!resp.ok) throw new Error("Error getting event");

    const data = await resp.json();

    return data;
  } catch (error) {
    // silently fail — callers handle undefined return
  }
};

//actualizar un evento
const updateEvent = async (eventId, eventData) => {
  try {
    const resp = await fetch(getApiUrl() + "event/" + eventId, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...(await authHeader()),
      },
      body: JSON.stringify(eventData),
    });

    const data = await resp.json();

    if (!resp.ok) {
      throw new Error(data?.data || data?.msg || "Error updating event");
    }

    return data;
  } catch (error) {
    // silently fail — callers handle undefined return
  }
};

// reactivar un evento (wrapper sobre updateEvent)
const reactivateEvent = async (eventId) => {
  return updateEvent(eventId, { status: 'active' });
};

//eliminar un evento
const deleteEvent = async (eventId) => {
  try {
    const resp = await fetch(getApiUrl() + "event/" + eventId, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        ...(await authHeader()),
      },
    });

    if (!resp.ok) throw new Error("Error deleting event");

    const data = await resp.json();

    return data;
  } catch (error) {
    return false;
  }
};

// obtener eventos cercanos a una ubicación
const getNearbyEvents = async (latitude, longitude, distance = 10) => {
  try {
    const params = new URLSearchParams({
      latitude,
      longitude,
      distance,
    });

    const resp = await fetch(getApiUrl() + "event/nearby?" + params.toString(), {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(await authHeader()),
      },
    });

    if (!resp.ok) throw new Error("Error getting nearby events");

    const data = await resp.json();

    return data;
  } catch (error) {
    // silently fail — callers handle undefined return
  }
};

const getCategories = async () => {
  try {
    const resp = await fetch(getApiUrl() + "category");
    if (!resp.ok) throw new Error("Error getting categories");
    const data = await resp.json();
    return data;
  } catch (error) {
    // silently fail — callers handle undefined return
  }
};

const getTags = async () => {
  try {
    const resp = await fetch(getApiUrl() + "tag");
    if (!resp.ok) throw new Error("Error getting tags");
    const data = await resp.json();
    return data;
  } catch (error) {
    // silently fail — callers handle undefined return
  }
};

export default {
  createEvent,
  getEvents,
  getEventsPublic,
  getEventsList,
  getEvent,
  updateEvent,
  reactivateEvent,
  deleteEvent,
  getNearbyEvents,
  getCategories,
  getTags,
};