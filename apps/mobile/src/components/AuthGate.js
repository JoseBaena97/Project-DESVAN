// Ruta protegida (E4-04): sin sesión muestra la invitación a entrar o
// registrarse; con sesión, el contenido. Al iniciar sesión el store cambia
// y la pantalla se actualiza sola, sin navegar.
//   <AuthGate icon="heart-outline" title="Tus favoritos" message="…">
//       …contenido privado…
//   </AuthGate>
//   <AuthGate mascot={images.mascotFavorites} …>   ← mascota en vez de icono
import { useStore } from "../lib/store";
import { LoginPrompt } from "./LoginPrompt";

export function AuthGate({ icon, mascot, title, message, children }) {
    const { store } = useStore();
    if (!store.auth || !store.user) {
        return <LoginPrompt icon={icon} mascot={mascot} title={title} message={message} />;
    }
    return children;
}
