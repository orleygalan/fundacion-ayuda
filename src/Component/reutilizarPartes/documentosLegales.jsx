/* eslint-disable react-refresh/only-export-components */
import { DIRECCION, NOMBRE, PRIVACIDAD_URL, SITIO_URL, TERMINOS_URL } from "../confgSDK/marca";

// Fecha de la versión vigente. Si cambias el texto, cambia también esta fecha.
export const VIGENCIA = "2 de diciembre de 2026";
const SITIO = SITIO_URL.replace("https://", "");

function Terminos({ correo, nit }) {
    return (
        <>
            <section id="aceptacion">
                <h2>1. Aceptación</h2>
                <p>
                    Estos términos regulan el uso de la aplicación web del {NOMBRE} ({SITIO}). Al crear tu cuenta
                    marcas que los leíste y los aceptas. Si no estás de acuerdo, no crees una cuenta ni uses las
                    secciones que la requieren.
                </p>
            </section>

            <section id="quienes">
                <h2>2. Quiénes somos</h2>
                <p>
                    La aplicación pertenece al {NOMBRE}, organización sin ánimo de lucro identificada con NIT {nit},
                    con domicilio en {DIRECCION}, Colombia. Puedes escribirnos a <a href={`mailto:${correo}`}>{correo}</a>.
                </p>
            </section>

            <section id="cuenta">
                <h2>3. Tu cuenta</h2>
                <ul>
                    <li>Te registras con tu cuenta de Google o de Facebook; no creamos ni guardamos contraseñas.</li>
                    <li>Registrarse e iniciar sesión no son lo mismo: para entrar primero debes registrarte y aceptar estos términos y la política de privacidad.</li>
                    <li>Eres responsable de lo que se haga con tu cuenta. Si crees que alguien más la está usando, avísanos.</li>
                    <li>Los menores de 18 años solo pueden usar la aplicación con autorización de su padre, madre o representante legal.</li>
                </ul>
            </section>

            <section id="servicios">
                <h2>4. Qué ofrece la aplicación</h2>
                <ul>
                    <li><strong>Mi Día:</strong> publicaciones, historias, anuncios y el versículo del día que comparte el ministerio.</li>
                    <li><strong>Comentarios, «me gusta» y compartir:</strong> cualquier persona registrada puede comentar las publicaciones y ver los comentarios de los demás.</li>
                    <li><strong>Chat y grupos:</strong> conversaciones con los administradores y grupos a los que se entra solo por invitación.</li>
                    <li><strong>Currículum:</strong> los administradores publican hojas de vida de personas de la comunidad que buscan trabajo y lo autorizan.</li>
                    <li><strong>Notificaciones:</strong> avisos de contenido nuevo, solo si los activas.</li>
                </ul>
                <p>Solo los administradores del ministerio pueden publicar historias, anuncios, publicaciones, el versículo del día y crear grupos.</p>
            </section>

            <section id="conducta">
                <h2>5. Normas de convivencia</h2>
                <p>Esta es una comunidad de fe. Al participar te comprometes a:</p>
                <ul>
                    <li>Tratar a todos con respeto. No se permiten insultos, burlas, amenazas, acoso ni discriminación de ningún tipo.</li>
                    <li>No publicar contenido sexual, violento, ilegal, engañoso, publicidad no solicitada (spam) ni cadenas.</li>
                    <li>No hacerte pasar por otra persona ni por el ministerio.</li>
                    <li>No compartir datos personales de otras personas (teléfonos, direcciones, fotos) sin su permiso.</li>
                    <li>No intentar acceder a cuentas, grupos o información que no te corresponden, ni dañar el funcionamiento de la aplicación.</li>
                </ul>
            </section>

            <section id="contenido">
                <h2>6. Lo que publicas</h2>
                <ul>
                    <li>Eres responsable de tus comentarios y mensajes, y de la información de la hoja de vida que nos entregues para publicar.</li>
                    <li>Nos permites mostrar ese contenido dentro de la aplicación a las personas que corresponda (por ejemplo, tus comentarios a los usuarios registrados o tus mensajes a los miembros de tu grupo). No lo vendemos ni lo usamos con fines comerciales.</li>
                    <li>Puedes borrar tus propios comentarios cuando quieras. Los administradores pueden eliminar cualquier comentario o contenido que incumpla estas normas.</li>
                </ul>
            </section>

            <section id="ministerio">
                <h2>7. Contenido del ministerio</h2>
                <p>
                    Los textos, imágenes, logotipos y publicaciones del ministerio son de su propiedad o se usan con permiso.
                    Puedes compartirlos con los botones de la aplicación para difundir el mensaje, sin modificarlos ni usarlos
                    con fines comerciales. Las citas bíblicas pertenecen a sus respectivas traducciones.
                </p>
            </section>

            <section id="empleo">
                <h2>8. Currículums</h2>
                <p>
                    El ministerio solo facilita un espacio para que las hojas de vida sean vistas por la comunidad. No es una
                    agencia de empleo, no garantiza que consigas trabajo y no responde por los acuerdos que hagas con terceros.
                    Entréganos solo la información que quieras que otros vean; puedes pedir que la retiremos cuando quieras.
                </p>
            </section>

            <section id="responsabilidad">
                <h2>9. Disponibilidad y responsabilidad</h2>
                <ul>
                    <li>Hacemos lo posible para que la aplicación funcione bien, pero puede tener fallas o interrupciones, y podemos cambiar o retirar funciones.</li>
                    <li>No respondemos por lo que publiquen otras personas ni por servicios externos (Google, Facebook, WhatsApp u otros) a los que enlace la aplicación.</li>
                    <li>La aplicación es gratuita y se ofrece tal como está.</li>
                </ul>
            </section>

            <section id="suspension">
                <h2>10. Suspensión y cierre de cuentas</h2>
                <p>
                    Podemos suspender o cerrar cuentas que incumplan estas normas. Tú puedes pedir que eliminemos tu cuenta y
                    tus datos cuando quieras escribiendo a <a href={`mailto:${correo}`}>{correo}</a>.
                </p>
            </section>

            <section id="cambios">
                <h2>11. Cambios a estos términos</h2>
                <p>
                    Si cambiamos estos términos, publicaremos la nueva versión en esta página con su fecha. Si el cambio es
                    importante, te lo avisaremos dentro de la aplicación.
                </p>
            </section>

            <section id="ley">
                <h2>12. Ley aplicable</h2>
                <p>Estos términos se rigen por las leyes de la República de Colombia.</p>
            </section>
        </>
    );
}

function Privacidad({ correo, nit }) {
    return (
        <>
            <section id="responsable">
                <h2>1. Responsable del tratamiento</h2>
                <p>
                    {NOMBRE}, NIT {nit}, con domicilio en {DIRECCION}, Colombia. Correo para todo lo relacionado con tus
                    datos: <a href={`mailto:${correo}`}>{correo}</a>.
                </p>
                <p>
                    Esta política cumple la Ley 1581 de 2012 y el Decreto 1377 de 2013 (compilado en el Decreto 1074 de 2015)
                    sobre protección de datos personales en Colombia.
                </p>
            </section>

            <section id="datos">
                <h2>2. Qué datos recogemos</h2>
                <ul>
                    <li><strong>De tu cuenta de Google o Facebook:</strong> nombre, correo electrónico, foto de perfil y un identificador de usuario. No recibimos tu contraseña.</li>
                    <li><strong>Lo que haces en la aplicación:</strong> tus comentarios, «me gusta», publicaciones que compartes, mensajes del chat y de los grupos, y los grupos a los que perteneces.</li>
                    <li><strong>Currículum (si nos pides publicarlo):</strong> nombre, foto, oficio que buscas y el archivo PDF de tu hoja de vida.</li>
                    <li><strong>Registro y preferencias:</strong> la fecha en que aceptaste estos documentos y si quieres recibir notificaciones.</li>
                    <li><strong>Datos de uso:</strong> páginas visitadas y datos técnicos generales del dispositivo, recogidos con Google Analytics para entender cómo se usa la aplicación.</li>
                </ul>
            </section>

            <section id="sensibles">
                <h2>3. Datos sensibles</h2>
                <p>
                    Participar en una comunidad de fe puede revelar tus convicciones religiosas, que la ley considera un dato
                    sensible. Solo los tratamos para las finalidades de esta política y con tu autorización expresa, que das
                    al marcar la casilla correspondiente al registrarte. No estás obligado a autorizar el tratamiento de datos
                    sensibles; sin esa autorización no podrás crear una cuenta.
                </p>
            </section>

            <section id="finalidades">
                <h2>4. Para qué los usamos</h2>
                <ul>
                    <li>Crear y administrar tu cuenta y permitirte iniciar sesión.</li>
                    <li>Mostrar tu nombre y foto junto a tus comentarios, mensajes y «me gusta».</li>
                    <li>Hacer funcionar el chat, los grupos y las invitaciones.</li>
                    <li>Publicar tu currículum, si así nos lo pides.</li>
                    <li>Enviarte notificaciones de contenido nuevo, solo si las activas.</li>
                    <li>Contestar tus preguntas y solicitudes.</li>
                    <li>Mejorar la aplicación y mantenerla segura.</li>
                </ul>
                <p>No vendemos ni alquilamos tus datos, y no los usamos para publicidad.</p>
            </section>

            <section id="quien-ve">
                <h2>5. Quién puede ver tu información</h2>
                <ul>
                    <li><strong>Usuarios registrados:</strong> tu nombre y foto en los comentarios y «me gusta», y tu currículum si está publicado. Si te nombran administrador, también tu nombre y foto en el chat.</li>
                    <li><strong>Miembros de tus grupos:</strong> tus mensajes dentro de ese grupo.</li>
                    <li><strong>Administradores del ministerio:</strong> la lista de personas registradas (nombre, correo y foto) y los mensajes que les envías por el chat.</li>
                </ul>
            </section>

            <section id="terceros">
                <h2>6. Servicios que usamos</h2>
                <p>Para funcionar, la aplicación se apoya en proveedores que tratan los datos por encargo nuestro:</p>
                <ul>
                    <li><strong>Google Firebase:</strong> inicio de sesión, base de datos, almacenamiento de fotos y archivos, y analítica.</li>
                    <li><strong>Google y Facebook:</strong> solo para que puedas iniciar sesión con tu cuenta.</li>
                    <li><strong>Vercel:</strong> alojamiento del sitio web.</li>
                </ul>
                <p>
                    Sus servidores pueden estar fuera de Colombia, por lo que tus datos pueden transferirse a otros países con
                    medidas de seguridad adecuadas. Al aceptar esta política autorizas esa transferencia.
                </p>
            </section>

            <section id="derechos">
                <h2>7. Tus derechos</h2>
                <p>Como titular de tus datos puedes, en cualquier momento y de forma gratuita:</p>
                <ul>
                    <li>Conocer, actualizar y rectificar tus datos.</li>
                    <li>Pedir prueba de la autorización que nos diste.</li>
                    <li>Saber cómo hemos usado tus datos.</li>
                    <li>Revocar tu autorización y pedir que eliminemos tus datos, cuando no exista un deber legal de conservarlos.</li>
                    <li>Presentar quejas ante la Superintendencia de Industria y Comercio (SIC).</li>
                </ul>
            </section>

            <section id="como-ejercer">
                <h2>8. Cómo ejercer tus derechos</h2>
                <p>
                    Escribe a <a href={`mailto:${correo}`}>{correo}</a> desde el correo de tu cuenta, indicando tu nombre y
                    lo que necesitas.
                </p>
                <ul>
                    <li><strong>Consultas</strong> (saber qué datos tenemos y cómo los usamos): respondemos en máximo 10 días hábiles, prorrogables 5 más avisándote.</li>
                    <li><strong>Reclamos</strong> (corregir, actualizar, eliminar o revocar): respondemos en máximo 15 días hábiles, prorrogables 8 más avisándote.</li>
                </ul>
                <p>Puedes borrar tus comentarios tú mismo y desactivar las notificaciones en Configuración cuando quieras.</p>
            </section>

            <section id="conservacion">
                <h2>9. Cuánto tiempo los guardamos</h2>
                <p>
                    Mientras tengas tu cuenta o hasta que pidas eliminarlos. Las historias desaparecen solas cuando vencen
                    (24 horas o una semana) y el versículo del día, al terminar el día. Algunos datos pueden conservarse más
                    tiempo si la ley lo exige.
                </p>
            </section>

            <section id="seguridad">
                <h2>10. Seguridad</h2>
                <p>
                    Usamos conexiones cifradas (HTTPS) y reglas de acceso para que cada persona vea solo lo que le corresponde.
                    Ningún sistema es totalmente infalible; si detectamos un problema que afecte tus datos, te lo informaremos.
                </p>
            </section>

            <section id="navegador">
                <h2>11. Cookies, almacenamiento y notificaciones</h2>
                <ul>
                    <li>Guardamos en tu navegador preferencias como el modo oscuro, el menú plegado y qué historias ya viste.</li>
                    <li>Google Analytics usa cookies para medir las visitas de forma general.</li>
                    <li>Las notificaciones solo se muestran si das permiso en tu navegador; puedes quitarlo cuando quieras desde Configuración o desde el navegador.</li>
                </ul>
            </section>

            <section id="menores">
                <h2>12. Menores de edad</h2>
                <p>
                    Los menores de 18 años solo pueden registrarse con autorización de su padre, madre o representante legal,
                    quien puede ejercer sus derechos en su nombre. Respetamos el interés superior de niñas, niños y adolescentes.
                </p>
            </section>

            <section id="cambios-privacidad">
                <h2>13. Cambios a esta política</h2>
                <p>
                    Publicaremos aquí cualquier cambio con su fecha. Si el cambio afecta las finalidades del tratamiento, te
                    pediremos de nuevo tu autorización.
                </p>
            </section>
        </>
    );
}

export const DOCUMENTOS = {
    terminos: { titulo: "Términos y condiciones", Contenido: Terminos, otro: { ruta: PRIVACIDAD_URL, texto: "Política de privacidad" } },
    privacidad: { titulo: "Política de privacidad y tratamiento de datos", Contenido: Privacidad, otro: { ruta: TERMINOS_URL, texto: "Términos y condiciones" } },
};
