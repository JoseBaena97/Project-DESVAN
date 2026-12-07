// Error de red con botón de reintentar (E3-06).
//   <ErrorState message={error} onRetry={retry} />
import { EmptyState } from "./EmptyState";

export function ErrorState({ title = "Algo ha fallado", message, onRetry, style }) {
    return (
        <EmptyState
            icon="cloud-offline-outline"
            title={title}
            message={message}
            action={onRetry && { label: "Reintentar", icon: "refresh", onPress: onRetry }}
            style={[{ flex: 1 }, style]}
        />
    );
}
