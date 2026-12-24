// Utilidades comunes a la web y a la app.
export {
    EMAIL_PATTERN,
    PASSWORD_MIN_LENGTH,
    USERNAME_PATTERN,
    authErrorMessage,
    firstError,
    hasErrors,
    validateEmail,
    validateLogin,
    validateRegister,
} from "./validation.js";
export {
    containsWords,
    mentionsPlace,
    normalize,
    rankPlaces,
    removeWords,
    searchPlaces,
} from "./rankPlaces.js";
