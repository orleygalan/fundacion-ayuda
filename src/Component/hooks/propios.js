// Documentos creados desde este dispositivo: las notificaciones no avisan de lo que uno mismo publica.
// El id se genera antes de escribir, así se conoce aunque el aviso llegue antes que la confirmación.
const propios = new Set();

export const marcarPropio = (id) => propios.add(id);
export const esPropio = (id) => propios.has(id);
