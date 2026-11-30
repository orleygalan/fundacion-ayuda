export const NOMBRE = "Ministerio Semillas de Salvación";
// Dirección oficial. Los enlaces que se comparten o invitan apuntan aquí en producción;
// en desarrollo se usa la dirección local para poder probarlos.
export const SITIO_URL = "https://ministeriosemillasdesalvacion.cloud";
export const origenPublico = () => (import.meta.env.PROD ? SITIO_URL : window.location.origin);
export const LEMA = "Compartiendo el mensaje de Fe y Esperanza.";
export const DIRECCION = "Carrera 18D No. 24-02 Barrio Primero de Mayo";
export const CORREO = "marcosangarita09@gmail.com";
export const TELEFONOS = ["3134965775", "3104192453"];
export const TELEFONO_DONACIONES = "3104192453";
export const NIT = "901.812.496-2";
export const MONTO_MAXIMO = 1000000;
// Enlaces que se aceptan al registrarse. OJO: hoy apuntan a otro sitio (carneszamai.com);
// cámbialos por los del ministerio cuando los tengas.
export const TERMINOS_URL = "https://www.carneszamai.com/terminos-y-condiciones";
export const PRIVACIDAD_URL = "https://www.carneszamai.com/politica-de-privacidad";
// Correo, teléfonos, NIT y fundadores son los valores iniciales: lo que se
// guarde en Configuración los reemplaza.
export const FUNDADORES = [
    "Marcos Angarita Pereira", "Orley Galan Vergel", "Harold Fernando Gonzales Garcia", "Claribel Galan Vergel",
    "Omar Yeisith Jaime Reyes", "Luis Alejandro Rozo Sandoval", "Imer A. Ariel Galan",
];

// Cambiar a true para volver a mostrar la sección de Donación.
export const MOSTRAR_DONACION = false;

// Esto solo oculta botones en la interfaz. La protección real de los datos
// debe estar en las reglas de Firestore y Storage.
export const ADMIN_IDS = [
    "UQxvX9IejVW8OOjF2KMek9Jti7M2",
    "7WIvYvqLUMVLYhkw0CBZaXvDH012",
    "WsbosRG1AbR29dj3zPjlQ1HDEtG2",
];
