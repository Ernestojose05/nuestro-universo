# Mi universo brilla contigo ✨ — Galaxia Romántica Interactiva

Experiencia web romántica, inmersiva y optimizada para celular, desarrollada únicamente con **HTML5, CSS3 y JavaScript vanilla** (sin frameworks, sin backend y sin base de datos).

---

## ✨ Características principales de la experiencia

- **Introducción cinematográfica espacial:** al abrir la página comienza un viaje de ~6.8 segundos desde la oscuridad estelar (con capas de estrellas y nebulosa violeta-rosa) hasta descubrir progresivamente el corazón de partículas, la galaxia espiral, las fotografías y los controles.
- **3 órbitas y 3 niveles de profundidad visual:** las 13 fotografías iniciales se distribuyen en tres órbitas espaciales con jerarquía natural (primer plano luminoso, plano intermedio equilibrado y fondo sutilmente integrado al cosmos) conservando su orden exacto y siendo todas accesibles al explorar.
- **Corazón de partículas y galaxia espiral:** el corazón volumétrico flota como protagonista sobre una galaxia espiral de brazos definidos, núcleo blanco luminoso y polvo estelar violeta y rosa.
- **Frases románticas progresivas:** aparecen de forma suave conforme exploras el universo 360°, evitando colisiones entre sí, con las fotografías y con los bordes de la pantalla.
- **Controles fluidos:** arrastre táctil o con mouse (360° e inclinación vertical), zoom con pellizco o rueda del mouse, inercia suave y botones discretos en la esquina superior derecha para acercar (`+`), alejar (`−`) y restablecer la vista (`↺`).
- **Estrellas fugaces interactivas:** aparecen de manera aleatoria sin interferir con el toque sobre las fotografías y muestran mensajes personalizados sin repetir el mismo seguido.
- **Sorpresa final (Foto #14 con IndexedDB):** un único botón principal (*«Añade nuestra última estrella»*) permite elegir una foto del teléfono, revisar su vista previa, confirmarla, integrarla con una celebración luminosa sobre toda la galaxia y desbloquear el mensaje final de cumpleaños.

---

## 📁 Estructura del proyecto

```text
Te amo/
├── index.html          # Estructura principal de la experiencia y modales
├── styles.css          # Diseño visual espacial, animaciones y soporte móvil
├── content.js          # Archivo centralizado con TODOS los textos, frases y fotos
├── script.js           # Motor 3D de la galaxia, corazón, gestos y estrellas fugaces
├── README.md           # Esta guía de uso y personalización
└── assets/
    └── fotos/          # Tus 13 fotos iniciales en el orden exacto de sus nombres
```

---

## ✏️ 1. Cómo cambiar textos y frases del universo

Todo el contenido editable está centralizado en [`content.js`](content.js). Ábrelo con cualquier editor de texto (como Bloc de notas o VS Code):

- **Título y subtítulo principal:** edita `meta.tituloPagina`, `meta.tituloPrincipal` y `meta.subtitulo`.
- **Pista inicial de gestos:** edita `meta.pistaExploracion`.
- **Frases románticas flotantes:** modifica, agrega o quita textos dentro de la lista `frasesUniverso`.  
  *(Consejo: mantenlas cortas para que se vean limpias y elegantes en la pantalla vertical del celular).*

---

## 🖼️ 2. Cómo cambiar, agregar o reemplazar las 13 fotos

1. Coloca tus imágenes dentro de la carpeta `assets/fotos/`.
2. Abre [`content.js`](content.js) y ubica la lista `fotos`.
3. Cada foto tiene tres campos:
   ```js
   {
     archivo: "assets/fotos/01- primera salida.jpeg",
     titulo: "Primera salida",
     nota: "El comienzo de una historia que ilumina todo mi universo."
   }
   ```
4. **Orden de las fotos:** el universo coloca las fotos siguiendo el orden exacto de la lista `fotos` en `content.js`. Si quieres cambiar el orden, solo mueve los bloques `{ ... }` en esa lista o respeta la numeración de tus archivos (`01-`, `02-`, etc.).
5. **Importante:** el campo `archivo` debe coincidir exactamente con el nombre del archivo en `assets/fotos/` (incluyendo espacios, tildes y extensión `.jpeg`, `.jpg` o `.png`). Si alguna foto no se encuentra, la web mostrará una tarjeta temporal con su número y título para que puedas detectarlo rápido.

---

## 🌠 3. Cómo modificar los mensajes de estrellas fugaces

En [`content.js`](content.js), busca la lista `mensajesEstrellasFugaces`:

```js
mensajesEstrellasFugaces: [
  "Cada que tengas una aspiración, cúmplela",
  "Estoy muy orgulloso de ti",
  ...
]
```

Puedes añadir tantos mensajes como quieras entre comillas y separados por coma. Cuando ella toque una estrella fugaz, el sistema elige mensajes de forma aleatoria sin repetir el mismo dos veces seguidas.

---

## 💌 4. Cómo modificar el botón y el mensaje final (Foto #14)

En [`content.js`](content.js), edita el bloque `sorpresaFinal` y `configuracion`:

- `textoBoton` y `subtextoBoton`: texto del botón principal en la parte inferior.
- `tituloVistaPrevia`, `subtituloVistaPrevia`, `textoConfirmarFoto` y `textoElegirOtra`: textos del paso de vista previa y confirmación antes de integrar la foto #14.
- `errorFormato`, `errorTamano`, `errorLectura` y `errorGuardado`: mensajes amigables si el archivo elegido no es una imagen válida o supera el límite permitido (`tamanoMaxArchivoMB`).
- `tituloFotoFinal` y `notaFotoFinal`: título y dedicatoria que aparecen al abrir su foto #14.
- `eyebrowMensaje`, `tituloMensaje`, `parrafosMensaje` y `firma`: todo el mensaje de felicitación y amor que se desbloquea cuando ella confirma e integra su foto desde el teléfono.

> **Nota sobre el guardado en el celular (IndexedDB):** la foto #14 se procesa 100% en el navegador de su teléfono (sin enviarse a ningún servidor externo) y se guarda automáticamente en **IndexedDB** (`NuestroUniversoDB` en `configuracion`) para permanecer intacta incluso al cerrar y volver a abrir la página en el mismo navegador.

---

## ▶️ 5. Cómo ejecutar la página localmente

Al ser una web estática sin módulos externos ni backend, tienes dos opciones:

1. **Opción rápida:** haz doble clic en `index.html` para abrirla directamente en Chrome, Edge o Safari.
2. **Opción recomendada (servidor local):** abre una terminal en la carpeta del proyecto y ejecuta cualquiera de estos comandos según lo que tengas instalado:
   - Con Python: `python -m http.server 8080`
   - Con VS Code: instala la extensión **Live Server** y haz clic en **Go Live**.
   - Con Node.js: `npx serve .`

Luego abre `http://localhost:8080` (o el puerto indicado) en tu navegador o desde tu celular conectado a la misma red Wi-Fi usando la IP local de tu computadora.

---

## 🌐 6. Cómo publicarla gratis para enviársela a su celular

Para que ella pueda abrirla con un enlace directo desde WhatsApp en su iPhone o Android, puedes publicarla gratis en minutos:

### Opción A: Netlify Drop (la más fácil, sin usar consola)
1. Entra a [app.netlify.com/drop](https://app.netlify.com/drop).
2. Arrastra la carpeta completa del proyecto (`Te amo`) dentro de la página.
3. Netlify te dará un enlace `https://...netlify.app` listo para enviárselo por mensaje.

### Opción B: GitHub Pages
1. Crea un repositorio en GitHub y sube todos los archivos (`index.html`, `styles.css`, `content.js`, `script.js`, `README.md` y la carpeta `assets/`).
2. Ve a **Settings → Pages**.
3. En **Source**, selecciona la rama `main` y la carpeta `/ (root)`, y guarda.
4. En unos segundos tendrás tu enlace público `https://tu-usuario.github.io/nombre-del-repo/`.

### Opción C: Vercel
1. Sube el proyecto a GitHub o usa [vercel.com/new](https://vercel.com/new).
2. Importa el repositorio sin configurar comando de build (es HTML estático puro).
3. Despliega y comparte el enlace generado.
