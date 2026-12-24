// Prefijos de teléfono del perfil, los mismos que la web (account/Profile.jsx).
// El teléfono se guarda junto: "+34600000000".
//   splitPhone("+34600000000") → { prefix: "+34", number: "600000000" }
//   joinPhone("+34", "600 000 000") → "+34600000000"   ("" si no hay número)

export const PHONE_PREFIXES = [
    { code: "+34", label: "+34 🇪🇸" },
    { code: "+1", label: "+1 🇺🇸" },
    { code: "+44", label: "+44 🇬🇧" },
    { code: "+33", label: "+33 🇫🇷" },
    { code: "+49", label: "+49 🇩🇪" },
    { code: "+39", label: "+39 🇮🇹" },
    { code: "+351", label: "+351 🇵🇹" },
    { code: "+31", label: "+31 🇳🇱" },
    { code: "+32", label: "+32 🇧🇪" },
    { code: "+41", label: "+41 🇨🇭" },
    { code: "+52", label: "+52 🇲🇽" },
    { code: "+54", label: "+54 🇦🇷" },
    { code: "+55", label: "+55 🇧🇷" },
    { code: "+56", label: "+56 🇨🇱" },
    { code: "+57", label: "+57 🇨🇴" },
    { code: "+51", label: "+51 🇵🇪" },
    { code: "+593", label: "+593 🇪🇨" },
    { code: "+598", label: "+598 🇺🇾" },
    { code: "+595", label: "+595 🇵🇾" },
];

export const DEFAULT_PREFIX = "+34";

// Los más largos primero, para que "+351" no se lea como "+35" + "1…"
const BY_LENGTH = [...PHONE_PREFIXES].sort((a, b) => b.code.length - a.code.length);

export function splitPhone(fullPhone) {
    if (!fullPhone) return { prefix: DEFAULT_PREFIX, number: "" };
    if (!fullPhone.startsWith("+")) return { prefix: DEFAULT_PREFIX, number: fullPhone };
    const match = BY_LENGTH.find(({ code }) => fullPhone.startsWith(code));
    return match
        ? { prefix: match.code, number: fullPhone.slice(match.code.length) }
        : { prefix: DEFAULT_PREFIX, number: fullPhone };
}

export function joinPhone(prefix, number) {
    const digits = (number ?? "").replace(/\s+/g, "");
    return digits ? `${prefix}${digits}` : "";
}

export function prefixLabel(code) {
    return PHONE_PREFIXES.find((p) => p.code === code)?.label ?? code;
}
