import { AccountPageHeader } from "../../components/account/AccountPageHeader";
import "./Profile.css";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authService, uploadService } from "@desvan/shared/services";
import useGlobalReducer from "../../hooks/useGlobalReducer";
import { AddressAutocomplete } from "../../components/AddressAutocomplete";

// Fecha del borrado definitivo ("27 de enero de 2027"), o null
const formatPurgeDate = (iso) => {
	const date = iso ? new Date(iso) : null;
	if (!date || Number.isNaN(date.getTime())) return null;
	return date.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
};

const FALLBACK = {
	fileNumber: "000241",
};

const PHONE_PREFIXES = [
	{ code: "+34",  label: "+34 🇪🇸" },
	{ code: "+1",   label: "+1 🇺🇸" },
	{ code: "+44",  label: "+44 🇬🇧" },
	{ code: "+33",  label: "+33 🇫🇷" },
	{ code: "+49",  label: "+49 🇩🇪" },
	{ code: "+39",  label: "+39 🇮🇹" },
	{ code: "+351", label: "+351 🇵🇹" },
	{ code: "+31",  label: "+31 🇳🇱" },
	{ code: "+32",  label: "+32 🇧🇪" },
	{ code: "+41",  label: "+41 🇨🇭" },
	{ code: "+52",  label: "+52 🇲🇽" },
	{ code: "+54",  label: "+54 🇦🇷" },
	{ code: "+55",  label: "+55 🇧🇷" },
	{ code: "+56",  label: "+56 🇨🇱" },
	{ code: "+57",  label: "+57 🇨🇴" },
	{ code: "+51",  label: "+51 🇵🇪" },
	{ code: "+593", label: "+593 🇪🇨" },
	{ code: "+598", label: "+598 🇺🇾" },
	{ code: "+595", label: "+595 🇵🇾" },
];

const splitPhone = (fullPhone) => {
	if (!fullPhone) return { prefix: "+34", number: "" };
	if (!fullPhone.startsWith("+")) return { prefix: "+34", number: fullPhone };
	const sorted = [...PHONE_PREFIXES].sort((a, b) => b.code.length - a.code.length);
	for (const { code } of sorted) {
		if (fullPhone.startsWith(code)) {
			return { prefix: code, number: fullPhone.slice(code.length) };
		}
	}
	return { prefix: "+34", number: fullPhone };
};

export const Profile = () => {
	const [data, setData] = useState(null);
	const [firstname, setFirstname] = useState("");
	const [lastname, setLastname] = useState("");
	const [phonePrefix, setPhonePrefix] = useState("+34");
	const [phoneNumber, setPhoneNumber] = useState("");
	const [email, setEmail] = useState("");
	const [address, setAddress] = useState("");
	const [profilePictureFile, setProfilePictureFile] = useState(null);
	const [profilePicturePreview, setProfilePicturePreview] = useState("");
	const [showDeleteModal, setShowDeleteModal] = useState(false);
	const [deleting, setDeleting] = useState(false);
	// Modal "Eliminar cuenta": contraseña, casilla, error de la API y, al
	// terminar, la fecha del borrado ("" si la API no la manda)
	const [deletePassword, setDeletePassword] = useState("");
	const [deleteUnderstood, setDeleteUnderstood] = useState(false);
	const [deleteError, setDeleteError] = useState("");
	const [deletedOn, setDeletedOn] = useState(null);
	const [isEditing, setIsEditing] = useState(false);
	const [successMsg, setSuccessMsg] = useState("");
	const [showPrefixDropdown, setShowPrefixDropdown] = useState(false);
	const navigate = useNavigate();
	const { store,dispatch } = useGlobalReducer();
	const prefixDropdownRef = useRef(null);

	useEffect(() => {
		const handleClickOutside = (e) => {
			if (prefixDropdownRef.current && !prefixDropdownRef.current.contains(e.target)) {
				setShowPrefixDropdown(false);
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	useEffect(() => {
		const user = store.user;
		setData(user);
		setEmail(user.email || "");
		const { prefix, number } = splitPhone((user.profile && user.profile.phone) || "");
		setPhonePrefix(prefix);
		setPhoneNumber(number);
		setAddress((user.profile && user.profile.address) || "");
		setFirstname((user.profile && user.profile.firstname) || "");
		setLastname((user.profile && user.profile.lastname) || "");
		if (user.profile_picture_url) {
			setProfilePicturePreview(user.profile_picture_url);
		}
	}, [store.user]);

	const onSave = async () => {
		let profile_picture_url = null;

		if (profilePictureFile) {
			try {
				const uploadResp = await uploadService.uploadImage(profilePictureFile, "profiles");
				if (uploadResp && uploadResp.url) {
					profile_picture_url = uploadResp.url;
				}
			} catch (error) {
				alert("Error al subir la imagen de perfil.");
				return;
			}
		}

		const payload = {
			email,
			firstname,
			lastname,
			phone: phoneNumber.trim() ? `${phonePrefix}${phoneNumber}` : "",
			address,
			...(profile_picture_url ? { profile_picture_url } : {}),
		};
		const resp = await authService.updateProfile(payload);
		if (resp) {
			const updatedUser = resp?.data ?? resp;
			setData(updatedUser);
			dispatch({ type: 'auth', payload: { user: updatedUser } });
			if (updatedUser.profile_picture_url) {
				setProfilePicturePreview(updatedUser.profile_picture_url);
			}
			setSuccessMsg('Perfil actualizado correctamente.');
			setTimeout(() => setSuccessMsg(""), 4000);
			setIsEditing(false);
		} else {
			alert('Error al actualizar');
		}
	};

	const onDiscard = () => {
		if (!data) return;
		setEmail(data.email || "");
		const { prefix: dPrefix, number: dNumber } = splitPhone((data.profile && data.profile.phone) || "");
		setPhonePrefix(dPrefix);
		setPhoneNumber(dNumber);
		setAddress((data.profile && data.profile.address) || "");
		setFirstname((data.profile && data.profile.firstname) || "");
		setLastname((data.profile && data.profile.lastname) || "");
		setProfilePictureFile(null);
		setProfilePicturePreview(data.profile_picture_url || "");
		setShowPrefixDropdown(false);
		setIsEditing(false);
	};

	const handleProfilePictureChange = (event) => {
		const file = event.target.files && event.target.files[0];
		if (!file) return;
		setProfilePictureFile(file);
		setProfilePicturePreview(URL.createObjectURL(file));
	};

	const getJoinText = () => {
		const createdAt = data?.created_at;
		if (!createdAt) return "";
		try {
			const d = new Date(createdAt);
			const day = String(d.getDate()).padStart(2, '0');
			const month = String(d.getMonth() + 1).padStart(2, '0');
			const year = d.getFullYear();
			return `${day}/${month}/${year}`;
		} catch (error) {
			return "";
		}
	};

	const openDeleteModal = () => {
		setDeletePassword("");
		setDeleteUnderstood(false);
		setDeleteError("");
		setDeletedOn(null);
		setShowDeleteModal(true);
	};

	const closeDeleteModal = () => {
		if (deleting) return;
		if (deletedOn !== null) return leaveAfterDelete();
		setShowDeleteModal(false);
	};

	// Eliminar la cuenta: la API la desactiva ya y la borra a los 30 días si no
	// se vuelve a iniciar sesión (DELETE /users/me, con la contraseña)
	const onDeleteAccount = async (e) => {
		e.preventDefault();
		setDeleting(true);
		setDeleteError("");
		try {
			const data = await authService.deleteMyAccount(deletePassword);
			setDeletedOn(formatPurgeDate(data?.purge_after) || "");
		} catch (err) {
			setDeleteError(
				err instanceof TypeError
					? "No hay conexión. Comprueba tu red e inténtalo de nuevo."
					: err.message
			);
		} finally {
			setDeleting(false);
		}
	};

	// La cuenta ya está desactivada: al cerrar el aviso se cierra la sesión
	const leaveAfterDelete = () => {
		authService.logout();
		dispatch({ type: "logout" });
		navigate("/");
	};

	return (
		<div className="profile-page">
			<div className="profile-page-header">
				<AccountPageHeader
					title="Mi perfil"
					subtitle="Gestiona tu identidad. Exclusivo para quienes saben mirar entre lo olvidado."
					mascot={<i className="fa-solid fa-id-card account-mascot-icon" aria-hidden="true" />}
				/>
			</div>
			
			<article className="collector-file">
				<div className="collector-file-top">
					<div>
						<p className="collector-file-library">REGISTRO DEL DESVÁN</p>
						<h2 className="collector-file-title">CÉDULA PERSONAL</h2>
					</div>
					<span className="collector-file-number">Nº {FALLBACK.fileNumber}</span>
				</div>

				<div className="collector-file-body">
					<div className="collector-photo-block">
						<div className="collector-photo account-img-placeholder">
							{(profilePicturePreview || data?.profile_picture_url) ? (
								<img
									src={profilePicturePreview || data.profile_picture_url}
									alt="Foto de perfil"
									className="account-photo-preview"
								/>
							) : (
								<span className="collector-photo-placeholder-text">Sube tu foto</span>
							)}
							{isEditing && (
								<label className="collector-photo-upload">
									<span className="collector-photo-upload-label">Cambiar foto</span>
									<input type="file" accept="image/*" onChange={handleProfilePictureChange} />
								</label>
							)}
						</div>
						{data?.is_verified ? (
							<div className="profile-stamp">
								<i className="fa-solid fa-eye" />
								<span>IDENTIDAD VERIFICADA</span>
							</div>
						) : (
							<div className="profile-stamp profile-stamp--pending">
								<i className="fa-solid fa-clock" />
								<span>PENDIENTE DE VERIFICAR</span>
							</div>
						)}
					</div>

					<div className="collector-sections">
						<section className="collector-section">
							<h3 className="collector-section-header">IDENTIDAD PRIVADA</h3>
							<div className="collector-fields">
								<div className="collector-field">
									<label>
										<i className="fa-solid fa-user" /> NOMBRE
									</label>
									<input type="text" value={firstname} onChange={(e) => setFirstname(e.target.value)} disabled={!isEditing} />
								</div>
								<div className="collector-field">
									<label>
										<i className="fa-solid fa-user" /> APELLIDOS
									</label>
									<input type="text" value={lastname} onChange={(e) => setLastname(e.target.value)} disabled={!isEditing} />
								</div>
								<div className="collector-field">
									<label>
										<i className="fa-solid fa-phone" /> TELÉFONO DE CONTACTO
									</label>
									<div className="phone-input-group">
										<div className="phone-prefix-dropdown" ref={prefixDropdownRef}>
											<button
												type="button"
												className={`phone-prefix-btn${showPrefixDropdown ? " open" : ""}`}
												onClick={() => isEditing && setShowPrefixDropdown(prev => !prev)}
												disabled={!isEditing}
											>
												{PHONE_PREFIXES.find(p => p.code === phonePrefix)?.label ?? phonePrefix}
												{isEditing && <i className="fa-solid fa-chevron-down" />}
											</button>
											{showPrefixDropdown && isEditing && (
												<ul className="phone-prefix-list">
													{PHONE_PREFIXES.map(({ code, label }) => (
														<li key={code}>
															<button
																type="button"
																className={`phone-prefix-option${code === phonePrefix ? " phone-prefix-option--active" : ""}`}
																onClick={() => { setPhonePrefix(code); setShowPrefixDropdown(false); }}
															>
																{label}
															</button>
														</li>
													))}
												</ul>
											)}
										</div>
										<input
											type="tel"
											value={phoneNumber}
											onChange={(e) => setPhoneNumber(e.target.value)}
											disabled={!isEditing}
											placeholder="600 000 000"
										/>
									</div>
								</div>
								<div className="collector-field">
									<label>
										<i className="fa-solid fa-envelope" /> CORREO ELECTRÓNICO
									</label>
									<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={!isEditing} />
								</div>
							</div>
						</section>

						<section className="collector-section">
							<h3 className="collector-section-header">LOGÍSTICA Y RESIDENCIA</h3>
							<div className="collector-fields">
								<div className="collector-field collector-field--full">
									<label>
										<i className="fa-solid fa-location-dot" /> DIRECCIÓN
									</label>
									<AddressAutocomplete value={address} onChange={setAddress} onSelect={(place) => setAddress(place.address)} disabled={!isEditing} placeholder="Busca tu dirección..." />
								</div>
							</div>
						</section>
					</div>
				</div>
			</article>

			{successMsg && (
				<div className="alert alert-success alert-dismissible d-flex align-items-center gap-2" role="alert">
					<i className="fa-solid fa-circle-check" />
					<span>{successMsg}</span>
					<button type="button" className="btn-close" onClick={() => setSuccessMsg("")} aria-label="Cerrar" />
				</div>
			)}

			<div className="profile-actions">
				{!isEditing ? (
					<button type="button" className="profile-btn-save" onClick={() => setIsEditing(true)}>
						<i className="fa-solid fa-pen-to-square" /> Editar perfil
					</button>
				) : (
					<>
						<button type="button" className="profile-btn-discard" onClick={onDiscard}>
							<i className="fa-solid fa-xmark" /> Descartar cambios
						</button>
						<button type="button" className="profile-btn-save" onClick={onSave}>
							<i className="fa-solid fa-floppy-disk" /> Guardar cambios
						</button>
					</>
				)}
			</div>

			<aside className="profile-banner">
				<i className="fa-solid fa-address-card fa-2x"></i>

				<div className="profile-banner-text">
					<h3>Este es tu registro en el Desván</h3>
					<p>
						Tu ficha queda archivada en nuestros registros. Mantén tus datos
						actualizados para que el Desván pueda localizarte cuando surja un rastro
						imprescindible.
					</p>
				</div>

				<div className="profile-banner-logo">
					<i className="fa-solid fa-building-columns fa-2x" aria-hidden="true" />
					<span>
						BIBLIOTECA DEL DESVÁN
						<br />
						EST. 2026
					</span>
				</div>
			</aside>

			{/* ── Zona de peligro: Eliminar cuenta (30 días para recuperarla) ── */}
			<section className="profile-danger-zone">
				<div className="profile-danger-zone-icon">
					<i className="fa-solid fa-triangle-exclamation" />
				</div>
				<div className="profile-danger-zone-content">
					<h3>Zona de peligro</h3>
					<p>
						Al eliminar tu cuenta se desactiva en el momento y se borra para siempre a los
						30 días. Si cambias de opinión, inicia sesión antes y la recuperas.
					</p>
				</div>
				<button
					type="button"
					className="profile-btn-deactivate"
					onClick={openDeleteModal}
				>
					<i className="fa-solid fa-trash-can" /> Eliminar cuenta
				</button>
			</section>

			{/* ── Modal de eliminar cuenta ── */}
			{showDeleteModal && (
				<div className="delete-account-backdrop" onClick={closeDeleteModal}>
					<div
						className="delete-account-modal"
						role="dialog"
						aria-modal="true"
						aria-labelledby="delete-account-title"
						onClick={(e) => e.stopPropagation()}
					>
						<div className="delete-account-modal-header">
							<h3 id="delete-account-title">
								{deletedOn !== null ? (
									<><i className="fa-solid fa-circle-check" /> Cuenta eliminada</>
								) : (
									<><i className="fa-solid fa-trash-can" /> ¿Eliminar tu cuenta?</>
								)}
							</h3>
							<button
								type="button"
								className="delete-account-modal-close"
								onClick={closeDeleteModal}
								aria-label="Cerrar"
							>
								<i className="fa-solid fa-xmark" />
							</button>
						</div>

						{deletedOn !== null ? (
							<>
								<p className="delete-account-modal-text" role="status">
									Tu cuenta está desactivada y se borrará para siempre{" "}
									{deletedOn ? `el ${deletedOn}` : "en 30 días"}. Si cambias de opinión,
									inicia sesión antes de esa fecha. Gracias por haber pasado por el Desván.
								</p>
								<div className="delete-account-modal-actions">
									<button
										type="button"
										className="delete-account-modal-btn delete-account-modal-btn--delete"
										onClick={leaveAfterDelete}
									>
										Entendido
									</button>
								</div>
							</>
						) : (
							<form onSubmit={onDeleteAccount}>
								<p className="delete-account-modal-text">
									Tu cuenta se desactiva ahora y <strong>se borra para siempre en 30 días</strong>.
									Si cambias de opinión, inicia sesión antes y la recuperas.
									<br /><br />
									Tus próximos eventos se cancelan ya y avisamos a quien tenga reserva. Pasado
									el plazo se borrarán tu perfil, tus eventos, reservas, favoritos, valoraciones
									y notificaciones.
								</p>

								<label className="delete-account-modal-label" htmlFor="delete-account-password">
									Confirma con tu contraseña
								</label>
								<input
									id="delete-account-password"
									type="password"
									className="delete-account-modal-input"
									autoComplete="current-password"
									value={deletePassword}
									onChange={(e) => setDeletePassword(e.target.value)}
									disabled={deleting}
									required
								/>
								<p className="delete-account-modal-hint">
									¿No recuerdas la contraseña?{" "}
									<Link to="/forgot-password">Recupérala</Link>
								</p>

								<label className="delete-account-modal-check">
									<input
										type="checkbox"
										checked={deleteUnderstood}
										onChange={(e) => setDeleteUnderstood(e.target.checked)}
										disabled={deleting}
									/>
									Entiendo que, si no la recupero en 30 días, mi cuenta y mis datos se
									borrarán para siempre.
								</label>

								{deleteError && (
									<p className="delete-account-modal-error" role="alert">{deleteError}</p>
								)}

								<div className="delete-account-modal-actions">
									<button
										type="button"
										className="delete-account-modal-btn delete-account-modal-btn--cancel"
										onClick={closeDeleteModal}
										disabled={deleting}
									>
										Cancelar
									</button>
									<button
										type="submit"
										className="delete-account-modal-btn delete-account-modal-btn--delete"
										disabled={deleting || !deleteUnderstood || !deletePassword}
									>
										{deleting ? (
											<><i className="fa-solid fa-spinner fa-spin" /> Eliminando…</>
										) : (
											<><i className="fa-solid fa-trash-can" /> Eliminar mi cuenta</>
										)}
									</button>
								</div>
							</form>
						)}
					</div>
				</div>
			)}
		</div>
	);
};
