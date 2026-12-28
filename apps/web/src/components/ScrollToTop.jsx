import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import PropTypes from "prop-types";

// Sube al principio de la página en cada navegación (enlaces, navigate()).
// Usa location.key para que también funcione al pulsar un enlace a la misma
// página (p. ej. los del footer que llevan a "/"). Con Atrás/Adelante del
// navegador (POP) no hace nada, para que se mantenga la posición anterior.
const ScrollToTop = ({ children }) => {
    const { key } = useLocation();
    const navigationType = useNavigationType();

    useEffect(() => {
        if (navigationType !== "POP") {
            window.scrollTo(0, 0);
        }
    }, [key, navigationType]);

    return children;
};

export default ScrollToTop;

ScrollToTop.propTypes = {
    children: PropTypes.any
};
