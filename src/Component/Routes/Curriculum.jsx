import { useState } from "react";
import { faFileLines } from "@fortawesome/free-solid-svg-icons";
import { Plus } from "lucide-react";
import { eliminarCurriculo, useCurriculos } from "../hooks/curriculos";
import { contienePalabras } from "../hooks/usuarios";
import { useSesion } from "../hooks/useSesion";
import Pagina from "../reutilizarPartes/Pagina";
import TarjetasEmpleo from "../reutilizarPartes/TarjetasEmpleo";
import EditorCurriculo from "../reutilizarPartes/EditorCurriculo";
import Confirmar from "../reutilizarPartes/Confirmar";
import BuscadorBarra from "../reutilizarPartes/BuscadorBarra";
import { Aviso } from "../reutilizarPartes/Estados";
import { EsqueletoRejilla } from "../reutilizarPartes/Esqueletos";

function Documentos() {
    const { esAdmin } = useSesion();
    const { curriculos, error } = useCurriculos();
    const [busqueda, setBusqueda] = useState("");
    const [creando, setCreando] = useState(false);
    const [editando, setEditando] = useState(null);
    const [borrando, setBorrando] = useState(null);

    const encontrados = (curriculos || []).filter((c) => contienePalabras(`${c.persona || ""} ${c.comment || ""}`, busqueda));

    return (
        <div className="curriculos">
            <section className="curriculos-portada">
                <div>
                    <h2>Talento de nuestra comunidad</h2>
                    <p>Personas que buscan trabajo. Si necesitas a alguien, revisa su currículum o comparte su perfil.</p>
                    {esAdmin && (
                        <button type="button" className="boton boton-lima" onClick={() => setCreando(true)}>
                            <Plus size={18} aria-hidden="true" /> Publicar currículum
                        </button>
                    )}
                </div>
                {curriculos && (
                    <p className="curriculos-cuenta tono-sol">
                        <strong>{curriculos.length}</strong>
                        {curriculos.length === 1 ? "persona busca trabajo" : "personas buscan trabajo"}
                    </p>
                )}
            </section>

            {curriculos?.length > 0 && <BuscadorBarra valor={busqueda} onCambiar={setBusqueda} texto="Buscar por nombre o trabajo" />}

            {error && <Aviso tipo="error">No se pudieron cargar los currículums. Recarga la página para intentar de nuevo.</Aviso>}
            {!curriculos && !error && <EsqueletoRejilla texto="Cargando currículums..." cantidad={6} alto={280} />}
            {curriculos && !curriculos.length && <Aviso>Todavía no hay currículums publicados.</Aviso>}
            {curriculos?.length > 0 && !encontrados.length && <Aviso>Nadie coincide con la búsqueda.</Aviso>}
            {encontrados.length > 0 && (
                <TarjetasEmpleo curriculos={encontrados} onEditar={esAdmin ? setEditando : undefined} onEliminar={setBorrando} />
            )}

            {creando && <EditorCurriculo onCerrar={() => setCreando(false)} />}
            {editando && <EditorCurriculo curriculo={editando} onCerrar={() => setEditando(null)} />}
            {borrando && (
                <Confirmar
                    titulo="Eliminar currículum"
                    mensaje={`Se borra el currículum de ${borrando.persona || borrando.comment} para todos y no se puede recuperar.`}
                    accion={() => eliminarCurriculo(borrando)}
                    onCerrar={() => setBorrando(null)}
                />
            )}
        </div>
    );
}

export default function Curriculum() {
    return (
        <Pagina titulo="Currículums" texto="Personas que buscan trabajo." tono="lila" icono={faFileLines}>
            <Documentos />
        </Pagina>
    );
}
