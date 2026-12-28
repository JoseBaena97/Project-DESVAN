"""
Eliminación de cuenta (requisito de Google Play), con 30 días para arrepentirse.

- DELETE /users/me       → app móvil y web con sesión (JWT + contraseña)
- POST   /account/delete → página pública /eliminar-cuenta (email + contraseña),
                            funciona aunque la cuenta esté desactivada
- GET    /cron/purge-deleted-accounts → tarea diaria de Vercel (vercel.json)

Al pedirla, la cuenta se desactiva (deleted_at) y se cancelan sus próximos
eventos avisando a quien tenga reserva. Si el usuario inicia sesión antes de
GRACE_DAYS días, la recupera (ver login en auth.py). Pasado el plazo se borran
los datos personales y el contenido del usuario. La fila de `users` se conserva
anonimizada porque los reportes de moderación la referencian.
"""
import hmac
import os
import secrets
from datetime import datetime, timedelta, timezone
from flask import request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.security import generate_password_hash, check_password_hash
from api.routes import api
from api.models import (db, User, Notification, NotificationType,
                        EventStatus, ReservationStatus)
from api.custom_routes.review import _recalculate_user_rating

ERASED_EMAIL_DOMAIN = "deleted.invalid"
GRACE_DAYS = 30


def is_erased(user):
    return user.email.endswith("@" + ERASED_EMAIL_DOMAIN)


def _is_upcoming(event, now):
    when = event.end_date or event.start_date
    if when is None:
        return True
    if when.tzinfo is None:
        when = when.replace(tzinfo=timezone.utc)
    return when >= now


def purge_date(user):
    """Fecha en la que se borrará la cuenta, o None si no está pendiente."""
    if not user.deletion_requested_at:
        return None
    return user.deletion_requested_at + timedelta(days=GRACE_DAYS)


def is_pending_deletion(user):
    return bool(user.deletion_requested_at) and not is_erased(user)


def can_restore_by_login(user):
    """True si la cuenta está desactivada solo por haber pedido eliminarla.

    Si ya estaba desactivada o suspendida antes de pedirlo (deleted_at
    anterior a la petición), iniciar sesión no la reactiva.
    """
    return (is_pending_deletion(user) and user.deleted_at is not None
            and user.deleted_at >= user.deletion_requested_at)


def request_account_deletion(user):
    """Desactiva la cuenta y programa su borrado. No hace commit.

    Los próximos eventos del usuario se cancelan ya (como si los cancelara él)
    para que nadie acuda a un evento sin organizador. Si recupera la cuenta,
    esos eventos siguen cancelados.
    """
    if is_pending_deletion(user):
        return  # ya estaba pedida: no se reinicia el plazo
    now = datetime.now(timezone.utc)
    for event in user.events:
        if event.status == EventStatus.active and _is_upcoming(event, now):
            for res in event.reservations:
                if res.status == ReservationStatus.confirmed:
                    res.status = ReservationStatus.cancelled
                    if res.user_id != user.id:
                        db.session.add(Notification(
                            user_id=res.user_id,
                            type=NotificationType.event_cancelled,
                            message=f"El evento '{event.title}' al que tenías una reserva "
                                    "ha sido cancelado porque el organizador ha eliminado su cuenta.",
                            related_event_id=event.id,
                        ))
            event.status = EventStatus.cancelled
    if user.deleted_at is None:
        user.deleted_at = now
    user.deletion_requested_at = now


def restore_account(user):
    """Cancela la eliminación pedida y reactiva la cuenta. No hace commit."""
    user.deleted_at = None
    user.deletion_requested_at = None


def purge_expired_accounts():
    """Borra las cuentas cuyo plazo de recuperación ha pasado. Hace commit.

    Devuelve cuántas se han borrado.
    """
    # las fechas se guardan sin zona horaria (UTC)
    cutoff = datetime.now(timezone.utc).replace(tzinfo=None) - timedelta(days=GRACE_DAYS)
    users = db.session.execute(
        db.select(User)
        .where(User.deletion_requested_at.isnot(None))
        .where(User.deletion_requested_at <= cutoff)
        .where(User.deleted_at.isnot(None))
    ).scalars().all()
    count = 0
    for user in users:
        if is_erased(user):
            user.deletion_requested_at = None
            continue
        erase_user_account(user)
        db.session.commit()
        count += 1
    db.session.commit()
    return count


def _deletion_response(user):
    when = purge_date(user)
    if when and when.tzinfo is None:
        when = when.replace(tzinfo=timezone.utc)  # se guarda en UTC sin zona
    return jsonify({
        "msg": "Cuenta desactivada. Se borrará definitivamente "
               f"en {GRACE_DAYS} días si no vuelves a iniciar sesión.",
        "purge_after": when.isoformat() if when else None,
        "grace_days": GRACE_DAYS,
    }), 200


def erase_user_account(user):
    """Borra el contenido del usuario y anonimiza su fila. No hace commit."""
    now = datetime.now(timezone.utc)

    # 1. Eventos propios: avisar a quien tenía reserva en eventos futuros
    #    y desvincular notificaciones de otros usuarios antes de borrarlos.
    for event in list(user.events):
        if event.status == EventStatus.active and _is_upcoming(event, now):
            for res in event.reservations:
                if res.status == ReservationStatus.confirmed and res.user_id != user.id:
                    db.session.add(Notification(
                        user_id=res.user_id,
                        type=NotificationType.event_cancelled,
                        message=f"El evento '{event.title}' al que tenías una reserva "
                                "ha sido cancelado porque el organizador ha eliminado su cuenta.",
                    ))
        db.session.execute(
            db.update(Notification)
            .where(Notification.related_event_id == event.id)
            .values(related_event_id=None)
        )
        db.session.delete(event)

    # 2. Valoraciones escritas y recibidas
    reviewed_users = {r.reviewed for r in user.my_written_reviews
                      if r.reviewed and r.reviewed.id != user.id}
    for review in list(user.my_written_reviews) + list(user.my_received_reviews):
        db.session.delete(review)

    # 3. Reservas, favoritos, notificaciones y perfil
    for item in list(user.reservations) + list(user.favorites) + list(user.notifications):
        db.session.delete(item)
    if user.profile:
        db.session.delete(user.profile)

    db.session.flush()

    # La media de los vendedores valorados cambia al borrar sus reseñas
    for reviewed in reviewed_users:
        db.session.expire(reviewed, ["my_received_reviews"])
        _recalculate_user_rating(reviewed)

    # 4. Anonimizar la fila del usuario
    user.email = f"deleted-{user.id}@{ERASED_EMAIL_DOMAIN}"
    user.username = f"usuario-eliminado-{user.id}"
    user.password = generate_password_hash(secrets.token_urlsafe(32))
    user.bio = None
    user.profile_picture_url = None
    user.is_verified = False
    user.is_admin = False
    user.user_rating = None
    user.reset_token = None
    user.reset_token_expires = None
    user.deleted_at = now
    user.deletion_requested_at = None


@api.route("/users/me", methods=["DELETE"])
@jwt_required()
def delete_my_account():
    user = db.session.get(User, get_jwt_identity())
    if not user or is_erased(user):
        return jsonify({"msg": "User not found"}), 404

    body = request.get_json(silent=True) or {}
    password = body.get("password")
    if not password:
        return jsonify({"msg": "Debes confirmar tu contraseña"}), 400
    if not check_password_hash(user.password, password):
        return jsonify({"msg": "Contraseña incorrecta"}), 401

    request_account_deletion(user)
    db.session.commit()
    return _deletion_response(user)


@api.route("/account/delete", methods=["POST"])
def delete_account_with_credentials():
    body = request.get_json(silent=True) or {}
    email = (body.get("email") or "").strip()
    password = body.get("password")
    if not email or not password:
        return jsonify({"msg": "Email y contraseña son obligatorios"}), 400

    user = db.session.execute(
        db.select(User).where(User.email == email)
    ).scalar_one_or_none()
    # mismo mensaje si no existe o la contraseña falla: no revelar qué emails hay
    if not user or not check_password_hash(user.password, password):
        return jsonify({"msg": "Email o contraseña incorrectos"}), 401

    request_account_deletion(user)
    db.session.commit()
    return _deletion_response(user)


@api.route("/cron/purge-deleted-accounts", methods=["GET"])
def cron_purge_deleted_accounts():
    """Llamada diaria de Vercel Cron. Vercel manda «Authorization: Bearer
    <CRON_SECRET>»; sin esa variable configurada la ruta no hace nada."""
    secret = os.getenv("CRON_SECRET")
    sent = request.headers.get("Authorization", "")
    if not secret or not hmac.compare_digest(sent, f"Bearer {secret}"):
        return jsonify({"msg": "Unauthorized"}), 401
    purged = purge_expired_accounts()
    return jsonify({"purged": purged}), 200
