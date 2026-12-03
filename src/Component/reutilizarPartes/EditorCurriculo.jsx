import { useState } from "react";
import { FileText, ImagePlus } from "lucide-react";
import { crearCurriculo, editarCurriculo } from "../hooks/curriculos";
import { mensajeDeError } from "../hooks/tiempo";
import { useVistaPrevia } from "../hooks/useVistaPrevia";
import Modal from "./Modal";

const LIMITE_FOTO = 10 * 1024 * 1024;
const LIMITE_PDF = 20 * 1024 * 1024;

// Sin "curriculo" publica uno nuevo; con él cambia nombre, oficio y foto.
export default function EditorCurriculo({ curriculo, onCerrar }) {
    const [persona, setPersona] = useState(curriculo?.persona || "");
    const [oficio, setOficio] = useState(curriculo?.comment || "");
    const [foto, setFoto] = useState(null);
    const [pdf, setPdf] = useState(null);
    const [progreso, setProgreso] = useState(null);
    const [error, setError] = useState(null);
    const vista = useVistaPrevia(foto);

    const guardando = progreso !== null;
    const imagen = vista || curriculo?.fotoUrl;
    const titulo = curriculo ? "Editar currículum" : "Publicar currículum";
    const tieneFoto = !!foto || !!curriculo?.fotoUrl;
    const completo = persona.trim() && oficio.trim() && tieneFoto && (curriculo || pdf);

    const elegir = (guardar, valido, mensaje) => (e) => {
        const archivo = e.target.files[0];
        e.target.value = "";
        if (!archivo) return;
        if (valido(archivo)) {
            guardar(archivo);
            setError(null);
        } else setError(mensaje);
    };

    const enviar = async (e) => {
        e.preventDefault();
        if (!completo || guardando) return;
        setProgreso(0);
        setError(null);
        try {
            const datos = { persona: persona.trim(), oficio: oficio.trim(), foto };
            if (curriculo) await editarCurriculo(curriculo, datos);
            else await crearCurriculo({ ...datos, pdf, onProgreso: setProgreso });
            onCerrar();
        } catch (err) {
            console.error("Error al guardar el currículum:", err);
            setError(mensajeDeError(err));
            setProgreso(null);
        }
    };

    return (
        <Modal titulo={titulo} onCerrar={() => { if (!guardando) onCerrar(); }}>
            <h2>{titulo}</h2>
            <form className="editor" onSubmit={enviar}>
                {imagen && <img className="foto-previa" src={imagen} alt="Foto elegida" />}
                <label className="selector-archivo">
                    <ImagePlus size={20} aria-hidden="true" />
                    {tieneFoto ? "Cambiar foto de la persona" : "Foto de la persona (obligatoria)"}
                    <input
                        type="file"
                        accept="image/*"
                        className="solo-lector"
                        onChange={elegir(setFoto, (a) => a.type.startsWith("image/") && a.size <= LIMITE_FOTO, "La foto debe ser una imagen de máximo 10 MB.")}
                    />
                </label>
                <label>
                    Nombre de la persona
                    <input className="campo" value={persona} maxLength="60" onChange={(e) => setPersona(e.target.value)} required />
                </label>
                <label>
                    Trabajo que busca
                    <input className="campo" value={oficio} maxLength="60" onChange={(e) => setOficio(e.target.value)} required />
                </label>
                {!curriculo && (
                    <label className="selector-archivo">
                        <FileText size={20} aria-hidden="true" />
                        {pdf ? pdf.name : "Currículum en PDF (obligatorio)"}
                        <input type="file" accept="application/pdf,.pdf" className="solo-lector" onChange={elegir(setPdf, (a) => a.type === "application/pdf" && a.size < LIMITE_PDF, "El currículum debe ser un PDF de menos de 20 MB.")} />
                    </label>
                )}
                {guardando && !curriculo && <progress value={progreso} max="100" />}
                {error && <p className="mensaje-error" role="alert">{error}</p>}
                <button type="submit" className="boton" disabled={!completo || guardando}>
                    {guardando ? "Guardando..." : curriculo ? "Guardar cambios" : "Publicar"}
                </button>
            </form>
        </Modal>
    );
}
