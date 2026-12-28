import React, { useState, useEffect } from "react";
import { useNavigate,useLocation, Link } from "react-router-dom";
import useGlobalReducer from "../hooks/useGlobalReducer";
import { authService } from "@desvan/shared/services";
import { authErrorMessage, firstError, hasErrors, validateLogin, validateRegister } from "@desvan/shared/utils";
import "./Login.css";


export const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { store, dispatch, showErrorAlert } = useGlobalReducer();
  const returnPath = location.state?.from || "/explorar";

  // State to toggle between login and registration panels
  const [isRegister, setIsRegister] = useState(false);

  // Form inputs state
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    type: "login",
  });

  // UI States
  const [showPassword, setShowPassword] = useState(false);
  // Respuesta del login cuando la cuenta estaba pendiente de eliminarse y se ha
  // recuperado: se avisa antes de entrar
  const [restoredLogin, setRestoredLogin] = useState(null);

  const enter = (data) => {
    dispatch({
      type: 'auth',
      payload: {
        user: data.data
      }
    });
    navigate(data.data?.is_admin ? '/backoffice' : returnPath, { replace: true });
  };
  

  // Handle changes in input fields
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = formData.type === "register" ? validateRegister(formData) : validateLogin(formData);
    if (hasErrors(errors)) {
      showErrorAlert(firstError(errors));
      return;
    }

    showErrorAlert(null);
    dispatch({ type: 'setLoading', payload: true });

    const payload = { ...formData, username: formData.username.trim(), email: formData.email.trim() };

    authService.auth(payload).then((data) => {
      //Para register y autologin
      if (payload.type === 'register') {
        return authService.auth({ ...payload, type: 'login' })
      }
      return data;
    })
      .then(data => {
        if (data.account_restored) {
          setRestoredLogin(data);
          return;
        }
        enter(data);
      })
      .catch((err) => {
        showErrorAlert(authErrorMessage(err, formData.type) ?? (err.message || "Error inesperado."));
      })
      .finally(() => {
        dispatch({ type: 'setLoading', payload: false });
      });

  };



  useEffect(() => {
    if (store.auth && store.user) {
      navigate(store.user.is_admin ? '/backoffice' : returnPath, { replace: true });
    }
  }, [store.user, navigate, returnPath]);

  // Toggle state between Login and Register
  const handleToggleMode = () => {
    setIsRegister(!isRegister);
    showErrorAlert(null);
    
    setFormData({
      username: "",
      email: "",
      password: "",
      type: formData.type === "register" ? "login" : "register",
    });
  };

  return (
    <div className={`auth-page-container ${isRegister ? "register-mode" : ""}`}>

      {/* 1. DECORATIVE SIDEBAR (Sliding / Vintage Theme) */}
      <div className="auth-sidebar">
        {/* Background Paper Texture Overlay is handled in CSS */}

        {/* Dynamic Sidebar Content Container */}
        <div className="sidebar-content-wrapper">
          <div className={`sidebar-slide-content ${isRegister ? "slide-out" : "slide-in"}`}>
            {!isRegister ? (
              <>
                <h1 className="sidebar-title">Bienvenido al Desván</h1>
                <div className="vintage-divider"></div>
                <p className="sidebar-subtitle">Personas reales, tesoros auténticos.</p>
                <div className="mascot-container">
                  {/* 
                      MASCOT IMAGE: PLACE HERE /src/assets/img/caja06.png 
                      (Mascot waving cheerfully, standing on stone/brick shadow floor)
                  */}
                  <div className="mascot-image mascot-waving"></div>
                </div>
              </>
            ) : (
              <>
                <h1 className="sidebar-title">Hoy es un buen día para empezar</h1>
                <div className="vintage-divider"></div>
                <p className="sidebar-subtitle">Reconecta con lo auténtico.</p>
                <div className="mascot-container">
                  {/* 
                      MASCOT IMAGE: PLACE HERE /src/assets/img/caja05.png 
                      (Mascot reading the "OLD BOOK OF SECRETS" with glasses, standing on shadow floor)
                  */}
                  <div className="mascot-image mascot-reading"></div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Torn Paper Boundary Effect */}
        <div className="torn-paper-edge"></div>
      </div>

      {/* 2. FORM PANEL AREA (Holds the Floating Premium Form Card) */}
      <div className="auth-form-area">
        <div className="auth-card">

          {/* Back Button */}
          <button className="auth-back-btn" onClick={() => navigate(-1)}>
            <i className="fa-solid fa-arrow-left"></i> Volver
          </button>

          {/* Brand Icon Header */}
          <div className="brand-header">
            <div className="brand-box-icon">
              <i className="fa-solid fa-cube"></i>
            </div>
            <h2 className="auth-card-title">
              {isRegister ? "REGÍSTRATE" : "INICIAR SESIÓN"}
            </h2>
            <p className="auth-card-subtitle">
              Presente sus credenciales para acceder a la sala de artefactos.
            </p>
          </div>

          {/* Feedback Messages */}
          {store.error && (
            <div className={`auth-alert ${store.error.includes("¡Registro completado!") ? "alert-success" : "alert-danger"}`}>
              <i className={store.error.includes("¡Registro completado!") ? "fa-solid fa-circle-check" : "fa-solid fa-circle-exclamation"}></i>
              <span>{store.error}</span>
            </div>
          )}

          {/* Authentication Form */}
          <form className="auth-form" onSubmit={handleSubmit}>
            {isRegister && (
              <div className="form-group">
                <label className="form-label" htmlFor="username">USERNAME</label>
                <div className="input-wrapper">
                  <i className="fa-regular fa-user input-icon"></i>
                  <input
                    type="text"
                    id="username"
                    name="username"
                    
                    placeholder="Tu nombre de usuario"
                    value={formData.username}
                    onChange={handleChange}
                  />
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="email">EMAIL</label>
              <div className="input-wrapper">
                <i className="fa-regular fa-envelope input-icon"></i>
                <input
                  type="email"
                  id="email"
                  name="email"
                  
                  placeholder="correo@ejemplo.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <div className="label-row">
                <label className="form-label" htmlFor="password">CONTRASEÑA</label>
                {!isRegister && (
                  <Link to="/forgot-password" className="forgot-password-link">¿Olvidaste tu contraseña?</Link>
                )}
              </div>
              <div className="input-wrapper">
                <i className="fa-solid fa-lock input-icon"></i>
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  <i className={showPassword ? "fa-regular fa-eye-slash" : "fa-regular fa-eye"}></i>
                </button>
              </div>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={store.loading}>
              {store.loading ? (
                <>
                  <span className="spinner"></span> Procesando...
                </>
              ) : (
                <>
                  {isRegister ? "UNIRSE AL DESVÁN" : "ENTRAR AL DESVÁN"}{" "}
                  <i className="fa-solid fa-arrow-right"></i>
                </>
              )}
            </button>
          </form>

          {/* Form Switcher & Monospace Text Divider */}
          <div className="auth-switcher-divider">
            {!isRegister ? (
              <>
                <p className="monospace-text">o continúa con</p>
                <button type="button" className="auth-toggle-btn" onClick={handleToggleMode}>
                  <i className="fa-regular fa-user font-icon-left"></i>
                  ¿Eres nuevo? <strong className="highlight-link"><i className="fa-regular fa-pen-to-square font-icon-right"></i> Registrarse</strong>
                </button>
              </>
            ) : (
              <button type="button" className="auth-toggle-btn mt-4" onClick={handleToggleMode}>
                <i className="fa-regular fa-user font-icon-left"></i>
                ¿Ya tienes cuenta? <strong className="highlight-link"><i className="fa-regular fa-pen-to-square font-icon-right"></i> Iniciar Sesión</strong>
              </button>
            )}
          </div>

          {/* Footer Value Propositions inside the Card */}
          <div className="auth-card-footer">
            <div className="value-prop">
              <div className="value-prop-header">
                <i className="fa-solid fa-shield-halved val-icon"></i>
                <h4>Seguro</h4>
              </div>
              <p>Tus datos siempre protegidos</p>
            </div>

            <div className="value-prop">
              <div className="value-prop-header">
                <i className="fa-solid fa-cube val-icon"></i>
                <h4>Privado</h4>
              </div>
              <p>Solo tú tienes acceso a tus recuerdos</p>
            </div>

            <div className="value-prop">
              <div className="value-prop-header">
                <i className="fa-regular fa-heart val-icon"></i>
                <h4>Personal</h4>
              </div>
              <p>Hecho para guardar lo que más importa</p>
            </div>
          </div>

        </div>
      </div>

      {restoredLogin && (
        <div className="account-restored-backdrop">
          <div className="account-restored-modal" role="dialog" aria-modal="true" aria-labelledby="account-restored-title">
            <h3 id="account-restored-title">
              <i className="fa-solid fa-circle-check" /> ¡Cuenta recuperada!
            </h3>
            <p>
              Habías pedido eliminar tu cuenta. Al volver a entrar la hemos recuperado y ya no
              se borrará. Los eventos que se cancelaron siguen cancelados.
            </p>
            <button type="button" className="account-restored-btn" onClick={() => enter(restoredLogin)}>
              Entrar al Desván
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
