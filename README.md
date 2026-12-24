# RAXT

Sitio oficial de RAXT, artista de San Pedro, Putumayo. [Web](https://raxt.amplify.app/) · [Perfil del artista](https://raxt.amplify.app/artista/)

## AWS Amplify Gen 3

La aplicación `raxt` se compila desde la raíz de la rama `main`. El archivo `amplify.jsonc` indica cómo instalar, compilar y publicar la carpeta `dist/`. Las pruebas de la web se ejecutan como parte de la compilación.

El dominio de producción es [raxt.amplify.app](https://raxt.amplify.app). Al conectar un dominio propio, define `SITE_URL` con el nuevo origen HTTPS y vuelve a desplegar. Se actualizan los enlaces canónicos, los datos del artista, las vistas previas y el mapa del sitio.

Contacto muestra el formulario de suscripción en español e inglés. La dirección del estudio queda fuera de la web.

## Desarrollo

Usa Node.js 22 o posterior. Ejecuta `npm ci` y `npm run build` y sirve el contenido de `dist/` en la raíz de un servidor HTTP. Para comprobar el sitio generado, ejecuta `node --test`.

- `index.template`, `site.css` y `site.js` definen la portada y la navegación en español e inglés.
- `public/catalog.json` contiene las canciones, el lanzamiento destacado, los videos, los conciertos, las fotos y los enlaces oficiales.
- `public/chronicles*.json` contiene las crónicas de Loverboy en ambos idiomas.
- `public/map.json` contiene el mapa y las historias del Putumayo.
- `public/assets/` contiene el material gráfico y las tipografías con sus licencias.

La edición estática usa el perfil oficial de Instagram para las solicitudes de prensa y contratación. Las herramientas internas y los datos de suscriptores quedan fuera de este repositorio.

© RAXT Entertainment LLC. & La Nueva Gerencia LLC. Todos los derechos reservados.

## Suscripciones

La compilación de Amplify proporciona `AMPLIFY_BACKEND_URL` y `AMPLIFY_BACKEND_PUBLISHABLE_KEY`. Solo la URL del servicio y su clave de uso público llegan al navegador. Sin ellas, las copias estáticas enlazan al formulario oficial y el sitio principal desactiva el registro.

La migración en `migrations/` habilita la función `subscribe_raxt`. Con consentimiento se registra el correo normalizado, idioma y hora en `newsletter.subscribers`. Si se repite un correo, la función devuelve la misma respuesta y conserva un solo registro. La tabla queda fuera de la API pública. Para consultar la lista se requiere acceso administrativo a la base de producción. No se envían campañas ni correos de confirmación.
