import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import Confirmar from "./Confirmar";
import TextoAuto from "./TextoAuto";

// Lista de textos con agregar y quitar. "largo" usa cajas de varias líneas.
export default function ListaEditable({ titulo, etiqueta, valores, onCambiar, largo = false, ...campo }) {
    const [porQuitar, setPorQuitar] = useState(null);
    const quitar = (i) => onCambiar(valores.filter((_, j) => j !== i));
    // Las largas crecen con el texto en lugar de mostrar scroll.
    const Campo = largo ? TextoAuto : "input";

    return (
        <fieldset className="lista-editable">
            <legend>{titulo} ({valores.length})</legend>
            {valores.map((valor, i) => (
                // Las filas no tienen identidad propia: la posición es su clave.
                <div key={i} className="fila-editable">
                    <Campo
                        className="campo"
                        rows={largo ? 2 : undefined}
                        {...campo}
                        value={valor}
                        aria-label={`${etiqueta} ${i + 1}`}
                        onChange={(e) => onCambiar(valores.map((v, j) => (j === i ? e.target.value : v)))}
                    />
                    <button type="button" className="boton-icono peligro" aria-label={`Quitar ${etiqueta.toLowerCase()} ${i + 1}`} onClick={() => (valor.trim() ? setPorQuitar(i) : quitar(i))}>
                        <Trash2 size={18} aria-hidden="true" />
                    </button>
                </div>
            ))}
            <button type="button" className="boton boton-claro boton-chico" onClick={() => onCambiar([...valores, ""])}>
                <Plus size={16} aria-hidden="true" /> Agregar {etiqueta.toLowerCase()}
            </button>
            {porQuitar !== null && (
                <Confirmar
                    titulo={`Quitar ${etiqueta.toLowerCase()}`}
                    mensaje={`Se quitará “${valores[porQuitar]}”. El cambio se aplica al guardar.`}
                    textoAccion="Quitar"
                    accion={() => quitar(porQuitar)}
                    onCerrar={() => setPorQuitar(null)}
                />
            )}
        </fieldset>
    );
}
