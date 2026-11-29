import { useEffect, useState } from "react";

// Dirección temporal para previsualizar un archivo antes de subirlo.
export function useVistaPrevia(archivo) {
    const [url, setUrl] = useState(null);

    useEffect(() => {
        if (!archivo) {
            setUrl(null);
            return undefined;
        }
        const nueva = URL.createObjectURL(archivo);
        setUrl(nueva);
        return () => URL.revokeObjectURL(nueva);
    }, [archivo]);

    return url;
}
