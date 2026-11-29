// Siluetas que ocupan el lugar del contenido mientras llega.

const Hueso = ({ className = "", style }) => <span className={`hueso ${className}`} style={style} aria-hidden="true" />;

const veces = (n, pintar) => Array.from({ length: n }, (_, i) => pintar(i));

function Zona({ texto, className, children }) {
    return (
        <div className={className} role="status">
            <span className="solo-lector">{texto}</span>
            {children}
        </div>
    );
}

const Lineas = ({ anchos = ["100%", "92%", "64%"] }) => anchos.map((width, i) => <Hueso key={i} className="linea" style={{ width }} />);

export function EsqueletoApp() {
    return (
        <Zona texto="Revisando tu sesión..." className="pagina esqueleto-app">
            <Hueso className="barra" />
            <Hueso className="bloque-grande" />
            <div className="esqueleto-rejilla">{veces(3, (i) => <Hueso key={i} className="tarjeta" />)}</div>
        </Zona>
    );
}

// Silueta de una publicación: encabezado, una línea de texto y la foto.
const Publicacion = () => (
    <div className="esqueleto-caja">
        <div className="esqueleto-fila">
            <Hueso className="circulo" />
            <div><Lineas anchos={["55%", "28%"]} /></div>
        </div>
        <Lineas anchos={["80%"]} />
        <Hueso className="medio" />
    </div>
);

export function EsqueletoMuro() {
    return (
        <Zona texto="Cargando publicaciones..." className="muro">
            {veces(2, (i) => <Publicacion key={i} />)}
        </Zona>
    );
}

// Al final del muro, mientras llegan más publicaciones.
export function EsqueletoMas() {
    return (
        <Zona texto="Cargando más publicaciones..." className="muro">
            <Publicacion />
        </Zona>
    );
}

export function EsqueletoHistorias() {
    return (
        <Zona texto="Cargando historias..." className="esqueleto-historias">
            {veces(4, (i) => <Hueso key={i} className="historia-hueso" />)}
        </Zona>
    );
}

// Rejillas de tarjetas: anuncios, galería, currículums.
export function EsqueletoRejilla({ texto, cantidad = 6, alto = 200 }) {
    return (
        <Zona texto={texto} className="esqueleto-rejilla">
            {veces(cantidad, (i) => <Hueso key={i} className="tarjeta" style={{ height: alto }} />)}
        </Zona>
    );
}

// Listas con foto y dos líneas: chats, grupos, usuarios.
export function EsqueletoLista({ texto, cantidad = 4 }) {
    return (
        <Zona texto={texto} className="esqueleto-lista">
            {veces(cantidad, (i) => (
                <div key={i} className="esqueleto-fila">
                    <Hueso className="circulo" />
                    <div><Lineas anchos={["70%", "45%"]} /></div>
                </div>
            ))}
        </Zona>
    );
}

export function EsqueletoMensajes() {
    return (
        <Zona texto="Cargando mensajes..." className="esqueleto-mensajes">
            {["55%", "38%", "64%", "30%"].map((width, i) => <Hueso key={i} className={i % 2 ? "burbuja-hueso propia" : "burbuja-hueso"} style={{ width }} />)}
        </Zona>
    );
}

export function EsqueletoTexto({ texto = "Cargando...", bloques = 1 }) {
    return (
        <Zona texto={texto} className="esqueleto-textos">
            {veces(bloques, (i) => (
                <div key={i} className="esqueleto-caja">
                    <Hueso className="titulo" />
                    <Lineas />
                </div>
            ))}
        </Zona>
    );
}
