// Validaciones de los formularios de cuenta, comunes a la web y a la app.
// Cada función devuelve un objeto { campo: "mensaje" }; vacío = todo correcto.
//   const errors = validateRegister(form);
//   if (hasErrors(errors)) …

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PASSWORD_MIN_LENGTH = 6;
// 3-30 caracteres: letras (con tildes y ñ), números, punto, guion y guion bajo
export const USERNAME_PATTERN = /^[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ._-]{3,30}$/;

export function validateEmail(email) {
    const value = (email ?? "").trim();
    if (!value) return "Introduce tu correo electrónico.";
    if (!EMAIL_PATTERN.test(value)) return "El correo electrónico no es válido.";
    return null;
}

export function validateLogin({ email, password }) {
    const errors = {};
    const emailError = validateEmail(email);
    if (emailError) errors.email = emailError;
    if (!password) errors.password = "Introduce tu contraseña.";
    return errors;
}

export function validateRegister({ username, email, password }) {
    const errors = {};
    const name = (username ?? "").trim();
    if (!name) errors.username = "Elige un nombre de usuario.";
    else if (!USERNAME_PATTERN.test(name)) {
        errors.username = "De 3 a 30 caracteres: letras, números, punto, guion o guion bajo.";
    }

    const emailError = validateEmail(email);
    if (emailError) errors.email = emailError;

    if (!password) errors.password = "Elige una contraseña.";
    else if (password.length < PASSWORD_MIN_LENGTH) {
        errors.password = `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres.`;
    }
    return errors;
}

export const hasErrors = (errors) => Object.keys(errors).length > 0;
export const firstError = (errors) => Object.values(errors)[0] ?? null;

// Mensaje para el usuario a partir del error de authService.auth().
// Devuelve null si no hay respuesta del servidor (fallo de red): cada
// plataforma muestra entonces su propio aviso de conexión.
export function authErrorMessage(error, mode = "login") {
    if (!error?.response) return null;
    const { status, data } = error.response;
    const msg = data?.msg;

    if (mode === "register") {
        if (status === 409 || msg === "Username already taken" || msg === "Username already exists") {
            return "Este nombre de usuario ya existe. Elige otro.";
        }
        if (msg === "User already exists" || status === 403) {
            return "Este correo electrónico ya está registrado.";
        }
        if (status === 400) return "Revisa los datos del formulario.";
    } else {
        if (msg === "Esta cuenta ha sido desactivada") {
            return "Esta cuenta ha sido desactivada. Para reactivarla contacte con soporte: suport@desvan.com";
        }
        if (status === 404 || status === 401) return "El correo o la contraseña no son correctos.";
    }
    return "No se ha podido completar la operación. Inténtalo de nuevo.";
}
