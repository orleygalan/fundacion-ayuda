export function Aviso({ children, tipo = "vacio" }) {
    return <p className={`estado estado-${tipo}`} role={tipo === "error" ? "alert" : undefined}>{children}</p>;
}
