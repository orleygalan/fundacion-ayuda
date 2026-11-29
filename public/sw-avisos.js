// Service worker solo para notificaciones: las muestra (Android no deja hacerlo sin uno)
// y, al tocarlas, abre o enfoca la aplicación en la sección que corresponde.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (evento) => evento.waitUntil(self.clients.claim()));

self.addEventListener("notificationclick", (evento) => {
    evento.notification.close();
    const url = evento.notification.data?.url || "/";
    evento.waitUntil((async () => {
        const ventanas = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
        const abierta = ventanas.find((v) => new URL(v.url).origin === self.location.origin);
        if (abierta) {
            await abierta.focus();
            abierta.postMessage({ tipo: "ir-a", url });
            return;
        }
        await self.clients.openWindow(url);
    })());
});
