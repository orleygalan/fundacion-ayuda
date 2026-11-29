import { milisegundos } from "./contenido";

export function haceCuanto(fecha, ahora = Date.now()) {
    const ms = milisegundos(fecha);
    if (!ms) return "";
    const minutos = Math.floor((ahora - ms) / 60000);
    if (minutos < 1) return "Ahora";
    if (minutos < 60) return `Hace ${minutos} min`;
    if (minutos < 24 * 60) return `Hace ${Math.floor(minutos / 60)} h`;
    if (minutos < 7 * 24 * 60) return `Hace ${Math.floor(minutos / (24 * 60))} d`;
    return new Date(ms).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });
}

export const mensajeDeError = (e) => (e.code === "permission-denied" || e.code === "storage/unauthorized"
    ? "Firebase no permite esta acción: falta dar permiso en las reglas."
    : "No se pudo completar. Revisa tu conexión e intenta de nuevo.");
