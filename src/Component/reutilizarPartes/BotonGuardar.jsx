export default function BotonGuardar({ guardado }) {
    return (
        <>
            {guardado.error && <p className="mensaje-error" role="alert">{guardado.error}</p>}
            {guardado.listo && <p className="mensaje-listo" role="status">Cambios guardados.</p>}
            <button type="submit" className="boton" disabled={guardado.guardando}>
                {guardado.guardando ? "Guardando..." : "Guardar cambios"}
            </button>
        </>
    );
}
