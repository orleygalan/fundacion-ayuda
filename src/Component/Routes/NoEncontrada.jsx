import { Link } from "react-router-dom";

export default function NoEncontrada() {
    return (
        <div className="pagina">
            <section className="encabezado tono-coral">
                <div className="perdida">
                    <h1>Página no encontrada</h1>
                    <p>La dirección que abriste no existe.</p>
                    <Link to="/" className="boton">Volver al inicio</Link>
                </div>
            </section>
        </div>
    );
}
