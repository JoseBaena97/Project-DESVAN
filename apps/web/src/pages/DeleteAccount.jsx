import { useState } from "react";
import { Link } from "react-router-dom";
import { authService } from "@desvan/shared/services";
import useGlobalReducer from "../hooks/useGlobalReducer";
import "./Legal.css";

// Página pública exigida por Google Play: permite borrar la cuenta
// sin instalar la app y sin iniciar sesión (también si está desactivada).
// La cuenta se desactiva y se borra a los 30 días; entrar antes la recupera.

const formatDate = (iso) => {
	const date = iso ? new Date(iso) : null;
	if (!date || Number.isNaN(date.getTime())) return null;
	return date.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
};
export const DeleteAccount = () => {
	const { store, dispatch } = useGlobalReducer();
	const [email, setEmail] = useState(store.user?.email || "");
	const [password, setPassword] = useState("");
	const [confirmed, setConfirmed] = useState(false);
	const [sending, setSending] = useState(false);
	const [error, setError] = useState("");
	// null mientras no se ha enviado; después, la fecha del borrado (o "")
	const [done, setDone] = useState(null);

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError("");
		setSending(true);
		try {
			const data = await authService.deleteAccount(email.trim(), password);
			if (store.auth) {
				authService.logout();
				dispatch({ type: "logout" });
			}
			setDone(formatDate(data?.purge_after) || "");
		} catch (err) {
			setError(err.message);
		} finally {
			setSending(false);
		}
	};

	return (
		<main className="legal-page">
			<div className="legal-page-inner">
				<h1>Eliminar tu cuenta de El Desván</h1>
				<p className="legal-updated">
					Sirve para la web y la app de Android. Tu cuenta se desactiva en el momento y se
					borra para siempre a los 30 días.
				</p>

				<h2>Cómo funciona</h2>
				<ul>
					<li>Tu cuenta se desactiva ya: nadie verá tu perfil y no podrás usarla.</li>
					<li>Tus próximos eventos se cancelan y avisamos a quien tenga reserva.</li>
					<li>
						Tienes 30 días para arrepentirte: si vuelves a iniciar sesión antes, recuperas la
						cuenta. Los eventos cancelados seguirán cancelados.
					</li>
				</ul>

				<h2>Qué se borra a los 30 días</h2>
				<ul>
					<li>Tu perfil: email, nombre, teléfono, dirección, biografía y foto.</li>
					<li>Los eventos que has publicado.</li>
					<li>Tus reservas, favoritos, valoraciones (escritas y recibidas) y notificaciones.</li>
				</ul>

				<h2>Qué se conserva</h2>
				<p>
					Los reportes de moderación en los que aparezcas, sin datos personales: tu usuario
					queda como «usuario-eliminado». Consulta la{" "}
					<Link to="/privacidad">política de privacidad</Link>.
				</p>

				<div className="legal-card">
					{done !== null ? (
						<p className="legal-success" role="status">
							Tu cuenta está desactivada y se borrará para siempre{" "}
							{done ? `el ${done}` : "en 30 días"}. Si cambias de opinión, inicia sesión
							antes de esa fecha. Gracias por haber pasado por el Desván.
						</p>
					) : (
						<form className="legal-form" onSubmit={handleSubmit}>
							<label>
								Email
								<input
									type="email"
									autoComplete="email"
									required
									value={email}
									onChange={(e) => setEmail(e.target.value)}
								/>
							</label>
							<label>
								Contraseña
								<input
									type="password"
									autoComplete="current-password"
									required
									value={password}
									onChange={(e) => setPassword(e.target.value)}
								/>
							</label>
							<label className="legal-check">
								<input
									type="checkbox"
									checked={confirmed}
									onChange={(e) => setConfirmed(e.target.checked)}
								/>
								Entiendo que, si no la recupero en 30 días, mi cuenta y mis datos se
								borrarán para siempre.
							</label>
							{error && <p className="legal-error" role="alert">{error}</p>}
							<button
								type="submit"
								className="legal-btn-danger"
								disabled={!confirmed || sending}
							>
								{sending ? "Eliminando…" : "Eliminar mi cuenta"}
							</button>
							<p>
								¿No recuerdas la contraseña?{" "}
								<Link to="/forgot-password">Recupérala</Link> y vuelve aquí.
							</p>
						</form>
					)}
				</div>
			</div>
		</main>
	);
};
