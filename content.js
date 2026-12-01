/**
 * ============================================================================
 * CONTENIDO EDITABLE DE "NUESTRO UNIVERSO"
 * ============================================================================
 * Aquí puedes personalizar fácilmente todos los textos, frases, fotos,
 * mensajes de las estrellas fugaces y la sorpresa final de cumpleaños.
 *
 * IMPORTANTE:
 * - No borres las comillas ("...") ni las comas (,) al final de cada línea.
 * - Respeta las rutas exactas dentro de `assets/fotos/` si cambias imágenes.
 * ============================================================================
 */

window.UNIVERSE_CONTENT = {
  // Textos principales de la pantalla inicial
  meta: {
    tituloPagina: "Mi universo brilla contigo ✨ | Feliz Cumpleaños",
    tituloPrincipal: "Mi universo brilla contigo",
    subtitulo: "Cada estrella guarda un poquito de lo que siento por\u00A0ti",
    pistaExploracion: "Desliza para girar · Pellizca para acercar · Atrapa una estrella\u00A0fugaz\u00A0✨"
  },

  // Las 13 fotos iniciales en el orden exacto de tus archivos en assets/fotos/
  // Puedes editar el título y la nota romántica de cada recuerdo.
  fotos: [
    {
      archivo: "assets/fotos/01- primera salida.jpeg",
      titulo: "Primera salida",
      nota: "El comienzo de una historia que ilumina todo mi universo."
    },
    {
      archivo: "assets/fotos/02- segunda salida.jpeg",
      titulo: "Segunda salida",
      nota: "Cuando supe que quería repetir mil momentos así contigo."
    },
    {
      archivo: "assets/fotos/03- donde se empezo a enamorar.jpeg",
      titulo: "Donde empezó a enamorarse",
      nota: "Ese instante mágico en que todo empezó a brillar diferente."
    },
    {
      archivo: "assets/fotos/04- tripsito.jpeg",
      titulo: "Nuestro tripsito",
      nota: "Cada camino contigo se convierte en mi aventura favorita."
    },
    {
      archivo: "assets/fotos/05- paz en la piedra.jpeg",
      titulo: "Paz en la piedra",
      nota: "Contigo hasta el silencio se siente como hogar y calma."
    },
    {
      archivo: "assets/fotos/06- pizzita con el amor de mi vida.jpeg",
      titulo: "Pizzita con el amor de mi vida",
      nota: "Los planes sencillos se vuelven inolvidables si estás tú."
    },
    {
      archivo: "assets/fotos/07- cuando fuimos  a la feria.jpeg",
      titulo: "Cuando fuimos a la feria",
      nota: "Risas, luces y la alegría más bonita al verte sonreír."
    },
    {
      archivo: "assets/fotos/08- cine contigo.jpeg",
      titulo: "Cine contigo",
      nota: "Mi mejor película siempre será mirar cómo te brillan los ojos."
    },
    {
      archivo: "assets/fotos/09- te amo.jpeg",
      titulo: "Te amo",
      nota: "Tres palabras que se quedan cortas para todo lo que siento por ti."
    },
    {
      archivo: "assets/fotos/10- salida con tu mama.jpeg",
      titulo: "Salida con tu mamá",
      nota: "Compartiendo momentos reales y bonitos junto a quienes amas."
    },
    {
      archivo: "assets/fotos/11- me usan de lienzo.jpeg",
      titulo: "Me usan de lienzo",
      nota: "Tus locuras y tu arte siempre pintan de colores mis días."
    },
    {
      archivo: "assets/fotos/12- feliz de conocer tu hogar.jpeg",
      titulo: "Feliz de conocer tu hogar",
      nota: "Porque mi lugar favorito en el mundo siempre eres tú."
    },
    {
      archivo: "assets/fotos/13- despues de modelaje.jpeg",
      titulo: "Después de modelaje",
      nota: "Tan única, tan radiante, tan tú. Estoy muy orgulloso de ti."
    }
  ],

  // Frases románticas cortas que flotan suavemente por todo el espacio 3D.
  // Se recomienda mantenerlas breves para que luzcan limpias en celular.
  frasesUniverso: [
    "Te amo",
    "Eres mi sol",
    "Amor de mi vida",
    "Eres preciosa",
    "Me encantas",
    "Eres mi todo",
    "Eres única",
    "Mi lugar favorito eres tú",
    "Estoy muy orgulloso de ti",
    "Eres mi persona favorita en el mundo",
    "Tu forma de ser es única en el universo",
    "Te veo como un arcoíris en un mundo blanco y negro",
    "Cada que tengas una aspiración, cúmplela",
    "Contigo todo brilla"
  ],

  // Mensajes secretos que aparecen al atrapar estrellas fugaces.
  // El sistema evita repetir el mismo mensaje seguido.
  mensajesEstrellasFugaces: [
    "Cada que tengas una aspiración, cúmplela",
    "Estoy muy orgulloso de ti",
    "Tu forma de ser es única en el universo",
    "Te veo como un arcoíris en un mundo blanco y negro",
    "Eres mi persona favorita en el mundo",
    "Eres lo mejor que me ha pasado",
    "Tu sonrisa ilumina mi mundo",
    "Gracias por existir",
    "Contigo todo es más bonito",
    "Amo la luz que traes a mi vida",
    "Cada momento contigo es mi favorito",
    "Mi corazón siempre te elige a ti",
    "Eres la magia de mis días",
    "Feliz cumpleaños al amor de mi vida"
  ],

  // Configuración de la foto #14 (subida desde su teléfono) y el mensaje final
  sorpresaFinal: {
    textoBoton: "✨ Añade nuestra última estrella",
    subtextoBoton: "Completa nuestro universo con tu foto de cumpleaños",
    textoBotonVerMensaje: "💌 Leer mi mensaje",
    textoBotonCambiarFoto: "Cambiar foto",
    tituloVistaPrevia: "¿Lista para sumarla a nuestro universo?",
    subtituloVistaPrevia: "Así brillará como nuestra estrella número 14.",
    textoConfirmarFoto: "✨ Confirmar e integrar",
    textoElegirOtra: "Elegir otra foto",
    errorFormato: "Por favor elige una imagen válida (JPG, PNG, WEBP o HEIC).",
    errorTamano: "La imagen es demasiado pesada. Intenta con una foto menor a 25 MB.",
    errorLectura: "No pudimos cargar esta foto. Intenta seleccionar otra imagen.",
    errorGuardado: "La foto se integró en esta visita, pero el navegador limitó el guardado permanente.",
    etiquetaEstrellaFinal: "Estrella 14 · Cumpleaños ✨",
    tituloFotoFinal: "Nuestra última estrella",
    notaFotoFinal: "El recuerdo que completó nuestro universo.",
    eyebrowMensaje: "Feliz cumpleaños, mi amor ✨",
    tituloMensaje: "Completaste nuestro universo",
    parrafosMensaje: [
      "Hoy celebro tu vida, tu luz y todo lo increíble que eres. Estoy muy orgulloso de ti y de cada paso que das.",
      "Cada que tengas una aspiración, cúmplela: siempre voy a estar aquí admirándote, apoyándote y celebrando tus sueños.",
      "Tu forma de ser es única en el universo. Te veo como un arcoíris en un mundo blanco y negro, y eres mi persona favorita en el mundo. ¡Feliz cumpleaños!"
    ],
    firma: "Con todo mi amor, siempre tuyo 💜",
    textoCerrar: "Seguir explorando nuestro universo"
  },

  // Ajustes generales de animación, estrellas fugaces y guardado en IndexedDB
  configuracion: {
    velocidadRotacionAutomatica: 0.00005,
    intervaloEstrellaFugazMinMs: 4200,
    intervaloEstrellaFugazMaxMs: 7800,
    guardarFotoEnDispositivo: true,
    nombreBaseDatos: "NuestroUniversoDB",
    almacenFotos: "estrellas",
    claveFotoFinal: "foto14",
    tamanoMaxArchivoMB: 25
  }
};
