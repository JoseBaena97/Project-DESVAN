// Ruta protegida (E4-04): sin sesión muestra la invitación a entrar o
// registrarse; con sesión, el contenido. Al iniciar sesión el store cambia
// y la pantalla se actualiza sola, sin navegar.
//   <AuthGate icon="heart-outline" title="Tus favoritos" message="…">
//       …contenido privado…
//   </AuthGate>
import { useStore } from "../lib/store";
import { LoginPrompt } from "./LoginPrompt";

export function AuthGate({ icon, title, message, children }) {
    const { store } = useStore();
    if (!store.auth || !store.user) {
        return <LoginPrompt icon={icon} title={title} message={message} />;
    }
    return children;
}
