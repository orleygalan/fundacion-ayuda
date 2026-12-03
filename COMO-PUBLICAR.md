# Cómo publicar

Proyecto de Firebase: `fundacion-ayuda`. Sitio: https://www.ministeriosemillasdesalvacion.cloud

## 1. Reglas de Firestore

1. Entra a https://console.firebase.google.com/project/fundacion-ayuda/firestore/databases/-default-/rules
2. **Antes de cambiar nada**, copia todo lo que hay y guárdalo en un archivo de texto (es tu respaldo).
3. Borra todo el contenido del editor.
4. Pega completo el archivo `firestore.rules`.
5. Pulsa **Publicar**. Si marca un error en rojo, no publica nada: copia el mensaje.

## 2. Reglas de Storage

1. Entra a https://console.firebase.google.com/project/fundacion-ayuda/storage/fundacion-ayuda.appspot.com/rules
2. Guarda el respaldo de lo que hay.
3. Borra todo y pega completo `storage.rules`.
4. Pulsa **Publicar**. La consola preguntará si permites que Storage lea Firestore
   (para saber quién es administrador): acepta.

## 3. Dominios autorizados

https://console.firebase.google.com/project/fundacion-ayuda/authentication/settings

En **Dominios autorizados** elimina:

- `47nbqmc2-5173.use2.devtunnels.ms`
- `fundacion-ayuda-ers9p4v4x-clon-zillows-projects.vercel.app`

Deja `fundacion-ayuda.firebaseapp.com`, `fundacion-ayuda.web.app` y
`www.ministeriosemillasdesalvacion.cloud`. `localhost` solo si sigues desarrollando.

## 4. Publicar el sitio

Los cambios están en tu computador. Hay que hacer commit y push; Vercel publica solo.
Publica primero las reglas (pasos 1 y 2) y enseguida el sitio.

## 5. Probar con cuentas reales

Con un **administrador**:

- Crear, editar y borrar: publicación con foto, anuncio, historia, versículo y currículum con PDF.
- Configuración: guardar Datos y Contenido; agregar y quitar un administrador.

Con un **usuario normal** (otra cuenta):

- Registrarse; ver el muro; dar y quitar «Me gusta»; comentar; compartir.
- Escribir a un administrador por el chat.
- Entrar a un grupo por enlace y escribir.

En una ventana **sin sesión**: la portada muestra los textos que guardaste en Configuración.

Si algo dice que no tienes permiso, vuelve a pegar las reglas de respaldo y avisa qué fallaba.

## 6. Pendiente en la consola

- **Authentication → Sign-in method:** Google y Facebook activos.
- La aplicación de Facebook (developers.facebook.com) en modo **Activo**, con la dirección de
  la política de privacidad: `https://www.ministeriosemillasdesalvacion.cloud/privacidad`
- **Uso y facturación:** crear una alerta de presupuesto.
- **App Check** (opcional): actívalo primero en modo de supervisión, sin exigirlo.

## Si cambian los administradores principales

La lista está en tres sitios y deben coincidir: `src/Component/confgSDK/marca.js`,
`firestore.rules` y `storage.rules`.
