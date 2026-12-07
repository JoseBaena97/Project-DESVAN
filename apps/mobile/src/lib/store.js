// Estado global de la app: el mismo reducer que la web (@desvan/shared/store).
//   const { store, dispatch } = useStore();
import { createContext, useContext, useMemo, useReducer } from "react";
import { initialStore, storeReducer } from "@desvan/shared/store";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
    const [store, dispatch] = useReducer(storeReducer, undefined, initialStore);
    const value = useMemo(() => ({ store, dispatch }), [store]);
    return <StoreContext value={value}>{children}</StoreContext>;
}

export function useStore() {
    const context = useContext(StoreContext);
    if (!context) throw new Error("useStore() necesita estar dentro de <StoreProvider>");
    return context;
}
