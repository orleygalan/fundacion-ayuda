import { useState } from "react";
import { setDoc } from "firebase/firestore";
import { referenciaDatos, useDatos } from "../hooks/useDatos";
import { useGuardado } from "../hooks/useGuardado";
import BotonGuardar from "./BotonGuardar";
import ListaEditable from "./ListaEditable";

const limpiar = (valores) => valores.map((v) => v.trim()).filter(Boolean);

export default function EditorDatos() {
    const datos = useDatos();
    const [correo, setCorreo] = useState(datos.correo);
    const [nit, setNit] = useState(datos.nit);
    const [telefonos, setTelefonos] = useState(datos.telefonos);
    const [fundadores, setFundadores] = useState(datos.fundadores);
    const guardado = useGuardado();

    const enviar = (e) => {
        e.preventDefault();
        const numeros = limpiar(telefonos);
        if (!numeros.length || numeros.some((n) => n.replace(/\D/g, "").length < 7)) {
            guardado.fallar("Agrega al menos un teléfono, cada uno con 7 dígitos o más.");
            return;
        }
        guardado.ejecutar(() => setDoc(
            referenciaDatos(),
            { correo: correo.trim(), nit: nit.trim(), telefonos: numeros, fundadores: limpiar(fundadores) },
            { merge: true },
        ));
    };

    return (
        <form className="editor" onSubmit={enviar} onChange={guardado.reiniciar}>
            <h2>Datos del ministerio</h2>
            <label>
                Correo electrónico
                <input className="campo" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
            </label>
            <label>
                NIT
                <input className="campo" value={nit} onChange={(e) => setNit(e.target.value)} required />
            </label>
            <ListaEditable titulo="Números de teléfono" etiqueta="Teléfono" type="tel" valores={telefonos} onCambiar={setTelefonos} />
            <ListaEditable titulo="Fundadores" etiqueta="Fundador" valores={fundadores} onCambiar={setFundadores} />
            <BotonGuardar guardado={guardado} />
        </form>
    );
}
