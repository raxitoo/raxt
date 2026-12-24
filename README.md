# RAXT

Sitio oficial de RAXT, artista de San Pedro, Putumayo. [Web](https://raxt.amplify.app/) · [Perfil del artista](https://raxt.amplify.app/artista/)

## AWS Amplify Gen 3

La aplicación `raxt` se compila desde la raíz de la rama `main`. El archivo `amplify.jsonc` indica cómo instalar, compilar y publicar la carpeta `dist/`. Las pruebas de la web se ejecutan como parte de la compilación.

El dominio de producción es [raxt.amplify.app](https://raxt.amplify.app). Al conectar un dominio propio, define `SITE_URL` con el nuevo origen HTTPS y vuelve a desplegar. Se actualizan los enlaces canónicos, los datos del artista, las vistas previas y el mapa del sitio.

Para mostrar la calle en Contacto, define `STUDIO_ADDRESS` en las variables de entorno de producción y vuelve a desplegar. El valor se publica en el sitio. Sin esta variable se muestra la ciudad con el aviso de cita previa.

## Desarrollo

Usa Node.js 22 o posterior. Ejecuta `npm ci` y `npm run build` y sirve el contenido de `dist/` en la raíz de un servidor HTTP. Para comprobar el sitio generado, ejecuta `node --test`.

- `index.template`, `site.css` y `site.js` definen la portada y la navegación en español e inglés.
- `public/catalog.json` contiene las canciones, el lanzamiento destacado, los videos, los conciertos, las fotos y los enlaces oficiales.
- `public/chronicles*.json` contiene las crónicas de Loverboy en ambos idiomas.
- `public/map.json` contiene el mapa y las historias del Putumayo.
- `public/assets/` contiene el material gráfico y las tipografías con sus licencias.

La edición estática usa el perfil oficial de Instagram para las solicitudes de prensa y contratación. Las herramientas internas y los datos de suscriptores quedan fuera de este repositorio.

© RAXT Entertainment LLC. & La Nueva Gerencia LLC. Todos los derechos reservados.
