"""Envío de correos transaccionales con la API de Brevo.

Se usa la API HTTP (y no SMTP) porque en Vercel cada petición es una función
serverless: con HTTP hay un tiempo máximo de espera y no se abre una conexión
SMTP por cada correo. Sin dependencias extra: solo la librería estándar.

Variables de entorno:
    BREVO_API_KEY       clave de API de Brevo (SMTP & API → API Keys)
    MAIL_SENDER_EMAIL   remitente verificado en Brevo (Senders & IP)
    MAIL_SENDER_NAME    nombre que ve el destinatario (por defecto "El Desván")
    FRONTEND_URL        URL de la web para el enlace (por defecto, la del
                        propio servidor: en Vercel la web y la API comparten
                        dominio)

En desarrollo, si falta BREVO_API_KEY, el enlace se escribe en la consola en
lugar de enviarse.
"""
import json
import logging
import os
import urllib.error
import urllib.request

BREVO_URL = "https://api.brevo.com/v3/smtp/email"
TIMEOUT_SECONDS = 10

logger = logging.getLogger(__name__)


class EmailError(Exception):
    """No se ha podido enviar el correo (falta configuración o falla Brevo)."""


def _is_development():
    return os.getenv("FLASK_DEBUG") == "1"


def send_email(to, subject, html):
    api_key = os.getenv("BREVO_API_KEY")
    sender_email = os.getenv("MAIL_SENDER_EMAIL")

    if not api_key or not sender_email:
        if _is_development():
            logger.warning(
                "Correo NO enviado (falta BREVO_API_KEY o MAIL_SENDER_EMAIL). "
                "Para: %s | Asunto: %s\n%s", to, subject, html)
            return
        raise EmailError("Faltan BREVO_API_KEY o MAIL_SENDER_EMAIL")

    payload = {
        "sender": {
            "email": sender_email,
            "name": os.getenv("MAIL_SENDER_NAME", "El Desván"),
        },
        "to": [{"email": to}],
        "subject": subject,
        "htmlContent": html,
    }
    req = urllib.request.Request(
        BREVO_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "api-key": api_key,
            "accept": "application/json",
            "content-type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT_SECONDS) as resp:
            if resp.status >= 300:
                raise EmailError(f"Brevo ha respondido {resp.status}")
    except urllib.error.HTTPError as err:
        # Brevo explica el motivo en el cuerpo (clave inválida, remitente sin verificar…)
        detail = err.read().decode("utf-8", errors="replace")[:500]
        raise EmailError(f"Brevo ha respondido {err.code}: {detail}") from err
    except (urllib.error.URLError, TimeoutError) as err:
        raise EmailError(f"No se ha podido conectar con Brevo: {err}") from err


def send_reset_email(email, token, base_url):
    """base_url: raíz de la web con barra final, p. ej. https://desvan-chi.vercel.app/"""
    frontend_url = os.getenv("FRONTEND_URL") or base_url
    if not frontend_url.endswith("/"):
        frontend_url += "/"
    reset_link = f"{frontend_url}reset-password?token={token}"

    if _is_development():
        logger.warning("Enlace de recuperación: %s", reset_link)

    html = f"""
        <h2>Recuperación de contraseña</h2>
        <p>Haz clic en el botón para restablecer tu contraseña.</p>
        <p>El enlace expira en <strong>1 hora</strong>.</p>
        <a href="{reset_link}" style="background:#7b2416;color:white;padding:12px 24px;text-decoration:none;border-radius:4px;display:inline-block;">
            Restablecer contraseña
        </a>
        <p style="margin-top:24px;color:#999;font-size:12px;">Si no solicitaste esto, ignora este email.</p>
    """

    send_email(email, "Recupera tu contraseña — El Desván", html)
