import { useState } from "react";
import { BookOpen } from "lucide-react";
import { eliminarVersiculo, tonoDe, useVersiculoDeHoy } from "../hooks/versiculo";
import { useSesion } from "../hooks/useSesion";
import MenuOpciones from "./MenuOpciones";
import Confirmar from "./Confirmar";
import Compartir from "./Compartir";
import EditorVersiculo from "./EditorVersiculo";
import { EsqueletoTexto } from "./Esqueletos";
import { useDatos } from "../hooks/useDatos";

export default function VersiculoDelDia() {
    const { esAdmin } = useSesion();
    const versiculo = useVersiculoDeHoy();
    const { cargando } = useDatos();
    const [editando, setEditando] = useState(false);
    const [borrando, setBorrando] = useState(false);

    if (cargando) return <EsqueletoTexto texto="Cargando el versículo..." />;

    // Sin versículo de hoy no hay tarjeta: el administrador solo ve un botón flotante para subirlo.
    if (!versiculo && !esAdmin) return null;

    const mensaje = versiculo && `“${versiculo.texto}” (${versiculo.cita})`;

    return (
        <>
            {versiculo ? (
                <figure className={`versiculo-dia tono-${tonoDe(versiculo)}`}>
                    <div className="versiculo-cabeza">
                        <h1>Versículo del día</h1>
                        {esAdmin && <MenuOpciones etiqueta="Opciones del versículo" onEditar={() => setEditando(true)} onEliminar={() => setBorrando(true)} />}
                    </div>
                    <blockquote>“{versiculo.texto}”</blockquote>
                    <figcaption>
                        <cite>{versiculo.cita}</cite>
                        <Compartir className="boton boton-chico" texto={mensaje} />
                    </figcaption>
                </figure>
            ) : (
                <button type="button" className="boton-flotante" onClick={() => setEditando(true)}>
                    <BookOpen size={20} aria-hidden="true" /> Subir versículo
                </button>
            )}
            {editando && <EditorVersiculo onCerrar={() => setEditando(false)} />}
            {borrando && (
                <Confirmar titulo="Eliminar versículo" mensaje="El versículo de hoy se quita para todos." accion={eliminarVersiculo} onCerrar={() => setBorrando(false)} />
            )}
        </>
    );
}
