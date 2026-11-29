import { ImagePlus } from "lucide-react";

const LIMITE = 100 * 1024 * 1024;

// Con "children" se dibuja otro contenido en lugar del icono y el texto.
export default function SelectorArchivo({ texto, onElegir, onError, autoAbrir = false, className = "selector-archivo", children }) {
    const elegir = (e) => {
        const archivo = e.target.files[0];
        e.target.value = "";
        if (!archivo) return;
        if (!/^(image|video)\//.test(archivo.type)) onError("Elige una imagen o un video.");
        else if (archivo.size > LIMITE) onError("El archivo supera los 100 MB.");
        else onElegir(archivo);
    };

    // Abre el explorador de archivos apenas aparece, cuando se pidió "Foto/video".
    const abrir = (nodo) => {
        if (nodo && autoAbrir && !nodo.dataset.abierto) {
            nodo.dataset.abierto = "si";
            nodo.click();
        }
    };

    return (
        <label className={className}>
            {children || <><ImagePlus size={20} aria-hidden="true" />{texto}</>}
            <input ref={abrir} type="file" accept="image/*,video/*" className="solo-lector" onChange={elegir} />
        </label>
    );
}
