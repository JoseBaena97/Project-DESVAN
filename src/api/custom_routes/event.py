from flask import request, jsonify, current_app
from api.routes import api
from api.models import db, Event, EventType, EventStatus, User, EventCategory, EventTag, Category, Tag, Reservation, ReservationStatus, Notification, NotificationType
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
from sqlalchemy import func
from sqlalchemy.orm import selectinload
from api.auth_helpers import login_required, current_user


@api.route("/event/public", methods=['GET'])
def get_events_public():
    events = db.session.execute(db.select(Event)).scalars().all()
    transformed = [event.public_serialize() for event in events]
    return jsonify({"success": True, "data": transformed}), 200


@api.route("/event/list", methods=['GET'])
def get_events_list():
    """Listado paginado de próximos eventos (app móvil).

    Query:
      page (desde 1) y per_page (máx. 50). has_more indica si hay más páginas.
      category: id de categoría.
      tags: ids de etiquetas separados por comas (el evento debe tenerlas todas).
      date: hoy | finde | semana | mes (eventos que caen en ese periodo).
      sort: proximos (por defecto) | hot | novedades | activos | valorados,
            los mismos criterios que la página Explorar de la web.

    Excluye eventos cancelados y los que ya han terminado.
    """
    page = max(request.args.get('page', default=1, type=int), 1)
    per_page = min(max(request.args.get('per_page', default=20, type=int), 1), 50)
    category_id = request.args.get('category', type=int)
    tag_ids = _parse_ids(request.args.get('tags', ''))
    date_filter = request.args.get('date', '')
    sort = request.args.get('sort', 'proximos')

    today = datetime.now(timezone.utc).replace(
        hour=0, minute=0, second=0, microsecond=0)
    starts = func.coalesce(Event.start_date, Event.start_time)
    ends = func.coalesce(Event.end_date, Event.start_date, Event.start_time)

    query = (
        db.select(Event)
        .where(Event.status == EventStatus.active)
        .where((ends >= today) | (ends.is_(None)))
        .order_by(starts.asc().nulls_last(), Event.id.asc())
        .options(
            selectinload(Event.event_categories).selectinload(EventCategory.category),
            selectinload(Event.reservations),
        )
    )
    if category_id:
        query = query.where(Event.event_categories.any(EventCategory.category_id == category_id))
    for tag_id in tag_ids:
        query = query.where(Event.event_tags.any(EventTag.tag_id == tag_id))

    # La fecha y el orden usan la hora de Madrid y datos calculados (reservas,
    # valoración del vendedor), así que se aplican en Python. Hay pocos eventos
    # próximos a la vez, por lo que filtrar y ordenar en memoria es suficiente.
    if date_filter in DATE_FILTERS or sort in SORTS:
        query = query.options(selectinload(Event.seller))
        events = db.session.execute(query).scalars().all()
        now = datetime.now(MADRID)
        if date_filter in DATE_FILTERS:
            first, last = _date_range(date_filter, now.date())
            events = [e for e in events if _overlaps(e, first, last)]
        if sort in SORTS:
            events = sorted(events, key=SORTS[sort](now))  # sorted es estable
        start = (page - 1) * per_page
        events = events[start:start + per_page + 1]
    else:
        query = query.offset((page - 1) * per_page).limit(per_page + 1)
        events = db.session.execute(query).scalars().all()

    return jsonify({
        "success": True,
        "data": [event.list_serialize() for event in events[:per_page]],
        "page": page,
        "per_page": per_page,
        "has_more": len(events) > per_page,
    }), 200


# ── Filtros y orden del listado (mismos criterios que Explorar en la web) ──

try:
    MADRID = ZoneInfo("Europe/Madrid")
except ZoneInfoNotFoundError:  # sin base de datos de zonas horarias (p. ej. Windows sin tzdata)
    MADRID = timezone.utc


def _parse_ids(raw):
    return [int(part) for part in raw.split(',') if part.strip().isdigit()]


def _local(dt):
    if dt is None:
        return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(MADRID)


def _event_days(event):
    start = _local(event.start_date or event.start_time)
    end = _local(event.end_date or event.start_date or event.start_time)
    return (start.date() if start else None, end.date() if end else None)


def _date_range(name, today):
    if name == "hoy":
        return today, today
    if name == "finde":
        if today.weekday() == 6:  # domingo: solo queda hoy
            return today, today
        saturday = today + timedelta(days=(5 - today.weekday()) % 7)
        return saturday, saturday + timedelta(days=1)
    if name == "semana":
        return today, today + timedelta(days=6)
    # mes: lo que queda del mes en curso
    next_month = (today.replace(day=1) + timedelta(days=32)).replace(day=1)
    return today, next_month - timedelta(days=1)


def _overlaps(event, first, last):
    start, end = _event_days(event)
    if start is None:
        return True
    return start <= last and (end or start) >= first


def _is_hot(event):
    # privado con al menos el 35 % del aforo reservado
    return (
        event.event_type == EventType.privado
        and bool(event.max_capacity)
        and len(event.reservations) / event.max_capacity >= 0.35
    )


def _is_active_now(event, now):
    start, end = _event_days(event)
    if not (start and end and start <= now.date() <= end and event.start_time and event.end_time):
        return False
    opens, closes = _local(event.start_time), _local(event.end_time)
    now_m = now.hour * 60 + now.minute
    open_m = opens.hour * 60 + opens.minute
    close_m = closes.hour * 60 + closes.minute
    if close_m < open_m:  # cruza la medianoche (p. ej. 22:30–02:30)
        return now_m >= open_m or now_m <= close_m
    return open_m <= now_m <= close_m


def _created_ts(event):
    created = _local(event.created_at)
    return created.timestamp() if created else 0


SORTS = {
    "hot": lambda now: lambda e: not _is_hot(e),
    "activos": lambda now: lambda e: not _is_active_now(e, now),
    "novedades": lambda now: lambda e: -_created_ts(e),
    "valorados": lambda now: lambda e: -(e.seller.user_rating if e.seller and e.seller.user_rating is not None else -1),
}
DATE_FILTERS = {"hoy", "finde", "semana", "mes"}


@api.route("/event/private", methods=['GET'])
@login_required
def get_events_private():
    viewer = current_user()
    events = db.session.execute(db.select(Event)).scalars().all()
    transformed = [event.serialize(viewer=viewer) for event in events]
    return jsonify({"success": True, "data": transformed}), 200


@api.route("/event/<int:event_id>", methods=['GET'])
@login_required
def get_event(event_id):
    event = db.session.get(Event, event_id)
    if not event:
        return jsonify({"success": False, "msg": "Event not found"}), 404
    return jsonify({"success": True, "data": event.serialize(viewer=current_user())}), 200


@api.route("/event", methods=['POST'])
@login_required
def create_event():
    # Verificación de datos necesarios
    body = request.get_json(silent=True)
    if not body:
        return jsonify({"success": False, "msg": "Body is required"}), 400

    user = current_user()
    seller_id = user.id
    if (not user.profile
            or not (user.profile.phone and user.profile.phone.strip())
            or not (user.profile.address and user.profile.address.strip())):
        return jsonify({
            "success": False,
            "msg": "Debes completar tu perfil con teléfono y dirección antes de crear un evento."
        }), 403

    required_fields = ['title', 'event_type',
                       'start_time', 'end_time', 'exact_address']
    for field in required_fields:
        if not body.get(field):
            return jsonify({"success": False, "data": f"Missing field: {field}"}), 403

     # EVENT TYPE

    event_type_value = body.get("event_type")

    if not event_type_value:
        return jsonify({"msg": "event_type required"}), 400

    try:
        event_type = EventType(event_type_value)
    except ValueError:
        return jsonify({"msg": "Invalid event_type"}), 400

    # DATES
    try:
        start_time = datetime.fromisoformat(
            body['start_time'].replace('Z', '+00:00'))
        end_time = datetime.fromisoformat(
            body['end_time'].replace('Z', '+00:00'))
    except Exception:
        return jsonify({
            "success": False,
            "msg": "Invalid start_time or end_time format"
        }), 400

    start_date = None
    end_date = None
    if body.get('start_date'):
        try:
            start_date = datetime.fromisoformat(body['start_date'])
        except Exception:
            return jsonify({"success": False, "msg": "Invalid start_date format"}), 400
    if body.get('end_date'):
        try:
            end_date = datetime.fromisoformat(body['end_date'])
        except Exception:
            return jsonify({"success": False, "msg": "Invalid end_date format"}), 400

    new_event = Event(
        title=body['title'],
        event_type=event_type,
        description=body.get('description'),
        image_url=body.get('image_url'),
        start_time=start_time,
        end_time=end_time,
        start_date=start_date,
        end_date=end_date,
        max_capacity=int(body['max_capacity']) if body.get(
            'max_capacity') else None,
        exact_address=body['exact_address'],
        latitude=body.get('latitude'),
        longitude=body.get('longitude'),
        seller_id=seller_id
    )

    db.session.add(new_event)
    db.session.flush()

    category_id = body.get('category_id')
    if category_id:
        category = db.session.get(Category, int(category_id))
        if category:
            db.session.add(EventCategory(event_id=new_event.id, category_id=category.id))

    for tag_id in body.get('tag_ids', []):
        tag = db.session.get(Tag, int(tag_id))
        if tag:
            db.session.add(EventTag(event_id=new_event.id, tag_id=tag.id))

    db.session.commit()
    return jsonify({"success": True, "data": new_event.id}), 201


@api.route("/event/<int:event_id>", methods=['PUT'])
@login_required
def update_event(event_id):
    event = db.session.get(Event, event_id)
    if not event:
        return jsonify({"success": False, "data": "Event not found"}), 404

    # solo el organizador; los admins usan /admin/events
    if event.seller_id != current_user().id:
        return jsonify({"success": False, "data": "Forbidden"}), 403

    try:
        body = request.get_json(silent=True)
        if not body:
            return jsonify({"success": False, "data": "Missing body"}), 400

        if 'title' in body:
            event.title = body['title']
        if 'description' in body:
            event.description = body['description']
        if 'image_url' in body:
            event.image_url = body['image_url']
        if 'status' in body:
            try:
                new_status = EventStatus(body['status'])
                if new_status == EventStatus.cancelled and event.status != EventStatus.cancelled:
                    for res in event.reservations:
                        if res.status == ReservationStatus.confirmed:
                            res.status = ReservationStatus.cancelled
                            db.session.add(Notification(
                                user_id=res.user_id,
                                type=NotificationType.event_cancelled,
                                message=f"El evento '{event.title}' al que tenías una reserva ha sido cancelado.",
                                related_event_id=event.id
                            ))
                event.status = new_status
            except Exception:
                pass
        if 'event_type' in body:
            try:
                event.event_type = EventType(body['event_type'])
            except Exception:
                pass
        if 'start_time' in body:
            try:
                event.start_time = datetime.fromisoformat(
                    body['start_time'].replace('Z', '+00:00'))
            except Exception:
                pass
        if 'start_date' in body:
            try:
                event.start_date = datetime.fromisoformat(body['start_date'])
            except Exception:
                pass
        if 'end_time' in body:
            try:
                event.end_time = datetime.fromisoformat(
                    body['end_time'].replace('Z', '+00:00'))
            except Exception:
                pass
        if 'end_date' in body:
            try:
                event.end_date = datetime.fromisoformat(body['end_date'])
            except Exception:
                pass
        if 'max_capacity' in body:
            try:
                event.max_capacity = int(
                    body['max_capacity']) if body['max_capacity'] is not None else None
            except Exception:
                pass
        if 'exact_address' in body:
            event.exact_address = body['exact_address']
        if 'latitude' in body:
            event.latitude = body['latitude']
        if 'longitude' in body:
            event.longitude = body['longitude']

        if 'category_id' in body:
            for ec in list(event.event_categories):
                db.session.delete(ec)
            category_id = body['category_id']
            if category_id:
                category = db.session.get(Category, int(category_id))
                if category:
                    db.session.add(EventCategory(event_id=event.id, category_id=category.id))

        if 'tag_ids' in body:
            for et in list(event.event_tags):
                db.session.delete(et)
            for tag_id in body['tag_ids']:
                tag = db.session.get(Tag, int(tag_id))
                if tag:
                    db.session.add(EventTag(event_id=event.id, tag_id=tag.id))

        db.session.commit()
        return jsonify({"success": True, "data": "All Ok"}), 200
    except Exception:
        db.session.rollback()
        current_app.logger.exception("Error al actualizar el evento %s", event_id)
        return jsonify({"success": False, "msg": "No se ha podido actualizar el evento"}), 500


@api.route("/event/<int:event_id>", methods=['DELETE'])
@login_required
def delete_event(event_id):
    event = db.session.get(Event, event_id)
    if not event:
        return jsonify({"success": False, "msg": "Event not found"}), 404

    # solo el organizador; los admins usan /admin/events
    if event.seller_id != current_user().id:
        return jsonify({"success": False, "data": "Forbidden"}), 403
    # las notificaciones que apuntan al evento se conservan, desvinculadas
    db.session.execute(
        db.update(Notification)
        .where(Notification.related_event_id == event.id)
        .values(related_event_id=None)
    )
    db.session.delete(event)
    db.session.commit()
    return jsonify({"success": True, "data": "Event deleted successfully"}), 200


@api.route("/event/nearby", methods=['GET'])
@login_required
def get_nearby_events():
    """
    Obtiene eventos cercanos a una ubicación específica.
    Parámetros query:
    - latitude: latitud (requerido)
    - longitude: longitud (requerido)
    - distance: distancia en km (opcional, default 10)
    """
    try:
        latitude = request.args.get('latitude', type=float)
        longitude = request.args.get('longitude', type=float)
        distance = request.args.get('distance', default=10, type=float)

        if latitude is None or longitude is None:
            return jsonify({
                "success": False,
                "msg": "latitude and longitude are required"
            }), 400

        viewer = current_user()
        # Obtener todos los eventos
        all_events = db.session.execute(db.select(Event)).scalars().all()

        # Función para calcular distancia Haversine
        def haversine_distance(lat1, lon1, lat2, lon2):
            from math import radians, cos, sin, asin, sqrt

            lon1, lat1, lon2, lat2 = map(radians, [lon1, lat1, lon2, lat2])

            dlon = lon2 - lon1
            dlat = lat2 - lat1
            a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
            c = 2 * asin(sqrt(a))
            r = 6371  # Radio de la tierra en km

            return c * r

        # Filtrar eventos cercanos
        nearby_events = []
        for event in all_events:
            if event.latitude and event.longitude:
                dist = haversine_distance(
                    latitude, longitude, event.latitude, event.longitude)
                if dist <= distance:
                    nearby_events.append({
                        "event": event.serialize(viewer=viewer),
                        "distance_km": round(dist, 2)
                    })

        # Ordenar por distancia
        nearby_events.sort(key=lambda x: x['distance_km'])

        return jsonify({
            "success": True,
            "data": nearby_events,
            "count": len(nearby_events)
        }), 200

    except Exception:
        current_app.logger.exception("Error al buscar eventos cercanos")
        return jsonify({"success": False, "msg": "No se han podido cargar los eventos"}), 500
