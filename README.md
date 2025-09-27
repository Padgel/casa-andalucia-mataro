# Casa de Andalucía en Mataró

Sitio estático en HTML + CSS + JS puro para centralizar actividades, eventos y datos de contacto de la Casa de Andalucía en Mataró. El proyecto está preparado para desplegarse en Netlify y cuenta con comentarios `TODO` en todas las zonas que tendrás que personalizar.

## Estructura del proyecto

```
casa-andalucia-mataro/
├── index.html
├── styles.css
├── script.js
├── events.json
├── netlify.toml
├── _redirects
├── robots.txt
├── sitemap.xml
├── README.md
└── img/
    ├── favicon.png
    ├── og.jpg
    └── placeholder.jpg
```

## Cómo trabajar con `events.json`

> ℹ️ El archivo incluye comentarios `// TODO` para guiarte. El JavaScript elimina esos comentarios antes de parsear la información, así que no afectan al funcionamiento.

1. Cada objeto representa un evento con los siguientes campos obligatorios: `id`, `title`, `description`, `date`, `time`, `location`, `image`, `imageAlt`, `ctaLabel`, `ctaUrl`, `eventType`.
2. Mantén las fechas en formato ISO (`YYYY-MM-DD`) y las horas en formato 24h (`HH:MM`).
3. Sustituye `img/placeholder.jpg` por la ruta o URL de la imagen real. Añade siempre un `imageAlt` descriptivo para accesibilidad.
4. Usa `ctaUrl` para enlazar a formularios, redes o páginas de venta. Si aún no existe, deja `#` y añade un `TODO` recordatorio.
5. Añade o elimina eventos según tu programación. Los futuros se ordenan automáticamente por fecha ascendente; los pasados se muestran en la galería tipo masonry.

## Actualizar calendario y mapa

### Calendario de Google
1. Publica un calendario de Google con los eventos (Configuración → Configuración y uso compartido → Acceso público).
2. Copia el enlace de inserción (`<iframe>`). Añade `&ctz=Europe/Madrid` si no aparece por defecto.
3. Sustituye el `src` dentro de `index.html` en la sección **Calendario** (busca el comentario `TODO`).

### Google Maps
1. En Google Maps, busca la sede y pulsa *Compartir* → *Insertar un mapa*.
2. Copia la URL del iframe generado.
3. Reemplaza el valor de `src` en la sección **Cómo llegar** de `index.html`.

## Actualizar datos de contacto y enlaces

- Teléfono, WhatsApp y email están en la sección **Contacto** de `index.html` con comentarios `TODO` justo encima.
- El botón flotante de WhatsApp (parte final del documento) usa el mismo número. Actualízalo en ambos sitios.
- Sustituye los enlaces temporales de redes sociales en la lista `.social-links`.
- Añade los enlaces legales reales (aviso legal, privacidad) en el footer cuando estén disponibles.

## Sustituir imágenes y metadatos

- Reemplaza `img/favicon.png`, `img/og.jpg` y `img/placeholder.jpg` por tus recursos optimizados. Usa herramientas como [Squoosh](https://squoosh.app/) o [TinyPNG](https://tinypng.com/) para comprimir.
- Actualiza las meta etiquetas Open Graph/Twitter en `index.html` (titulo, descripción, `og:image`, `og:url`).
- Revisa el `JSON-LD` de tipo `Organization` dentro de `index.html` y sustituye logo, URL y redes.

## Servidor local

Puedes previsualizar la web con cualquiera de estas opciones:

- **Extensión Live Server (VS Code)**: Instálala y haz clic en *Go Live* dentro de `index.html`.
- **npx serve** (sin instalar nada global):
  ```bash
  npx serve .
  ```
  Abre el enlace que aparece en la terminal (por defecto `http://localhost:3000`).

## Flujo recomendado con Git

1. Inicializa el repositorio (si no existe):
   ```bash
   git init
   git add .
   git commit -m "Inicializa sitio Casa de Andalucía en Mataró"
   ```
2. Conecta con GitHub:
   ```bash
   git remote add origin https://github.com/TU-USUARIO/casa-andalucia-mataro.git
   git branch -M main
   git push -u origin main
   ```

## Despliegue en Netlify

1. Crea un sitio en Netlify y conéctalo a tu repositorio de GitHub.
2. Selecciona la rama `main` y deja `build command` vacío (es estático). El directorio de publicación es `./`.
3. Verifica que Netlify reconoce `_redirects` y `netlify.toml` automáticamente.
4. Revisa las cabeceras en `netlify.toml` (CSP, caché, seguridad). Si integras nuevos scripts o CDNs, añade los dominios correspondientes.

### Dominio personalizado y HTTPS

1. En Netlify, ve a **Domain management** → **Add custom domain** y sigue el asistente.
2. Configura los registros DNS (CNAME o A) desde tu proveedor de dominio.
3. Una vez propagados, activa HTTPS gratuito con Let’s Encrypt desde Netlify.

## Checklist antes de publicar

- [ ] Sustituir todos los `TODO` presentes en el código y archivos estáticos.
- [ ] Verificar imágenes optimizadas (peso, dimensiones, atributo `alt`).
- [ ] Revisar que `events.json` solo tenga eventos vigentes y que las fechas estén correctas.
- [ ] Comprobar el funcionamiento del calendario y mapa embebido.
- [ ] Actualizar metadatos SEO (título, descripción, Open Graph, JSON-LD).
- [ ] Completar enlaces legales y de redes sociales.
- [ ] Ejecutar pruebas de accesibilidad (por ejemplo, Lighthouse o WAVE).

## Lighthouse y rendimiento

1. Abre la web en Chrome → DevTools → *Lighthouse*.
2. Genera informes *Desktop* y *Mobile*.
3. Optimiza según los resultados (imágenes, contraste, carga diferida, etc.).

## Añadir nuevas secciones

- Inserta nuevas secciones dentro de `<main>` en `index.html`. Copia la estructura base (`section` con `.section`, encabezado y contenido) para mantener el estilo.
- Añade los estilos correspondientes en `styles.css` siguiendo el patrón Mobile-first.
- Si la nueva sección necesita datos dinámicos, amplía `script.js` y, de ser necesario, extiende `events.json` o crea nuevos archivos de datos.
- Añade comentarios `// TODO` o `<!-- TODO -->` para futuros recordatorios.

## Notas finales

- Respeta la accesibilidad: comprueba foco visible, navegación con teclado y descripciones alternativas.
- Si agregas librerías externas, revísalas en la CSP (`netlify.toml`).
- Para restablecer el entorno local, recuerda limpiar la caché del navegador porque `events.json` se sirve con `cache: "no-store"`.

¡Listo! Edita los `TODO`, añade tu contenido real y podrás publicar la web en cuestión de minutos.
