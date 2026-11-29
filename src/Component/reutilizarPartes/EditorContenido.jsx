import { useState } from "react";
import { setDoc } from "firebase/firestore";
import { referenciaDatos, useDatos } from "../hooks/useDatos";
import { useGuardado } from "../hooks/useGuardado";
import BotonGuardar from "./BotonGuardar";
import ListaEditable from "./ListaEditable";
import TextoAuto from "./TextoAuto";

const TEXTOS = [
    ["nosotros", "Sobre nosotros"],
    ["objetivo", "Objetivo"],
    ["vision", "Visión"],
    ["mision", "Misión"],
];

const limpiar = (valores) => valores.map((v) => v.trim()).filter(Boolean);

export default function EditorContenido() {
    const datos = useDatos();
    const [textos, setTextos] = useState(() => Object.fromEntries(TEXTOS.map(([campo]) => [campo, datos[campo]])));
    const [principios, setPrincipios] = useState(datos.principios);
    const [objetivos, setObjetivos] = useState(datos.objetivos);
    const guardado = useGuardado();

    const enviar = (e) => {
        e.preventDefault();
        if (TEXTOS.some(([campo]) => !textos[campo].trim())) {
            guardado.fallar("Sobre nosotros, objetivo, visión y misión no pueden quedar vacíos.");
            return;
        }
        guardado.ejecutar(() => setDoc(
            referenciaDatos(),
            {
                ...Object.fromEntries(TEXTOS.map(([campo]) => [campo, textos[campo].trim()])),
                principios: limpiar(principios),
                objetivos: limpiar(objetivos),
            },
            { merge: true },
        ));
    };

    return (
        <form className="editor" onSubmit={enviar} onChange={guardado.reiniciar}>
            <h2>Contenido de la portada</h2>
            {TEXTOS.map(([campo, etiqueta]) => (
                <label key={campo}>
                    {etiqueta}
                    <TextoAuto className="campo" rows="3" value={textos[campo]} onChange={(e) => setTextos((t) => ({ ...t, [campo]: e.target.value }))} required />
                </label>
            ))}
            <ListaEditable titulo="Principios" etiqueta="Principio" largo valores={principios} onCambiar={setPrincipios} />
            <ListaEditable titulo="Objetivos generales" etiqueta="Objetivo general" largo valores={objetivos} onCambiar={setObjetivos} />
            <BotonGuardar guardado={guardado} />
        </form>
    );
}
