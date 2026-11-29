import { useLayoutEffect, useRef } from "react";

// Caja de texto que crece con lo que se escribe, así nunca muestra scroll propio.
export default function TextoAuto({ value, className = "", ...props }) {
    const caja = useRef(null);

    useLayoutEffect(() => {
        const nodo = caja.current;
        const ajustar = () => {
            nodo.style.height = "auto";
            // scrollHeight no incluye los bordes; se suman para que no aparezca la barra.
            nodo.style.height = `${nodo.scrollHeight + nodo.offsetHeight - nodo.clientHeight}px`;
        };
        ajustar();
        // Si cambia el ancho (otra pantalla, otra sección), el texto ocupa otras líneas.
        // Solo el ancho: el alto lo cambia "ajustar" y no debe volver a dispararlo.
        let ancho = nodo.clientWidth;
        const observador = new ResizeObserver(() => {
            if (nodo.clientWidth === ancho) return;
            ancho = nodo.clientWidth;
            ajustar();
        });
        observador.observe(nodo);
        return () => observador.disconnect();
    }, [value]);

    return <textarea ref={caja} value={value} className={`${className} texto-auto`.trim()} {...props} />;
}
