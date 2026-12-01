/**
 * ============================================================================
 * MOTOR DEL UNIVERSO INTERACTIVO 3D - "NUESTRO UNIVERSO"
 * ============================================================================
 * Renderiza en un mismo espacio 3D:
 *  - Nebulosas suaves y campo estelar profundo
 *  - Galaxia espiral definida debajo del corazón con núcleo blanco brillante
 *  - Corazón volumétrico de partículas brillantes como protagonista
 *  - Las 13 fotos iniciales en 3 órbitas espaciales con profundidades distintas
 *  - Frases románticas progresivas sin superposiciones
 *  - Estrellas fugaces interactivas que no interfieren con las fotos
 *  - Sorpresa final: vista previa, confirmación, IndexedDB y celebración
 * ============================================================================
 */

(function () {
  "use strict";

  const CONTENT = window.UNIVERSE_CONTENT;
  if (!CONTENT) {
    console.error("No se encontró window.UNIVERSE_CONTENT en content.js");
    return;
  }

  // --------------------------------------------------------------------------
  // 1. UTILIDADES GENERALES
  // --------------------------------------------------------------------------

  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (min, max) => min + Math.random() * (max - min);
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const easeInOutCubic = (x) =>
    x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

  /** Codifica cada segmento de ruta para soportar espacios o tildes con seguridad */
  function encodeAssetPath(path) {
    if (!path || path.startsWith("data:") || path.startsWith("blob:")) {
      return path;
    }
    return path
      .split("/")
      .map((segment) => encodeURIComponent(segment))
      .join("/");
  }

  /** Distancia mínima de un punto (px, py) a un segmento (ax, ay)-(bx, by) */
  function pointToSegmentDist(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    if (lenSq <= 0.0001) {
      return Math.hypot(px - ax, py - ay);
    }
    const t = clamp(((px - ax) * abx + (py - ay) * aby) / lenSq, 0, 1);
    const cx = ax + abx * t;
    const cy = ay + aby * t;
    return Math.hypot(px - cx, py - cy);
  }

  /** Verifica colisión entre dos rectángulos 2D con margen */
  function rectsOverlap(a, b, pad) {
    return !(
      a.right + pad < b.left ||
      a.left - pad > b.right ||
      a.bottom + pad < b.top ||
      a.top - pad > b.bottom
    );
  }

  /** Calcula dimensiones proporcionales de tarjeta sin recortar en exceso */
  function getCardDimensions(aspectRatio, isMobile, isFinalStar) {
    const base = isFinalStar
      ? isMobile
        ? 82
        : 122
      : isMobile
        ? 62
        : 102;

    let width = base;
    let height = base;

    if (aspectRatio > 1.15) {
      width = Math.round(base * 1.18);
      height = Math.round(width / clamp(aspectRatio, 1.15, 1.55));
    } else if (aspectRatio < 0.88) {
      height = Math.round(base * 1.24);
      width = Math.round(height * clamp(aspectRatio, 0.62, 0.88));
    } else {
      width = Math.round(base * 1.04);
      height = Math.round(base * 1.04);
    }

    return { width, height };
  }

  // --------------------------------------------------------------------------
  // 2. REFERENCIAS AL DOM Y TEXTOS INICIALES
  // --------------------------------------------------------------------------

  const stage = document.getElementById("universe-stage");
  const canvas = document.getElementById("galaxy-canvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  const universeLayer = document.getElementById("universe-layer");

  const cosmicHeaderEl = document.querySelector(".cosmic-header");
  const universeControlsEl = document.querySelector(".universe-controls");
  const bottomHudEl = document.querySelector(".bottom-hud");

  const mainTitleEl = document.getElementById("main-title");
  const mainSubtitleEl = document.getElementById("main-subtitle");
  const gestureHintEl = document.getElementById("gesture-hint");

  const zoomInBtn = document.getElementById("zoom-in-btn");
  const zoomOutBtn = document.getElementById("zoom-out-btn");
  const resetViewBtn = document.getElementById("reset-view-btn");

  const starToastEl = document.getElementById("star-message-toast");
  const starToastTextEl = document.getElementById("star-toast-text");
  const feedbackToastEl = document.getElementById("feedback-toast");

  const finalPhotoInput = document.getElementById("final-photo-input");
  const addStarBtn = document.getElementById("add-star-btn");
  const addStarBtnTitle = document.getElementById("add-star-btn-title");
  const addStarBtnSub = document.getElementById("add-star-btn-sub");
  const completedActionsEl = document.getElementById("completed-actions");
  const openFinalMessageBtn = document.getElementById("open-final-message-btn");
  const changeFinalPhotoBtn = document.getElementById("change-final-photo-btn");
  const changeFinalPhotoLabel = document.getElementById("change-final-photo-label");

  // Modal de foto (Lightbox)
  const photoModal = document.getElementById("photo-modal");
  const photoModalClose = document.getElementById("photo-modal-close");
  const photoModalImg = document.getElementById("photo-modal-img");
  const photoModalPlaceholder = document.getElementById("photo-modal-placeholder");
  const photoModalBadge = document.getElementById("photo-modal-badge");
  const photoModalTitle = document.getElementById("photo-modal-title");
  const photoModalNote = document.getElementById("photo-modal-note");
  const photoPrevBtn = document.getElementById("photo-prev-btn");
  const photoNextBtn = document.getElementById("photo-next-btn");

  // Modal de vista previa y confirmación (Foto #14)
  const finalPreviewModal = document.getElementById("final-preview-modal");
  const previewModalClose = document.getElementById("preview-modal-close");
  const previewModalTitle = document.getElementById("preview-modal-title");
  const previewModalSubtitle = document.getElementById("preview-modal-subtitle");
  const pendingPhotoImg = document.getElementById("pending-photo-img");
  const confirmFinalPhotoBtn = document.getElementById("confirm-final-photo-btn");
  const retryFinalPhotoBtn = document.getElementById("retry-final-photo-btn");

  // Modal de mensaje final
  const finalMessageModal = document.getElementById("final-message-modal");
  const finalModalClose = document.getElementById("final-modal-close");
  const finalPreviewImg = document.getElementById("final-preview-img");
  const finalMessageEyebrow = document.getElementById("final-message-eyebrow");
  const finalMessageTitle = document.getElementById("final-message-title");
  const finalMessageParagraphs = document.getElementById("final-message-paragraphs");
  const finalMessageSignature = document.getElementById("final-message-signature");
  const finalContinueBtn = document.getElementById("final-continue-btn");

  // Rellenar textos editables desde content.js
  document.title = CONTENT.meta.tituloPagina;
  mainTitleEl.textContent = CONTENT.meta.tituloPrincipal;
  mainSubtitleEl.textContent = CONTENT.meta.subtitulo;
  gestureHintEl.textContent = CONTENT.meta.pistaExploracion;

  addStarBtnTitle.textContent = CONTENT.sorpresaFinal.textoBoton;
  addStarBtnSub.textContent = CONTENT.sorpresaFinal.subtextoBoton;
  openFinalMessageBtn.textContent = CONTENT.sorpresaFinal.textoBotonVerMensaje;
  changeFinalPhotoLabel.textContent = CONTENT.sorpresaFinal.textoBotonCambiarFoto;

  previewModalTitle.textContent = CONTENT.sorpresaFinal.tituloVistaPrevia;
  previewModalSubtitle.textContent = CONTENT.sorpresaFinal.subtituloVistaPrevia;
  confirmFinalPhotoBtn.textContent = CONTENT.sorpresaFinal.textoConfirmarFoto;
  retryFinalPhotoBtn.textContent = CONTENT.sorpresaFinal.textoElegirOtra;

  finalMessageEyebrow.textContent = CONTENT.sorpresaFinal.eyebrowMensaje;
  finalMessageTitle.textContent = CONTENT.sorpresaFinal.tituloMensaje;
  finalMessageSignature.textContent = CONTENT.sorpresaFinal.firma;
  finalContinueBtn.textContent = CONTENT.sorpresaFinal.textoCerrar;

  finalMessageParagraphs.innerHTML = "";
  (CONTENT.sorpresaFinal.parrafosMensaje || []).forEach((texto) => {
    const p = document.createElement("p");
    p.textContent = texto;
    finalMessageParagraphs.appendChild(p);
  });

  // --------------------------------------------------------------------------
  // 3. ESTADO DEL MOTOR, CÁMARA Y ACCESIBILIDAD
  // --------------------------------------------------------------------------

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let prefersReducedMotion = reducedMotionQuery.matches;
  if (reducedMotionQuery.addEventListener) {
    reducedMotionQuery.addEventListener("change", (ev) => {
      prefersReducedMotion = ev.matches;
    });
  }

  let viewportW = window.innerWidth;
  let viewportH = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let isMobile = viewportW < 768 || window.matchMedia("(pointer: coarse)").matches;
  let isPortrait = viewportH > viewportW;

  const HOME_YAW = 0.04;
  const HOME_PITCH = 0.3;
  const HOME_ZOOM = 1.0;
  const MIN_ZOOM = 0.58;
  const MAX_ZOOM = 2.25;

  const camera = {
    yaw: HOME_YAW,
    targetYaw: HOME_YAW,
    pitch: HOME_PITCH,
    targetPitch: HOME_PITCH,
    zoom: HOME_ZOOM,
    targetZoom: HOME_ZOOM,
    velYaw: 0,
    velPitch: 0,
    autoOrbitDelayUntil: 0,
    focusAnim: null
  };

  let heartPulseBoost = 0;
  let celebrationGlow = 0;
  let finalPhotoObjectUrl = null;
  let pendingPreviewBlob = null;
  let pendingPreviewObjectUrl = null;
  let activeLightboxIndex = -1;
  let toastTimeoutId = null;
  let feedbackTimeoutId = null;
  let hintDismissed = false;
  let hintDismissTimerId = null;

  // Controlador desacoplado de la introducción cinematográfica (6.8 s exactos por etapas)
  const intro = {
    active: true,
    startTime: performance.now(),
    duration: 6.8,
    reduced: prefersReducedMotion,
    hudRevealed: false,
    shotStar1: false,
    shotStar2: false
  };

  function revealHudAfterIntro() {
    if (intro.hudRevealed) return;
    intro.hudRevealed = true;
    if (cosmicHeaderEl) cosmicHeaderEl.classList.remove("intro-hud-hidden");
    if (universeControlsEl) universeControlsEl.classList.remove("intro-hud-hidden");
    if (bottomHudEl) bottomHudEl.classList.remove("intro-hud-hidden");
  }

  function finishIntro() {
    if (!intro.active) return;
    intro.active = false;
    revealHudAfterIntro();
    camera.autoOrbitDelayUntil = performance.now() + 900;
    if (!hintDismissTimerId) {
      hintDismissTimerId = setTimeout(dismissGestureHint, 8500);
    }
  }

  function isAnyModalOpen() {
    return (
      photoModal.classList.contains("is-open") ||
      finalPreviewModal.classList.contains("is-open") ||
      finalMessageModal.classList.contains("is-open")
    );
  }

  function showFeedbackMessage(msg) {
    if (!msg) return;
    feedbackToastEl.textContent = msg;
    feedbackToastEl.setAttribute("aria-hidden", "false");
    feedbackToastEl.classList.add("is-visible");
    if (feedbackTimeoutId) clearTimeout(feedbackTimeoutId);
    feedbackTimeoutId = setTimeout(() => {
      feedbackToastEl.classList.remove("is-visible");
      feedbackToastEl.setAttribute("aria-hidden", "true");
    }, 4500);
  }

  // Bolsa barajada de mensajes de estrellas fugaces para evitar repeticiones seguidas
  let shootMessageBag = [];
  let lastShootMessage = "";

  function getNextShootingStarMessage() {
    const list = CONTENT.mensajesEstrellasFugaces || ["Te amo"];
    if (list.length === 0) return "Te amo";
    if (list.length === 1) return list[0];

    if (shootMessageBag.length === 0) {
      shootMessageBag = list.slice();
      for (let i = shootMessageBag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = shootMessageBag[i];
        shootMessageBag[i] = shootMessageBag[j];
        shootMessageBag[j] = tmp;
      }
      if (shootMessageBag[shootMessageBag.length - 1] === lastShootMessage) {
        const tmp = shootMessageBag[shootMessageBag.length - 1];
        shootMessageBag[shootMessageBag.length - 1] = shootMessageBag[0];
        shootMessageBag[0] = tmp;
      }
    }

    const msg = shootMessageBag.pop();
    lastShootMessage = msg;
    return msg;
  }

  function dismissGestureHint() {
    if (hintDismissed) return;
    hintDismissed = true;
    gestureHintEl.classList.add("is-hidden");
  }

  // --------------------------------------------------------------------------
  // 4. SPRITES PRE-RENDERIZADOS Y NEBULOSA DE FONDO (RENDIMIENTO 60FPS)
  // --------------------------------------------------------------------------

  function createGlowSprite(innerColor, midColor, outerColor, size) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const gctx = c.getContext("2d");
    const half = size / 2;
    const grad = gctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.28, midColor);
    grad.addColorStop(0.65, outerColor);
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, size, size);
    return c;
  }

  const sprites = {
    white: createGlowSprite(
      "rgba(255, 255, 255, 1)",
      "rgba(255, 246, 254, 0.72)",
      "rgba(215, 195, 255, 0.16)",
      64
    ),
    rose: createGlowSprite(
      "rgba(255, 245, 252, 1)",
      "rgba(255, 94, 168, 0.76)",
      "rgba(255, 64, 145, 0.15)",
      64
    ),
    lilac: createGlowSprite(
      "rgba(255, 248, 255, 0.98)",
      "rgba(199, 157, 255, 0.7)",
      "rgba(145, 98, 240, 0.13)",
      64
    ),
    violet: createGlowSprite(
      "rgba(245, 228, 255, 0.96)",
      "rgba(130, 70, 224, 0.72)",
      "rgba(80, 35, 168, 0.14)",
      64
    ),
    gold: createGlowSprite(
      "rgba(255, 252, 240, 1)",
      "rgba(255, 224, 163, 0.8)",
      "rgba(255, 155, 198, 0.16)",
      64
    )
  };

  const nebulaCanvas = document.createElement("canvas");
  function buildNebulaBackdrop() {
    const w = 960;
    const h = 960;
    nebulaCanvas.width = w;
    nebulaCanvas.height = h;
    const nctx = nebulaCanvas.getContext("2d");

    nctx.fillStyle = "#020108";
    nctx.fillRect(0, 0, w, h);

    const blobs = [
      { x: 0.5, y: 0.5, r: 0.45, c1: "rgba(38, 16, 92, 0.58)", c2: "rgba(10, 6, 28, 0)" },
      { x: 0.35, y: 0.4, r: 0.34, c1: "rgba(110, 52, 184, 0.38)", c2: "rgba(110, 52, 184, 0)" },
      { x: 0.65, y: 0.58, r: 0.32, c1: "rgba(255, 94, 168, 0.25)", c2: "rgba(255, 94, 168, 0)" },
      { x: 0.51, y: 0.51, r: 0.24, c1: "rgba(199, 157, 255, 0.24)", c2: "rgba(199, 157, 255, 0)" },
      { x: 0.25, y: 0.7, r: 0.24, c1: "rgba(44, 24, 110, 0.28)", c2: "rgba(10, 6, 28, 0)" }
    ];

    blobs.forEach((b) => {
      const gx = b.x * w;
      const gy = b.y * h;
      const gr = b.r * w;
      const grad = nctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
      grad.addColorStop(0, b.c1);
      grad.addColorStop(1, b.c2);
      nctx.fillStyle = grad;
      nctx.fillRect(0, 0, w, h);
    });
  }
  buildNebulaBackdrop();

  // --------------------------------------------------------------------------
  // 5. GENERACIÓN DEL UNIVERSO 3D (CAPAS ESTELARES, GALAXIA Y CORAZÓN)
  // --------------------------------------------------------------------------

  const distantStars = [];
  const midStars = [];
  const nearDust = [];
  const travelStars = [];
  const galaxyParticles = [];
  const heartParticles = [];
  const GALAXY_Y_OFFSET = 78;
  const GALAXY_TILT_X = 0.42;
  const COS_GALAXY_TILT = Math.cos(GALAXY_TILT_X);
  const SIN_GALAXY_TILT = Math.sin(GALAXY_TILT_X);

  function buildCosmicParticles() {
    distantStars.length = 0;
    midStars.length = 0;
    nearDust.length = 0;
    travelStars.length = 0;
    galaxyParticles.length = 0;
    heartParticles.length = 0;

    const distantCount = isMobile ? 220 : 320;
    const midCount = isMobile ? 105 : 160;
    const dustCount = isMobile ? 36 : 56;
    const travelCount = isMobile ? 95 : 135;
    const spiralCount = isMobile ? 1320 : 1920;
    const heartCount = isMobile ? 560 : 800;

    // 5a. Tres capas de estrellas y polvo cósmico para profundidad espacial real
    for (let i = 0; i < distantCount; i++) {
      const theta = rand(0, Math.PI * 2);
      const phi = Math.acos(rand(-1, 1));
      const r = rand(1650, 2650);
      distantStars.push({
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.cos(phi),
        z: r * Math.sin(phi) * Math.sin(theta),
        size: rand(0.9, 1.9),
        alpha: rand(0.28, 0.72),
        twinklePhase: rand(0, Math.PI * 2),
        twinkleSpeed: rand(0.6, 1.8),
        sprite: i % 4 === 0 ? sprites.lilac : sprites.white
      });
    }

    const midPalette = [sprites.white, sprites.lilac, sprites.rose, sprites.gold];
    for (let i = 0; i < midCount; i++) {
      const theta = rand(0, Math.PI * 2);
      const phi = Math.acos(rand(-1, 1));
      const r = rand(950, 1650);
      midStars.push({
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.cos(phi),
        z: r * Math.sin(phi) * Math.sin(theta),
        size: rand(1.7, 3.1),
        alpha: rand(0.48, 0.96),
        twinklePhase: rand(0, Math.PI * 2),
        twinkleSpeed: rand(1.2, 3.1),
        hasFlare: i % 3 === 0,
        sprite: midPalette[i % midPalette.length]
      });
    }

    for (let i = 0; i < dustCount; i++) {
      const theta = rand(0, Math.PI * 2);
      const r = rand(340, 820);
      nearDust.push({
        x: Math.cos(theta) * r,
        y: rand(-260, 260),
        z: Math.sin(theta) * r,
        vx: rand(-5, 5),
        vy: rand(-3.5, 3.5),
        vz: rand(-4, 4),
        size: rand(2.8, 5.2),
        alpha: rand(0.16, 0.36),
        phase: rand(0, Math.PI * 2),
        sprite: i % 2 === 0 ? sprites.lilac : sprites.rose
      });
    }

    // Estrellas del corredor de viaje espacial (Escena 1 -> 2: acercamiento con profundidad)
    for (let i = 0; i < travelCount; i++) {
      const ang = rand(0, Math.PI * 2);
      const rad = rand(75, 680);
      travelStars.push({
        x: Math.cos(ang) * rad,
        y: Math.sin(ang) * rad,
        z: rand(-450, 2400),
        size: rand(1.1, 2.5),
        alpha: rand(0.42, 0.92),
        sprite: i % 5 === 0 ? sprites.lilac : sprites.white
      });
    }

    // 5b. Galaxia espiral claramente reconocible con brazos curvos debajo del corazón
    // 2 brazos principales marcados + 2 brazos secundarios + núcleo blanco muy luminoso
    const armCount = 4;
    for (let i = 0; i < spiralCount; i++) {
      const roleRoll = Math.random();
      let r;
      let angle;
      let localY;
      let sprite;
      let size;
      let alpha;

      if (roleRoll < 0.18) {
        // Núcleo blanco muy luminoso y concentrado
        const u = Math.pow(Math.random(), 2.2);
        r = u * 82;
        angle = rand(0, Math.PI * 2);
        localY = rand(-12, 12) * (1 - u * 0.7);
        sprite = Math.random() < 0.85 ? sprites.white : sprites.gold;
        size = rand(2.4, 4.8);
        alpha = rand(0.72, 0.99);
      } else if (roleRoll < 0.82) {
        // Brazos espirales logarítmicos curvos y bien definidos
        const isPrimary = Math.random() < 0.72;
        const arm = isPrimary ? (i % 2) * 2 : (i % 2) * 2 + 1;
        const t = Math.pow(Math.random(), 0.82);
        r = 26 + t * 440;
        const swirl = t * 5.1;
        const armBase = (arm / armCount) * Math.PI * 2;
        const spread = isPrimary ? 0.08 + t * 0.15 : 0.14 + t * 0.24;
        const scatter = (Math.random() + Math.random() - 1) * spread;
        angle = armBase + swirl + scatter;
        localY = (Math.random() - 0.5) * (14 * (1 - t * 0.65) + 4);

        if (r < 95) {
          sprite = Math.random() < 0.7 ? sprites.white : sprites.rose;
        } else if (r < 270) {
          sprite = Math.random() < 0.56 ? sprites.rose : sprites.violet;
        } else {
          sprite = Math.random() < 0.54 ? sprites.violet : sprites.lilac;
        }
        size = isPrimary ? rand(1.9, 4.1) : rand(1.4, 3.0);
        alpha = isPrimary ? rand(0.52, 0.92) : rand(0.32, 0.68);
      } else {
        // Polvo estelar violeta, rosa y blanco abrazando los brazos espirales
        const arm = i % armCount;
        const t = Math.pow(Math.random(), 0.72);
        r = 45 + t * 455;
        const swirl = t * 5.1;
        const armBase = (arm / armCount) * Math.PI * 2;
        const scatter = (Math.random() + Math.random() - 1) * (0.28 + t * 0.34);
        angle = armBase + swirl + scatter;
        localY = (Math.random() - 0.5) * 26;
        const rollColor = Math.random();
        sprite = rollColor < 0.42 ? sprites.violet : rollColor < 0.84 ? sprites.rose : sprites.white;
        size = rand(3.0, 5.8);
        alpha = rand(0.16, 0.38);
      }

      galaxyParticles.push({
        r,
        angle,
        localY,
        angularSpeed: r < 85 ? 0.038 : 0.018 / (0.5 + r / 380),
        size,
        alpha,
        twinklePhase: rand(0, Math.PI * 2),
        sprite
      });
    }

    // 5c. Corazón volumétrico 3D de partículas brillantes (protagonista encima de la galaxia)
    const heartScale = isMobile ? 5.1 : 6.4;
    for (let i = 0; i < heartCount; i++) {
      const t = rand(0, Math.PI * 2);
      const isRim = i < heartCount * 0.58;
      const shell = isRim ? rand(0.9, 1.03) : Math.pow(Math.random(), 0.55) * 0.92;

      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t)
      );

      const depthEnvelope = Math.sqrt(Math.max(0.05, 1 - shell * shell * 0.78));
      const hz = (Math.random() - 0.5) * 2 * (isRim ? 14 : 38 * depthEnvelope);

      const sprite = isRim
        ? Math.random() < 0.72
          ? sprites.rose
          : sprites.white
        : Math.random() < 0.55
          ? sprites.rose
          : sprites.lilac;

      heartParticles.push({
        bx: hx * shell * heartScale,
        by: hy * shell * heartScale - 42,
        bz: hz * (heartScale * 0.16),
        size: isRim ? rand(2.6, 4.7) : rand(2.0, 3.8),
        alpha: isRim ? rand(0.76, 0.99) : rand(0.42, 0.8),
        twinklePhase: rand(0, Math.PI * 2),
        twinkleSpeed: rand(1.2, 2.8),
        revealThreshold: clamp(shell * 0.72 + Math.random() * 0.28, 0, 1),
        sprite
      });
    }
  }

  buildCosmicParticles();

  // --------------------------------------------------------------------------
  // 6. NODOS DOM 3D: 3 ÓRBITAS PARA 13 FOTOS + FRASES + ESTRELLA #14
  // --------------------------------------------------------------------------

  // Constelación equilibrada en 3 profundidades con elevaciones escalonadas para evitar cruces excesivos
  const PHOTO_ORBIT_SPECS = [
    // Primer plano (4 fotos: #01 - #04)
    { radius: 340, angle: 3.72, y: 74, speed: 0.0008 },
    { radius: 345, angle: 5.66, y: 112, speed: 0.0008 },
    { radius: 388, angle: 3.48, y: -128, speed: 0.0008 },
    { radius: 392, angle: 5.94, y: -88, speed: 0.0008 },
    // Plano intermedio (4 fotos: #05 - #08)
    { radius: 492, angle: 3.16, y: -32, speed: 0.0008 },
    { radius: 488, angle: 6.24, y: 18, speed: 0.0008 },
    { radius: 468, angle: 2.84, y: 158, speed: 0.0008 },
    { radius: 462, angle: 0.32, y: 132, speed: 0.0008 },
    // Fondo (5 fotos: #09 - #13)
    { radius: 525, angle: 2.48, y: -96, speed: 0.0008 },
    { radius: 518, angle: 0.68, y: -56, speed: 0.0008 },
    { radius: 478, angle: 2.02, y: -4, speed: 0.0008 },
    { radius: 482, angle: 1.14, y: -44, speed: 0.0008 },
    { radius: 505, angle: 0.84, y: 172, speed: 0.0008 }
  ];

  const ORBIT_RING_DEFS = [
    { radius: 340, y: 0, color: "rgba(255, 165, 215, 0.09)" },
    { radius: 465, y: 0, color: "rgba(199, 157, 255, 0.08)" },
    { radius: 520, y: 0, color: "rgba(145, 108, 240, 0.06)" }
  ];

  const photoNodes = [];
  const phraseNodes = [];
  let finalStarNode = null;

  function createPhotoCardElement(photoData, index, isFinalStar) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "photo-orbit-card" + (isFinalStar ? " is-final-star" : "");
    btn.dataset.photoIndex = String(index);
    btn.setAttribute("aria-label", `Abrir recuerdo: ${photoData.titulo}`);

    const dims = getCardDimensions(1, isMobile, isFinalStar);
    btn.style.width = `${dims.width}px`;
    btn.style.height = `${dims.height}px`;

    const frame = document.createElement("div");
    frame.className = "photo-orbit-frame";

    const img = document.createElement("img");
    img.alt = photoData.titulo;
    img.decoding = "async";
    img.loading = "eager";

    const placeholder = document.createElement("div");
    placeholder.className = "photo-orbit-placeholder";
    placeholder.innerHTML = `
      <span class="photo-orbit-placeholder-num">#${String(index + 1).padStart(2, "0")}</span>
      <span class="photo-orbit-placeholder-title"></span>
    `;
    placeholder.querySelector(".photo-orbit-placeholder-title").textContent = photoData.titulo;

    const caption = document.createElement("span");
    caption.className = "photo-orbit-caption";
    caption.textContent = photoData.titulo;

    frame.appendChild(img);
    frame.appendChild(placeholder);
    frame.appendChild(caption);
    btn.appendChild(frame);

    if (isFinalStar) {
      const crown = document.createElement("span");
      crown.className = "final-star-crown";
      crown.textContent = "✦ Estrella 14";
      btn.appendChild(crown);
    }

    const node = {
      index,
      isFinalStar,
      data: photoData,
      el: btn,
      img,
      aspectRatio: 1,
      cardW: dims.width,
      cardH: dims.height,
      hasError: false,
      x: 0,
      y: 0,
      z: 0,
      baseAngle: 0,
      radius: 380,
      baseY: 0,
      orbitSpeed: 0,
      introStagger: 0,
      bobPhase: rand(0, Math.PI * 2),
      nudgeX: 0,
      nudgeY: 0,
      screenX: 0,
      screenY: 0,
      screenRect: null
    };

    img.addEventListener("load", () => {
      node.hasError = false;
      btn.classList.remove("is-placeholder");
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        node.aspectRatio = img.naturalWidth / img.naturalHeight;
        applyNodeDimensions(node);
      }
    });

    img.addEventListener("error", () => {
      node.hasError = true;
      btn.classList.add("is-placeholder");
    });

    img.src = encodeAssetPath(photoData.archivo);

    return node;
  }

  function applyNodeDimensions(node) {
    const dims = getCardDimensions(node.aspectRatio || 1, isMobile, node.isFinalStar);
    node.cardW = dims.width;
    node.cardH = dims.height;
    node.el.style.width = `${dims.width}px`;
    node.el.style.height = `${dims.height}px`;
  }

  function buildOrbitingDomContent() {
    universeLayer.innerHTML = "";
    photoNodes.length = 0;
    phraseNodes.length = 0;

    // 6a. Las 13 fotos iniciales en el orden exacto de content.js distribuidas en 3 órbitas
    const fotos = CONTENT.fotos || [];
    const total = fotos.length;

    fotos.forEach((foto, i) => {
      const node = createPhotoCardElement(foto, i, false);
      const spec = PHOTO_ORBIT_SPECS[i] || {
        orbit: i % 3,
        radius: 282 + (i % 3) * 124,
        angle: (i / Math.max(1, total)) * Math.PI * 2,
        y: Math.sin(i * 1.48) * 130,
        speed: 0.007
      };

      node.baseAngle = spec.angle;
      node.radius = spec.radius;
      node.baseY = spec.y;
      node.orbitSpeed = spec.speed;
      node.introStagger = (i / Math.max(1, total)) * 0.45;
      node.x = Math.cos(spec.angle) * spec.radius;
      node.z = Math.sin(spec.angle) * spec.radius;
      node.y = spec.y;

      universeLayer.appendChild(node.el);
      photoNodes.push(node);
    });

    // 6b. Frases románticas distribuidas en bandas superiores e inferiores despejadas
    const frases = CONTENT.frasesUniverso || [];
    const verticalBands = [-255, 245, -215, 215, -270, 265];
    const radialBands = [260, 340, 410, 300];
    frases.forEach((texto, i) => {
      const el = document.createElement("div");
      el.className = "floating-phrase";
      el.textContent = texto;
      el.style.opacity = "0";
      universeLayer.appendChild(el);

      const angle = (i / Math.max(1, frases.length)) * Math.PI * 2 + 0.18;
      const radius = radialBands[i % radialBands.length];
      const y = verticalBands[i % verticalBands.length];

      phraseNodes.push({
        el,
        baseAngle: angle,
        radius,
        baseY: y,
        bobPhase: rand(0, Math.PI * 2),
        x: Math.cos(angle) * radius,
        z: Math.sin(angle) * radius,
        y,
        halfW: 84,
        halfH: 20,
        currentOpacity: 0
      });
    });

    // Medir dimensiones reales de cada frase para evitar colisiones con precisión
    requestAnimationFrame(measurePhraseBoxes);

    if (finalPhotoObjectUrl) {
      mountFinalPhotoNode(finalPhotoObjectUrl);
    }
  }

  function measurePhraseBoxes() {
    for (let i = 0; i < phraseNodes.length; i++) {
      const fn = phraseNodes[i];
      const w = fn.el.offsetWidth || 160;
      const h = fn.el.offsetHeight || 36;
      fn.halfW = w * 0.5;
      fn.halfH = h * 0.5;
    }
  }

  function mountFinalPhotoNode(objectUrl) {
    finalPhotoObjectUrl = objectUrl;

    if (finalStarNode && finalStarNode.el && finalStarNode.el.parentNode) {
      finalStarNode.el.parentNode.removeChild(finalStarNode.el);
    }

    const finalData = {
      archivo: objectUrl,
      titulo: CONTENT.sorpresaFinal.tituloFotoFinal,
      nota: CONTENT.sorpresaFinal.notaFotoFinal
    };

    const node = createPhotoCardElement(finalData, photoNodes.length, true);
    // Posicionada coronando el corazón en el eje frontal-superior del universo
    node.baseAngle = -Math.PI / 2;
    node.radius = 74;
    node.baseY = -196;
    node.x = 0;
    node.y = -196;
    node.z = 74;

    universeLayer.appendChild(node.el);
    finalStarNode = node;

    addStarBtn.hidden = true;
    completedActionsEl.hidden = false;
    finalPreviewImg.src = objectUrl;
  }

  buildOrbitingDomContent();

  // --------------------------------------------------------------------------
  // 7. ESTRELLAS FUGACES INTERACTIVAS Y PARTÍCULAS DE DESTELLO
  // --------------------------------------------------------------------------

  const shootingStars = [];
  const bursts = [];
  const shockwaves = [];
  let nextShootingStarAt = performance.now() + 1400;

  function scheduleNextShootingStar(now) {
    const min = CONTENT.configuracion.intervaloEstrellaFugazMinMs || 4200;
    const max = CONTENT.configuracion.intervaloEstrellaFugazMaxMs || 7800;
    nextShootingStarAt = now + rand(min, max);
  }

  function spawnShootingStar(now) {
    if (shootingStars.length >= 2) return;

    const leftToRight = Math.random() < 0.52;
    const startX = leftToRight ? rand(viewportW * 0.08, viewportW * 0.32) : rand(viewportW * 0.68, viewportW * 0.92);
    const endX = leftToRight ? rand(viewportW * 0.66, viewportW * 0.92) : rand(viewportW * 0.08, viewportW * 0.34);
    const startY = rand(viewportH * 0.16, viewportH * 0.42);
    const endY = clamp(startY + rand(viewportH * 0.08, viewportH * 0.26), viewportH * 0.2, viewportH * 0.72);

    const dx = endX - startX;
    const dy = endY - startY;
    const dist = Math.hypot(dx, dy);
    const duration = rand(4.4, 5.7);

    shootingStars.push({
      x: startX,
      y: startY,
      startX,
      startY,
      vx: dx / duration,
      vy: dy / duration,
      dirX: dx / (dist || 1),
      dirY: dy / (dist || 1),
      tailLength: isMobile ? 108 : 138,
      age: 0,
      duration,
      sparkTimer: 0,
      caught: false,
      bornAt: now
    });
  }

  function spawnSparkleBurst(x, y, count, palette) {
    const colors = palette || [sprites.rose, sprites.gold, sprites.white, sprites.lilac];
    for (let i = 0; i < count; i++) {
      const ang = rand(0, Math.PI * 2);
      const speed = rand(45, 225);
      bursts.push({
        x,
        y,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed - rand(0, 35),
        size: rand(7, 20),
        life: 0,
        maxLife: rand(0.65, 1.35),
        sprite: colors[i % colors.length]
      });
    }
    shockwaves.push({
      x,
      y,
      radius: 8,
      maxRadius: isMobile ? 76 : 96,
      life: 0,
      maxLife: 0.72,
      color: "rgba(255, 224, 163, 0.9)"
    });
  }

  function showShootingStarMessage(msg) {
    starToastTextEl.textContent = msg;
    starToastEl.setAttribute("aria-hidden", "false");
    starToastEl.classList.add("is-visible");

    if (toastTimeoutId) {
      clearTimeout(toastTimeoutId);
    }
    toastTimeoutId = setTimeout(() => {
      starToastEl.classList.remove("is-visible");
      starToastEl.setAttribute("aria-hidden", "true");
    }, 4600);
  }

  function tryCatchShootingStar(tapX, tapY, pointerType, overPhotoCard) {
    // Si tocó sobre una foto, solo atrapa la estrella si tocó casi directo su núcleo brillante
    // para evitar interceptar accidentalmente la selección de fotografías.
    const hitRadius = overPhotoCard
      ? 22
      : pointerType === "mouse"
        ? 46
        : 62;
    let bestStar = null;
    let bestDist = Infinity;

    for (let i = 0; i < shootingStars.length; i++) {
      const s = shootingStars[i];
      if (s.caught) continue;
      let d;
      if (overPhotoCard) {
        d = Math.hypot(tapX - s.x, tapY - s.y);
      } else {
        const tailTipX = s.x - s.dirX * s.tailLength * 0.58;
        const tailTipY = s.y - s.dirY * s.tailLength * 0.58;
        d = pointToSegmentDist(tapX, tapY, s.x, s.y, tailTipX, tailTipY);
      }
      if (d <= hitRadius && d < bestDist) {
        bestDist = d;
        bestStar = s;
      }
    }

    if (!bestStar) return false;

    bestStar.caught = true;
    spawnSparkleBurst(bestStar.x, bestStar.y, isMobile ? 28 : 36);
    showShootingStarMessage(getNextShootingStarMessage());
    return true;
  }

  // --------------------------------------------------------------------------
  // 8. CONTROLES TÁCTILES, MOUSE Y BOTONES DISCRETOS (+, −, ↺)
  // --------------------------------------------------------------------------

  const activePointers = new Map();
  let lastSinglePos = null;
  let lastPinchDist = 0;
  let tapStartInfo = null;

  function getPointerDistance(p1, p2) {
    return Math.hypot(p2.x - p1.x, p2.y - p1.y);
  }

  function isInteractiveOverlayTarget(target) {
    if (!target || !target.closest) return false;
    return Boolean(
      target.closest("button:not(.photo-orbit-card)") ||
        target.closest(".modal-overlay") ||
        target.closest("input")
    );
  }

  stage.addEventListener("pointerdown", (e) => {
    if (intro.active || isInteractiveOverlayTarget(e.target) || isAnyModalOpen()) {
      return;
    }

    dismissGestureHint();
    camera.focusAnim = null;

    if (stage.setPointerCapture) {
      try {
        stage.setPointerCapture(e.pointerId);
      } catch (_) {
        // Ignorar si el navegador no permite capturar
      }
    }

    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 1) {
      lastSinglePos = { x: e.clientX, y: e.clientY };
      tapStartInfo = {
        pointerId: e.pointerId,
        pointerType: e.pointerType || "touch",
        startX: e.clientX,
        startY: e.clientY,
        totalMove: 0,
        startTime: performance.now(),
        target: e.target
      };
      stage.classList.add("is-dragging");
    } else if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      lastPinchDist = getPointerDistance(pts[0], pts[1]);
      tapStartInfo = null;
    }
  });

  stage.addEventListener("pointermove", (e) => {
    if (!activePointers.has(e.pointerId)) return;

    const prev = activePointers.get(e.pointerId);
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (tapStartInfo && tapStartInfo.pointerId === e.pointerId) {
      tapStartInfo.totalMove += Math.hypot(dx, dy);
    }

    if (activePointers.size === 1 && lastSinglePos) {
      const sensitivity = isMobile ? 0.0062 : 0.0048;
      const dYaw = dx * sensitivity;
      const dPitch = dy * sensitivity * 0.78;

      camera.targetYaw += dYaw;
      camera.targetPitch = clamp(camera.targetPitch + dPitch, -0.78, 0.92);
      camera.velYaw = dYaw * 0.48;
      camera.velPitch = dPitch * 0.42;
      camera.autoOrbitDelayUntil = performance.now() + 2600;

      lastSinglePos = { x: e.clientX, y: e.clientY };
    } else if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      const dist = getPointerDistance(pts[0], pts[1]);
      if (lastPinchDist > 12 && dist > 12) {
        const scaleRatio = dist / lastPinchDist;
        camera.targetZoom = clamp(camera.targetZoom * scaleRatio, MIN_ZOOM, MAX_ZOOM);
      }
      lastPinchDist = dist;
      camera.autoOrbitDelayUntil = performance.now() + 2600;
    }
  });

  function handlePointerRelease(e, isCancel) {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.delete(e.pointerId);

    if (activePointers.size === 1) {
      const remaining = Array.from(activePointers.values())[0];
      lastSinglePos = { x: remaining.x, y: remaining.y };
      lastPinchDist = 0;
    } else if (activePointers.size === 0) {
      lastSinglePos = null;
      lastPinchDist = 0;
      stage.classList.remove("is-dragging");
    }

    if (!isCancel && tapStartInfo && tapStartInfo.pointerId === e.pointerId) {
      const elapsed = performance.now() - tapStartInfo.startTime;
      if (tapStartInfo.totalMove < 12 && elapsed < 420) {
        handleUniverseTap(e.clientX, e.clientY, tapStartInfo.pointerType, tapStartInfo.target);
      }
      tapStartInfo = null;
    }
  }

  stage.addEventListener("pointerup", (e) => handlePointerRelease(e, false));
  stage.addEventListener("pointercancel", (e) => handlePointerRelease(e, true));

  // Zoom con rueda del mouse en computadora
  stage.addEventListener(
    "wheel",
    (e) => {
      if (intro.active || isAnyModalOpen()) return;
      e.preventDefault();
      dismissGestureHint();
      camera.focusAnim = null;
      const delta = -e.deltaY * 0.0011;
      camera.targetZoom = clamp(camera.targetZoom * (1 + delta), MIN_ZOOM, MAX_ZOOM);
      camera.autoOrbitDelayUntil = performance.now() + 2200;
    },
    { passive: false }
  );

  function handleUniverseTap(x, y, pointerType, target) {
    const cardEl = target && target.closest ? target.closest(".photo-orbit-card") : null;

    // Si tocó fuera de una foto, prioriza atrapar estrella fugaz con radio amplio;
    // si tocó sobre una foto, solo la atrapa si el toque fue directo sobre su núcleo.
    if (tryCatchShootingStar(x, y, pointerType, Boolean(cardEl))) {
      return;
    }

    if (cardEl) {
      const idx = Number(cardEl.dataset.photoIndex);
      if (!Number.isNaN(idx)) {
        openPhotoModal(idx);
      }
      return;
    }

    // Toque suave en el espacio vacío: pequeño destello mágico
    spawnSparkleBurst(x, y, 10, [sprites.white, sprites.lilac, sprites.rose]);
  }

  // Controles discretos de acercar (+), alejar (−) y restablecer vista (↺)
  zoomInBtn.addEventListener("click", () => {
    if (intro.active) return;
    dismissGestureHint();
    camera.focusAnim = null;
    camera.targetZoom = clamp(camera.targetZoom * 1.24, MIN_ZOOM, MAX_ZOOM);
    camera.autoOrbitDelayUntil = performance.now() + 2400;
  });

  zoomOutBtn.addEventListener("click", () => {
    if (intro.active) return;
    dismissGestureHint();
    camera.focusAnim = null;
    camera.targetZoom = clamp(camera.targetZoom / 1.24, MIN_ZOOM, MAX_ZOOM);
    camera.autoOrbitDelayUntil = performance.now() + 2400;
  });

  resetViewBtn.addEventListener("click", () => {
    if (intro.active) return;
    camera.velYaw = 0;
    camera.velPitch = 0;
    camera.focusAnim = {
      startYaw: camera.targetYaw,
      startPitch: camera.targetPitch,
      startZoom: camera.targetZoom,
      endYaw: Math.round(camera.targetYaw / (Math.PI * 2)) * Math.PI * 2 + HOME_YAW,
      endPitch: HOME_PITCH,
      endZoom: HOME_ZOOM,
      progress: 0,
      duration: 0.9
    };
  });

  // --------------------------------------------------------------------------
  // 9. MODALES (LIGHTBOX DE FOTOS, VISTA PREVIA Y MENSAJE FINAL)
  // --------------------------------------------------------------------------

  function getAllAvailablePhotos() {
    const list = photoNodes.slice();
    if (finalStarNode) {
      list.push(finalStarNode);
    }
    return list;
  }

  function renderLightboxPhoto(index) {
    const all = getAllAvailablePhotos();
    if (all.length === 0) return;

    const safeIdx = ((index % all.length) + all.length) % all.length;
    activeLightboxIndex = safeIdx;
    const node = all[safeIdx];

    if (node.isFinalStar) {
      photoModalBadge.textContent = CONTENT.sorpresaFinal.etiquetaEstrellaFinal;
    } else {
      photoModalBadge.textContent = `Recuerdo ${String(safeIdx + 1).padStart(2, "0")} de ${photoNodes.length}`;
    }

    photoModalTitle.textContent = node.data.titulo;
    photoModalNote.textContent = node.data.nota;

    if (node.hasError) {
      photoModalImg.hidden = true;
      photoModalPlaceholder.hidden = false;
    } else {
      photoModalImg.hidden = false;
      photoModalPlaceholder.hidden = true;
      photoModalImg.src = encodeAssetPath(node.data.archivo);
      photoModalImg.alt = node.data.titulo;
    }
  }

  function openModalElement(modalEl) {
    modalEl.hidden = false;
    requestAnimationFrame(() => {
      modalEl.classList.add("is-open");
    });
  }

  function closeModalElement(modalEl, onClosed) {
    modalEl.classList.remove("is-open");
    setTimeout(() => {
      if (!modalEl.classList.contains("is-open")) {
        modalEl.hidden = true;
        if (onClosed) onClosed();
      }
    }, 320);
  }

  function openPhotoModal(index) {
    renderLightboxPhoto(index);
    openModalElement(photoModal);
  }

  function closePhotoModal() {
    closeModalElement(photoModal);
  }

  function openPreviewModal(previewUrl) {
    pendingPhotoImg.src = previewUrl;
    openModalElement(finalPreviewModal);
  }

  function closePreviewModal(clearPending) {
    closeModalElement(finalPreviewModal, () => {
      if (clearPending) {
        clearPendingPreviewState();
      }
    });
  }

  function openFinalMessageModal() {
    // Solo se desbloquea cuando la fotografía número 14 ya fue integrada
    if (!finalPhotoObjectUrl) return;
    finalPreviewImg.src = finalPhotoObjectUrl;
    openModalElement(finalMessageModal);
  }

  function closeFinalMessageModal() {
    closeModalElement(finalMessageModal);
  }

  photoModalClose.addEventListener("click", closePhotoModal);
  photoPrevBtn.addEventListener("click", () => renderLightboxPhoto(activeLightboxIndex - 1));
  photoNextBtn.addEventListener("click", () => renderLightboxPhoto(activeLightboxIndex + 1));

  previewModalClose.addEventListener("click", () => closePreviewModal(true));
  finalModalClose.addEventListener("click", closeFinalMessageModal);
  finalContinueBtn.addEventListener("click", closeFinalMessageModal);

  document.querySelectorAll("[data-close-modal]").forEach((backdrop) => {
    backdrop.addEventListener("click", () => {
      const which = backdrop.getAttribute("data-close-modal");
      if (which === "photo") closePhotoModal();
      if (which === "preview") closePreviewModal(true);
      if (which === "final") closeFinalMessageModal();
    });
  });

  window.addEventListener("keydown", (e) => {
    if (photoModal.classList.contains("is-open")) {
      if (e.key === "Escape") closePhotoModal();
      if (e.key === "ArrowLeft") renderLightboxPhoto(activeLightboxIndex - 1);
      if (e.key === "ArrowRight") renderLightboxPhoto(activeLightboxIndex + 1);
    } else if (finalPreviewModal.classList.contains("is-open")) {
      if (e.key === "Escape") closePreviewModal(true);
    } else if (finalMessageModal.classList.contains("is-open")) {
      if (e.key === "Escape") closeFinalMessageModal();
    }
  });

  // Deslizar izquierda/derecha dentro del modal de fotos en celular
  let modalSwipeStartX = null;
  const photoModalCard = photoModal.querySelector(".photo-modal-card");
  photoModalCard.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length === 1) {
        modalSwipeStartX = e.touches[0].clientX;
      }
    },
    { passive: true }
  );
  photoModalCard.addEventListener(
    "touchend",
    (e) => {
      if (modalSwipeStartX === null || e.changedTouches.length === 0) return;
      const diff = e.changedTouches[0].clientX - modalSwipeStartX;
      modalSwipeStartX = null;
      if (Math.abs(diff) > 48) {
        if (diff > 0) {
          renderLightboxPhoto(activeLightboxIndex - 1);
        } else {
          renderLightboxPhoto(activeLightboxIndex + 1);
        }
      }
    },
    { passive: true }
  );

  // --------------------------------------------------------------------------
  // 10. SORPRESA FINAL: VALIDACIÓN, VISTA PREVIA, INDEXEDDB Y CELEBRACIÓN
  // --------------------------------------------------------------------------

  const DB_NAME = CONTENT.configuracion.nombreBaseDatos || "NuestroUniversoDB";
  const STORE_NAME = CONTENT.configuracion.almacenFotos || "estrellas";
  const FINAL_KEY = CONTENT.configuracion.claveFotoFinal || "foto14";
  const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp|gif|avif|heic|heif)$/i;

  function openUniverseDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("IndexedDB no está disponible en este navegador."));
        return;
      }
      const req = window.indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "id" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error("No se pudo abrir IndexedDB."));
    });
  }

  async function saveFinalPhotoToIndexedDB(blob) {
    if (!CONTENT.configuracion.guardarFotoEnDispositivo) return;
    const db = await openUniverseDB();
    try {
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        store.put({
          id: FINAL_KEY,
          blob,
          mimeType: blob.type || "image/jpeg",
          updatedAt: Date.now()
        });
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error || new Error("Error al guardar en IndexedDB."));
        tx.onabort = () => reject(tx.error || new Error("Transacción abortada en IndexedDB."));
      });
    } finally {
      db.close();
    }
  }

  async function loadFinalPhotoFromIndexedDB() {
    if (!CONTENT.configuracion.guardarFotoEnDispositivo) return null;
    const db = await openUniverseDB();
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(FINAL_KEY);
        req.onsuccess = () => {
          const record = req.result;
          resolve(record && record.blob instanceof Blob ? record.blob : null);
        };
        req.onerror = () => reject(req.error || new Error("Error al leer IndexedDB."));
      });
    } finally {
      db.close();
    }
  }

  function clearPendingPreviewState() {
    pendingPreviewBlob = null;
    if (pendingPreviewObjectUrl) {
      URL.revokeObjectURL(pendingPreviewObjectUrl);
      pendingPreviewObjectUrl = null;
    }
  }

  function validateSelectedImageFile(file) {
    const hasImageMime = Boolean(file.type && file.type.startsWith("image/"));
    const hasAllowedExt = Boolean(file.name && ALLOWED_EXTENSIONS.test(file.name));
    if (!hasImageMime && !hasAllowedExt) {
      return CONTENT.sorpresaFinal.errorFormato;
    }
    const maxMB = CONTENT.configuracion.tamanoMaxArchivoMB || 25;
    if (file.size > maxMB * 1024 * 1024) {
      return CONTENT.sorpresaFinal.errorTamano;
    }
    return null;
  }

  /** Decodifica y optimiza la imagen elegida a un Blob ligero para IndexedDB */
  function processImageToBlob(file) {
    return new Promise((resolve, reject) => {
      const tempUrl = URL.createObjectURL(file);
      const img = new Image();

      img.onload = () => {
        try {
          const maxDim = 1280;
          const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          const targetW = Math.max(1, Math.round(img.width * scale));
          const targetH = Math.max(1, Math.round(img.height * scale));

          const off = document.createElement("canvas");
          off.width = targetW;
          off.height = targetH;
          const octx = off.getContext("2d");
          octx.drawImage(img, 0, 0, targetW, targetH);

          off.toBlob(
            (blob) => {
              URL.revokeObjectURL(tempUrl);
              resolve(blob || file);
            },
            "image/jpeg",
            0.86
          );
        } catch (_) {
          URL.revokeObjectURL(tempUrl);
          resolve(file);
        }
      };

      img.onerror = () => {
        URL.revokeObjectURL(tempUrl);
        reject(new Error(CONTENT.sorpresaFinal.errorLectura));
      };

      img.src = tempUrl;
    });
  }

  function triggerFinalPhotoPicker() {
    dismissGestureHint();
    finalPhotoInput.value = "";
    finalPhotoInput.click();
  }

  addStarBtn.addEventListener("click", triggerFinalPhotoPicker);
  changeFinalPhotoBtn.addEventListener("click", triggerFinalPhotoPicker);
  openFinalMessageBtn.addEventListener("click", openFinalMessageModal);

  retryFinalPhotoBtn.addEventListener("click", () => {
    closePreviewModal(true);
    setTimeout(triggerFinalPhotoPicker, 160);
  });

  confirmFinalPhotoBtn.addEventListener("click", async () => {
    if (!pendingPreviewBlob) return;

    const confirmedBlob = pendingPreviewBlob;
    const newPermanentUrl = URL.createObjectURL(confirmedBlob);
    const previousUrl = finalPhotoObjectUrl;

    closePreviewModal(false);
    clearPendingPreviewState();

    mountFinalPhotoNode(newPermanentUrl);
    if (previousUrl && previousUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previousUrl);
    }

    try {
      await saveFinalPhotoToIndexedDB(confirmedBlob);
    } catch (err) {
      console.warn("No se pudo persistir en IndexedDB:", err);
      showFeedbackMessage(CONTENT.sorpresaFinal.errorGuardado);
    }

    celebrateFinalStarIntegration();
  });

  finalPhotoInput.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const validationError = validateSelectedImageFile(file);
    if (validationError) {
      showFeedbackMessage(validationError);
      return;
    }

    try {
      const processedBlob = await processImageToBlob(file);
      clearPendingPreviewState();
      pendingPreviewBlob = processedBlob;
      pendingPreviewObjectUrl = URL.createObjectURL(processedBlob);
      openPreviewModal(pendingPreviewObjectUrl);
    } catch (err) {
      console.error("Error al procesar la foto final:", err);
      showFeedbackMessage(CONTENT.sorpresaFinal.errorLectura);
    }
  });

  async function restoreSavedFinalPhoto() {
    try {
      const savedBlob = await loadFinalPhotoFromIndexedDB();
      if (savedBlob) {
        const restoredUrl = URL.createObjectURL(savedBlob);
        mountFinalPhotoNode(restoredUrl);
      }
    } catch (err) {
      console.warn("No se pudo restaurar la foto desde IndexedDB:", err);
    }
  }

  function celebrateFinalStarIntegration() {
    heartPulseBoost = 1.0;
    celebrationGlow = 1.0;

    // Enfocar suavemente la cámara hacia el corazón, la galaxia iluminada y la estrella #14
    const closestLoopYaw = Math.round(camera.targetYaw / (Math.PI * 2)) * Math.PI * 2;
    camera.velYaw = 0;
    camera.velPitch = 0;
    camera.focusAnim = {
      startYaw: camera.targetYaw,
      startPitch: camera.targetPitch,
      startZoom: camera.targetZoom,
      endYaw: closestLoopYaw + HOME_YAW,
      endPitch: HOME_PITCH,
      endZoom: 1.04,
      progress: 0,
      duration: 1.1
    };
    camera.autoOrbitDelayUntil = performance.now() + 4800;

    // Ondas de luz y lluvia de destellos dorado-rosa iluminando la galaxia
    const cx = viewportW * 0.5;
    const cy = viewportH * 0.45;
    spawnSparkleBurst(cx, cy, isMobile ? 48 : 68, [
      sprites.gold,
      sprites.rose,
      sprites.white,
      sprites.lilac
    ]);
    shockwaves.push({
      x: cx,
      y: cy + 28,
      radius: 18,
      maxRadius: Math.min(viewportW, viewportH) * 0.46,
      life: 0,
      maxLife: 1.35,
      color: "rgba(255, 168, 224, 0.85)"
    });
    setTimeout(() => {
      spawnSparkleBurst(cx - 64, cy - 38, 24, [sprites.gold, sprites.white]);
      spawnSparkleBurst(cx + 64, cy - 38, 24, [sprites.rose, sprites.gold]);
    }, 280);

    // Abrir el mensaje final desbloqueado después de admirar la estrella integrada
    setTimeout(() => {
      openFinalMessageModal();
    }, 1750);
  }

  restoreSavedFinalPhoto();

  // --------------------------------------------------------------------------
  // 11. PROYECCIÓN 3D UNIFICADA Y BUCLE PRINCIPAL DE RENDERIZADO
  // --------------------------------------------------------------------------

  function handleResize() {
    viewportW = window.innerWidth;
    viewportH = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    isMobile = viewportW < 768 || window.matchMedia("(pointer: coarse)").matches;
    isPortrait = viewportH > viewportW;

    canvas.width = Math.round(viewportW * dpr);
    canvas.height = Math.round(viewportH * dpr);
    canvas.style.width = `${viewportW}px`;
    canvas.style.height = `${viewportH}px`;

    photoNodes.forEach(applyNodeDimensions);
    if (finalStarNode) {
      applyNodeDimensions(finalStarNode);
    }
    measurePhraseBoxes();
  }

  window.addEventListener("resize", handleResize);
  handleResize();

  function projectPoint(wx, wy, wz, cosY, sinY, cosP, sinP, fov, cx, cy, camZOffset) {
    const rx = wx * cosY - wz * sinY;
    const rz1 = wx * sinY + wz * cosY;

    const ry = wy * cosP - rz1 * sinP;
    const rz = wy * sinP + rz1 * cosP;

    const camZ = rz + (camZOffset !== undefined ? camZOffset : 1280);
    if (camZ <= 95) return null;

    const scale = fov / camZ;
    return {
      x: cx + rx * scale,
      y: cy + ry * scale,
      scale,
      z: rz
    };
  }

  function drawOrbitRings(cosY, sinY, cosP, sinP, fov, cx, cy, spreadX, spreadY, camZOffset, alphaMult) {
    if (alphaMult <= 0.01) return;
    const steps = 64;
    ctx.save();
    ctx.globalAlpha = alphaMult;
    ctx.lineWidth = 1;
    for (let rIdx = 0; rIdx < ORBIT_RING_DEFS.length; rIdx++) {
      const ring = ORBIT_RING_DEFS[rIdx];
      ctx.strokeStyle = ring.color;
      ctx.beginPath();
      let started = false;
      for (let s = 0; s <= steps; s++) {
        const a = (s / steps) * Math.PI * 2;
        const wx = Math.cos(a) * ring.radius * spreadX;
        const wz = Math.sin(a) * ring.radius;
        const wy = ring.y * spreadY;
        const p = projectPoint(wx, wy, wz, cosY, sinY, cosP, sinP, fov, cx, cy, camZOffset);
        if (!p) continue;
        if (!started) {
          ctx.moveTo(p.x, p.y);
          started = true;
        } else {
          ctx.lineTo(p.x, p.y);
        }
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  let lastFrameTime = performance.now();

  function updateAndRender(now) {
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;
    const tSec = now * 0.001;

    // 11a. Evaluación desacoplada de la introducción cinematográfica (6.8 s exactos)
    let introCamZOffset = 0;
    let introYawOffset = 0;
    let introPitchOffset = 0;
    let approachFactor = 1;
    let starsAlpha = 1;
    let travelAlpha = 0;
    let nebulaAlpha = 1;
    let dustAlpha = 1;
    let heartReveal = 1;
    let galaxyAlpha = 1;
    let photosReveal = 1;
    let phrasesReveal = 1;

    if (intro.active) {
      const t = (now - intro.startTime) / 1000;

      // 0.0s - 1.0s: fondo negro y estrellas pequeñas
      starsAlpha = smoothstep(0.0, 0.85, t);

      // 1.0s - 4.8s: acercamiento cinematográfico con desplazamiento sutil de estrellas hacia los bordes
      travelAlpha = smoothstep(0.95, 1.45, t) * (1 - smoothstep(4.2, 5.0, t));
      const approach = easeInOutCubic(smoothstep(1.0, 5.2, t));
      approachFactor = approach;
      introCamZOffset = 2800 * (1 - approach);
      introYawOffset = intro.reduced ? 0 : -0.44 * (1 - approach);
      introPitchOffset = intro.reduced ? 0 : -0.14 * (1 - approach);

      // 2.5s - 3.5s: aparición progresiva de nebulosa violeta/rosa y polvo cósmico
      nebulaAlpha = smoothstep(2.5, 3.5, t);
      dustAlpha = smoothstep(2.6, 3.6, t);
      if (!intro.shotStar1 && t >= 2.7) {
        intro.shotStar1 = true;
        spawnShootingStar(now);
      }
      if (!intro.shotStar2 && t >= 3.25) {
        intro.shotStar2 = true;
        spawnShootingStar(now);
      }

      // 3.5s - 4.8s: formación progresiva del corazón de partículas
      heartReveal = smoothstep(3.5, 4.8, t);

      // 4.8s - 5.8s: revelación de la galaxia espiral luminosa
      galaxyAlpha = smoothstep(4.8, 5.8, t);

      // 5.8s - 6.8s: aparición progresiva de las 13 fotos, frases y controles
      photosReveal = smoothstep(5.8, 6.75, t);
      phrasesReveal = smoothstep(6.05, 6.8, t);
      if (t >= 5.85) {
        revealHudAfterIntro();
      }

      if (t >= intro.duration) {
        finishIntro();
      }
    }

    // 11b. Actualizar cámara interactiva (independiente de la intro)
    if (!intro.active) {
      if (camera.focusAnim) {
        camera.focusAnim.progress += dt / camera.focusAnim.duration;
        const p = clamp(camera.focusAnim.progress, 0, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        camera.targetYaw = lerp(camera.focusAnim.startYaw, camera.focusAnim.endYaw, ease);
        camera.targetPitch = lerp(camera.focusAnim.startPitch, camera.focusAnim.endPitch, ease);
        camera.targetZoom = lerp(camera.focusAnim.startZoom, camera.focusAnim.endZoom, ease);
        if (p >= 1) {
          camera.focusAnim = null;
        }
      } else if (activePointers.size === 0) {
        camera.targetYaw += camera.velYaw;
        camera.targetPitch = clamp(camera.targetPitch + camera.velPitch, -0.78, 0.92);
        camera.velYaw *= 0.93;
        camera.velPitch *= 0.9;

        if (!prefersReducedMotion && now > camera.autoOrbitDelayUntil) {
          const autoSpeed =
            CONTENT.configuracion.velocidadRotacionAutomatica !== undefined
              ? CONTENT.configuracion.velocidadRotacionAutomatica
              : 0.00005;
          camera.targetYaw += autoSpeed * (dt * 60);
        }
      }

      const damping = prefersReducedMotion ? 0.25 : 0.12;
      camera.yaw = lerp(camera.yaw, camera.targetYaw, damping);
      camera.pitch = lerp(camera.pitch, camera.targetPitch, damping);
      camera.zoom = lerp(camera.zoom, camera.targetZoom, damping);
    }

    heartPulseBoost = Math.max(0, heartPulseBoost - dt * 0.55);
    celebrationGlow = Math.max(0, celebrationGlow - dt * 0.28);

    const renderYaw = camera.yaw + introYawOffset;
    const renderPitch = camera.pitch + introPitchOffset;
    const camZOffset = 1280 + introCamZOffset;

    const cosY = Math.cos(renderYaw);
    const sinY = Math.sin(renderYaw);
    const cosP = Math.cos(renderPitch);
    const sinP = Math.sin(renderPitch);

    const minSide = Math.min(viewportW, viewportH);
    const fov = minSide * (isPortrait ? 1.42 : 1.12) * camera.zoom;
    const spreadX = isPortrait ? 0.54 : 1.0;
    const spreadY = isPortrait ? 1.38 : 0.88;
    const cx = viewportW * 0.5;
    const cy = viewportH * (isPortrait ? 0.48 : 0.47);

    // 11c. Fondo negro espacial + nebulosa progresiva con paralaje
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#020108";
    ctx.fillRect(0, 0, viewportW, viewportH);

    if (nebulaAlpha > 0.005) {
      ctx.globalAlpha = nebulaAlpha;
      const bgScale = Math.max(viewportW / nebulaCanvas.width, viewportH / nebulaCanvas.height) * 1.18;
      const bgW = nebulaCanvas.width * bgScale;
      const bgH = nebulaCanvas.height * bgScale;
      const parallaxX = Math.sin(renderYaw * 0.5) * 28;
      const parallaxY = Math.sin(renderPitch) * 22;
      ctx.drawImage(
        nebulaCanvas,
        cx - bgW * 0.5 - parallaxX,
        cy - bgH * 0.5 - parallaxY,
        bgW,
        bgH
      );
    }

    // Halo cálido y núcleo blanco brillante debajo del corazón
    if (galaxyAlpha > 0.01) {
      const galaxyCoreProj = projectPoint(0, GALAXY_Y_OFFSET, 0, cosY, sinY, cosP, sinP, fov, cx, cy, camZOffset);
      if (galaxyCoreProj) {
        ctx.globalAlpha = galaxyAlpha;
        const coreScale = galaxyCoreProj.scale;
        const glowRadius = (235 + celebrationGlow * 110) * coreScale;
        const coreGrad = ctx.createRadialGradient(
          galaxyCoreProj.x,
          galaxyCoreProj.y,
          0,
          galaxyCoreProj.x,
          galaxyCoreProj.y,
          glowRadius
        );
        coreGrad.addColorStop(0, `rgba(255, 255, 255, ${0.48 + celebrationGlow * 0.36})`);
        coreGrad.addColorStop(0.16, `rgba(255, 224, 245, ${0.32 + celebrationGlow * 0.28})`);
        coreGrad.addColorStop(0.42, `rgba(255, 94, 168, ${0.16 + celebrationGlow * 0.16})`);
        coreGrad.addColorStop(0.75, "rgba(110, 52, 184, 0.09)");
        coreGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = coreGrad;
        ctx.fillRect(0, 0, viewportW, viewportH);
      }
    }

    // Activar mezcla luminosa aditiva para órbitas, estrellas, galaxia y corazón
    ctx.globalCompositeOperation = "lighter";

    // Trazos sutiles de las 3 órbitas espaciales
    drawOrbitRings(cosY, sinY, cosP, sinP, fov, cx, cy, spreadX, spreadY, camZOffset, galaxyAlpha);

    // 11d. Tres capas estelares (lejanas discretas, intermedias con destellos, polvo cercano)
    if (starsAlpha > 0.005) {
      for (let i = 0; i < distantStars.length; i++) {
        const s = distantStars[i];
        const p = projectPoint(s.x, s.y, s.z, cosY, sinY, cosP, sinP, fov, cx, cy, camZOffset * 0.78);
        if (!p || p.x < -20 || p.x > viewportW + 20 || p.y < -20 || p.y > viewportH + 20) {
          continue;
        }
        const twinkle = prefersReducedMotion
          ? 1
          : 0.72 + 0.28 * Math.sin(tSec * s.twinkleSpeed + s.twinklePhase);
        const drawSize = clamp(s.size * p.scale * 4.2, 1.8, 7.5);
        ctx.globalAlpha = s.alpha * twinkle * starsAlpha;
        ctx.drawImage(s.sprite, p.x - drawSize * 0.5, p.y - drawSize * 0.5, drawSize, drawSize);
      }

      for (let i = 0; i < midStars.length; i++) {
        const s = midStars[i];
        const p = projectPoint(s.x, s.y, s.z, cosY, sinY, cosP, sinP, fov, cx, cy, camZOffset * 0.9);
        if (!p || p.x < -30 || p.x > viewportW + 30 || p.y < -30 || p.y > viewportH + 30) {
          continue;
        }
        const twinkle = prefersReducedMotion
          ? 1
          : 0.58 + 0.42 * Math.sin(tSec * s.twinkleSpeed + s.twinklePhase);
        const drawSize = clamp(s.size * p.scale * 4.6, 2.6, 12);
        const alpha = s.alpha * twinkle * starsAlpha;
        ctx.globalAlpha = alpha;
        ctx.drawImage(s.sprite, p.x - drawSize * 0.5, p.y - drawSize * 0.5, drawSize, drawSize);

        // Destello fino en estrellas intermedias cuando alcanzan su pico de brillo
        if (s.hasFlare && twinkle > 0.88 && alpha > 0.42) {
          const flareLen = drawSize * 0.95;
          ctx.strokeStyle = `rgba(255, 245, 255, ${(alpha * 0.55).toFixed(3)})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(p.x - flareLen, p.y);
          ctx.lineTo(p.x + flareLen, p.y);
          ctx.moveTo(p.x, p.y - flareLen);
          ctx.lineTo(p.x, p.y + flareLen);
          ctx.stroke();
        }
      }
    }

    if (dustAlpha > 0.005) {
      const radialDriftOut = intro.active ? 1 + (1 - approachFactor) * 0.28 : 1;
      for (let i = 0; i < nearDust.length; i++) {
        const d = nearDust[i];
        const driftX = prefersReducedMotion ? 0 : Math.sin(tSec * 0.28 + d.phase) * 28;
        const driftY = prefersReducedMotion ? 0 : Math.cos(tSec * 0.24 + d.phase) * 18;
        const p = projectPoint(
          (d.x + driftX) * radialDriftOut,
          (d.y + driftY) * radialDriftOut,
          d.z,
          cosY,
          sinY,
          cosP,
          sinP,
          fov,
          cx,
          cy,
          camZOffset
        );
        if (!p || p.x < -30 || p.x > viewportW + 30 || p.y < -30 || p.y > viewportH + 30) {
          continue;
        }
        const drawSize = clamp(d.size * p.scale * 3.8, 3.0, 14);
        ctx.globalAlpha = d.alpha * dustAlpha;
        ctx.drawImage(d.sprite, p.x - drawSize * 0.5, p.y - drawSize * 0.5, drawSize, drawSize);
      }
    }

    if (travelAlpha > 0.005) {
      const travelSpeed = intro.reduced ? 220 : 540;
      for (let i = 0; i < travelStars.length; i++) {
        const ts = travelStars[i];
        ts.z -= travelSpeed * dt;
        if (ts.z < -520) {
          ts.z += 2920;
        }
        const camZ = ts.z + 650;
        if (camZ <= 45) continue;
        const scale = fov / camZ;
        const prevScale = fov / (camZ + 42);
        const sx = cx + ts.x * scale;
        const sy = cy + ts.y * scale;
        const px = cx + ts.x * prevScale;
        const py = cy + ts.y * prevScale;
        if (sx < -30 || sx > viewportW + 30 || sy < -30 || sy > viewportH + 30) {
          continue;
        }
        const depthVis = clamp(camZ / 420, 0.25, 1) * clamp(1 - (camZ - 1800) / 1400, 0.2, 1);
        const starAlpha = ts.alpha * travelAlpha * depthVis;

        // Micro-estela radial sutil hacia los bordes mientras la cámara se acerca
        if (Math.hypot(sx - px, sy - py) > 1.2) {
          ctx.globalAlpha = starAlpha * 0.42;
          ctx.strokeStyle = "rgba(235, 226, 255, 0.85)";
          ctx.lineWidth = clamp(ts.size * scale * 1.1, 0.6, 1.8);
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        }

        const drawSize = clamp(ts.size * scale * 3.8, 1.8, 8.5);
        ctx.globalAlpha = starAlpha;
        ctx.drawImage(ts.sprite, sx - drawSize * 0.5, sy - drawSize * 0.5, drawSize, drawSize);
      }
    }

    // 11e. Galaxia espiral inclinada con brazos curvos y núcleo luminoso debajo del corazón
    if (galaxyAlpha > 0.005) {
      const swirlStep = prefersReducedMotion ? 0 : dt;
      for (let i = 0; i < galaxyParticles.length; i++) {
        const g = galaxyParticles[i];
        g.angle += g.angularSpeed * swirlStep;
        const gx = Math.cos(g.angle) * g.r;
        const gzLocal = Math.sin(g.angle) * g.r;
        // Inclinar localmente el plano espiral para abrir los brazos curvos hacia la vista
        const gy = GALAXY_Y_OFFSET + (g.localY * COS_GALAXY_TILT - gzLocal * SIN_GALAXY_TILT);
        const gz = g.localY * SIN_GALAXY_TILT + gzLocal * COS_GALAXY_TILT;

        const p = projectPoint(gx, gy, gz, cosY, sinY, cosP, sinP, fov, cx, cy, camZOffset);
        if (!p || p.x < -40 || p.x > viewportW + 40 || p.y < -40 || p.y > viewportH + 40) {
          continue;
        }
        const twinkle = prefersReducedMotion
          ? 1
          : 0.8 + 0.2 * Math.sin(tSec * 2.1 + g.twinklePhase);
        const depthBoost = clamp((620 - p.z) / 1200, 0.52, 1.15);
        const drawSize = clamp(g.size * p.scale * 4.2, 2.2, 24);
        ctx.globalAlpha = clamp((g.alpha * twinkle * depthBoost + celebrationGlow * 0.25) * galaxyAlpha, 0, 1);
        ctx.drawImage(g.sprite, p.x - drawSize * 0.5, p.y - drawSize * 0.5, drawSize, drawSize);
      }
    }

    // 11f. Corazón 3D de partículas con descubrimiento progresivo y pulso sutil
    if (heartReveal > 0.005) {
      const beatScale = prefersReducedMotion
        ? 1
        : 1 + 0.026 * Math.sin(tSec * 1.65) + heartPulseBoost * 0.14;
      const beatGlow = prefersReducedMotion
        ? 1
        : 0.88 + 0.12 * Math.sin(tSec * 1.65);

      for (let i = 0; i < heartParticles.length; i++) {
        const h = heartParticles[i];
        const revealAlpha = intro.active
          ? smoothstep(h.revealThreshold * 0.68, h.revealThreshold * 0.68 + 0.32, heartReveal)
          : 1;
        if (revealAlpha <= 0.01) continue;

        const p = projectPoint(
          h.bx * beatScale,
          h.by * beatScale,
          h.bz * beatScale,
          cosY,
          sinY,
          cosP,
          sinP,
          fov,
          cx,
          cy,
          camZOffset
        );
        if (!p) continue;
        const twinkle = prefersReducedMotion
          ? 1
          : 0.78 + 0.22 * Math.sin(tSec * h.twinkleSpeed + h.twinklePhase);
        const drawSize = clamp(h.size * p.scale * 4.4, 2.8, 26);
        ctx.globalAlpha = clamp((h.alpha * twinkle * beatGlow + heartPulseBoost * 0.28) * revealAlpha, 0, 1);
        ctx.drawImage(h.sprite, p.x - drawSize * 0.5, p.y - drawSize * 0.5, drawSize, drawSize);
      }
    }

    // 11g. Estrellas fugaces interactivas (tras la intro) y ambientales (durante Escena 2)
    if (!intro.active && now >= nextShootingStarAt) {
      spawnShootingStar(now);
      scheduleNextShootingStar(now);
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const s = shootingStars[i];
      s.age += dt;
      if (s.caught || s.age >= s.duration) {
        shootingStars.splice(i, 1);
        continue;
      }

      s.x += s.vx * dt;
      s.y += s.vy * dt;

      const lifeRatio = s.age / s.duration;
      const fadeIn = clamp(lifeRatio / 0.14, 0, 1);
      const fadeOut = clamp((1 - lifeRatio) / 0.2, 0, 1);
      const alpha = fadeIn * fadeOut;

      const tailX = s.x - s.dirX * s.tailLength;
      const tailY = s.y - s.dirY * s.tailLength;
      const grad = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
      grad.addColorStop(0, `rgba(255, 250, 255, ${0.98 * alpha})`);
      grad.addColorStop(0.28, `rgba(255, 130, 200, ${0.72 * alpha})`);
      grad.addColorStop(0.7, `rgba(199, 157, 255, ${0.28 * alpha})`);
      grad.addColorStop(1, "rgba(199, 157, 255, 0)");

      ctx.globalAlpha = 1;
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      const pulseR = 24 + 5 * Math.sin(tSec * 7);
      ctx.globalAlpha = 0.85 * alpha;
      ctx.drawImage(sprites.gold, s.x - pulseR * 0.5, s.y - pulseR * 0.5, pulseR, pulseR);
      ctx.drawImage(sprites.white, s.x - 10, s.y - 10, 20, 20);

      s.sparkTimer += dt;
      if (s.sparkTimer > 0.085) {
        s.sparkTimer = 0;
        bursts.push({
          x: s.x - s.dirX * 10 + rand(-4, 4),
          y: s.y - s.dirY * 10 + rand(-4, 4),
          vx: -s.dirX * rand(12, 32) + rand(-12, 12),
          vy: -s.dirY * rand(12, 32) + rand(-12, 12),
          size: rand(5, 11),
          life: 0,
          maxLife: rand(0.35, 0.6),
          sprite: Math.random() < 0.5 ? sprites.rose : sprites.gold
        });
      }
    }

    // 11g. Explosiones de destellos y ondas al atrapar estrellas o celebrar
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.life += dt;
      if (b.life >= b.maxLife) {
        bursts.splice(i, 1);
        continue;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vx *= 0.96;
      b.vy *= 0.96;
      const p = 1 - b.life / b.maxLife;
      ctx.globalAlpha = p;
      const s = b.size * (0.5 + p * 0.7);
      ctx.drawImage(b.sprite, b.x - s * 0.5, b.y - s * 0.5, s, s);
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const w = shockwaves[i];
      w.life += dt;
      if (w.life >= w.maxLife) {
        shockwaves.splice(i, 1);
        continue;
      }
      const p = w.life / w.maxLife;
      const radius = lerp(w.radius, w.maxRadius, 1 - Math.pow(1 - p, 2));
      ctx.globalAlpha = (1 - p) * 0.72;
      ctx.strokeStyle = w.color || "rgba(255, 224, 163, 0.9)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(w.x, w.y, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 11h. Proyectar las 13 fotos en sus 3 niveles de profundidad (con separación suave durante rotación)
    const bobAmp = prefersReducedMotion ? 0 : 4.2;
    const occupiedPhotoRects = [];
    const projectedPhotoItems = [];

    for (let i = 0; i < photoNodes.length; i++) {
      const node = photoNodes[i];
      if (!prefersReducedMotion && !intro.active) {
        node.baseAngle += node.orbitSpeed * dt;
      }

      const introPhotoAlpha = intro.active
        ? smoothstep(node.introStagger, node.introStagger + 0.55, photosReveal)
        : 1;

      const wx = Math.cos(node.baseAngle) * node.radius * spreadX;
      const wz = Math.sin(node.baseAngle) * node.radius;
      const bobMult = node.depthTier === "depth-back" ? 0.5 : node.depthTier === "depth-mid" ? 0.78 : 1.0;
      const wy = node.baseY * spreadY + Math.sin(tSec * 0.68 + node.bobPhase) * bobAmp * bobMult;

      const p = projectPoint(wx, wy, wz, cosY, sinY, cosP, sinP, fov, cx, cy, camZOffset);
      if (!p || introPhotoAlpha <= 0.01) {
        node.el.style.opacity = "0";
        node.el.style.pointerEvents = "none";
        node.screenRect = null;
        continue;
      }

      const depthNorm = clamp((560 - p.z) / 1120, 0, 1);
      let tier;
      let tierScale;
      let tierAlpha;

      if (depthNorm >= 0.72) {
        const localT = (depthNorm - 0.72) / 0.28;
        tier = "depth-front";
        tierScale = lerp(1.0, 1.16, localT);
        tierAlpha = lerp(0.9, 1.0, localT);
      } else if (depthNorm >= 0.35) {
        const localT = (depthNorm - 0.35) / 0.37;
        tier = "depth-mid";
        tierScale = lerp(0.8, 0.98, localT);
        tierAlpha = lerp(0.6, 0.8, localT);
      } else {
        const localT = depthNorm / 0.35;
        tier = "depth-back";
        tierScale = lerp(0.64, 0.78, localT);
        tierAlpha = lerp(0.38, 0.55, localT);
      }

      if (node.depthTier !== tier) {
        node.el.classList.remove("depth-front", "depth-mid", "depth-back");
        node.el.classList.add(tier);
        node.depthTier = tier;
      }

      const visualScale = clamp(tierScale * Math.pow(camera.zoom, 0.78), 0.54, 1.48);
      projectedPhotoItems.push({
        node,
        p,
        visualScale,
        finalAlpha: tierAlpha * introPhotoAlpha
      });
    }

    // Ordenar de adelante hacia atrás para aplicar separación suave solo a tarjetas posteriores superpuestas
    projectedPhotoItems.sort((a, b) => a.p.z - b.p.z);
    for (let i = 0; i < projectedPhotoItems.length; i++) {
      const item = projectedPhotoItems[i];
      const { node, p, visualScale, finalAlpha } = item;
      const hw = node.cardW * visualScale * 0.5;
      const hh = node.cardH * visualScale * 0.5;

      let targetNudgeX = 0;
      let targetNudgeY = 0;

      for (let j = 0; j < occupiedPhotoRects.length; j++) {
        const prevRect = occupiedPhotoRects[j];
        const curLeft = p.x + targetNudgeX - hw;
        const curRight = p.x + targetNudgeX + hw;
        const curTop = p.y + targetNudgeY - hh;
        const curBottom = p.y + targetNudgeY + hh;

        const overlapX = Math.min(curRight, prevRect.right) - Math.max(curLeft, prevRect.left);
        const overlapY = Math.min(curBottom, prevRect.bottom) - Math.max(curTop, prevRect.top);

        if (overlapX > 14 && overlapY > 14) {
          const prevCx = (prevRect.left + prevRect.right) * 0.5;
          const prevCy = (prevRect.top + prevRect.bottom) * 0.5;
          const dx = p.x + targetNudgeX - prevCx;
          const dy = p.y + targetNudgeY - prevCy;

          if (overlapX < overlapY) {
            targetNudgeX += (dx >= 0 ? 1 : -1) * Math.min(20, overlapX * 0.65);
          } else {
            targetNudgeY += (dy >= 0 ? 1 : -1) * Math.min(18, overlapY * 0.65);
          }
        }
      }

      targetNudgeX = clamp(targetNudgeX, -26, 26);
      targetNudgeY = clamp(targetNudgeY, -24, 24);
      node.nudgeX = lerp(node.nudgeX, targetNudgeX, 0.14);
      node.nudgeY = lerp(node.nudgeY, targetNudgeY, 0.14);

      const finalX = p.x + node.nudgeX;
      const finalY = p.y + node.nudgeY;

      node.screenX = finalX;
      node.screenY = finalY;
      node.el.style.transform = `translate3d(${finalX.toFixed(1)}px, ${finalY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${visualScale.toFixed(3)})`;
      node.el.style.zIndex = String(Math.round(600 - p.z));
      node.el.style.opacity = finalAlpha.toFixed(3);
      node.el.style.pointerEvents = intro.active ? "none" : "auto";

      const rect = {
        left: finalX - hw,
        right: finalX + hw,
        top: finalY - hh,
        bottom: finalY + hh
      };
      node.screenRect = rect;
      occupiedPhotoRects.push(rect);
    }

    // Estrella #14 coronando encima del corazón (cuando ya fue confirmada)
    if (finalStarNode) {
      const crownY = (isPortrait ? -125 : -196) * spreadY + Math.sin(tSec * 1.2) * bobAmp;
      const crownProj = projectPoint(0, crownY, 74, cosY, sinY, cosP, sinP, fov, cx, cy, camZOffset);

      if (!crownProj || photosReveal <= 0.01) {
        finalStarNode.el.style.opacity = "0";
        finalStarNode.el.style.pointerEvents = "none";
      } else {
        const depthNorm = clamp((560 - crownProj.z) / 1120, 0, 1);
        const visualScale = clamp(
          lerp(0.76, 1.24, depthNorm) * Math.pow(camera.zoom, 0.78),
          0.66,
          1.52
        );
        const depthAlpha = lerp(0.78, 1.0, depthNorm) * photosReveal;
        finalStarNode.el.style.transform = `translate3d(${crownProj.x.toFixed(1)}px, ${crownProj.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${visualScale.toFixed(3)})`;
        finalStarNode.el.style.zIndex = String(Math.round(640 - crownProj.z));
        finalStarNode.el.style.opacity = depthAlpha.toFixed(3);
        finalStarNode.el.style.pointerEvents = intro.active ? "none" : "auto";

        const hw = finalStarNode.cardW * visualScale * 0.5;
        const hh = finalStarNode.cardH * visualScale * 0.5;
        occupiedPhotoRects.push({
          left: crownProj.x - hw,
          right: crownProj.x + hw,
          top: crownProj.y - hh - 14,
          bottom: crownProj.y + hh
        });
      }
    }

    // 11i. Frases románticas progresivas sin superponerse y con cantidad limitada
    const heartGuardRect = {
      left: cx - (isPortrait ? 64 : 102),
      right: cx + (isPortrait ? 64 : 102),
      top: cy - (isPortrait ? 68 : 102),
      bottom: cy + (isPortrait ? 48 : 70)
    };

    const phraseCandidates = [];
    for (let i = 0; i < phraseNodes.length; i++) {
      const fn = phraseNodes[i];
      if (phrasesReveal <= 0.01) {
        fn.proj = null;
        fn.candidateAlpha = 0;
        continue;
      }

      const wx = fn.x * spreadX;
      const wy = fn.baseY * spreadY + Math.sin(tSec * 0.85 + fn.bobPhase) * bobAmp;
      const p = projectPoint(wx, wy, fn.z, cosY, sinY, cosP, sinP, fov, cx, cy, camZOffset);
      if (!p) {
        fn.proj = null;
        fn.candidateAlpha = 0;
        continue;
      }

      const frontFactor = clamp((300 - p.z) / 520, 0, 1);
      const visualScale = clamp(lerp(0.76, 1.06, frontFactor), 0.72, 1.12);
      const hw = fn.halfW * visualScale;
      const hh = fn.halfH * visualScale;
      const rect = {
        left: p.x - hw,
        right: p.x + hw,
        top: p.y - hh,
        bottom: p.y + hh
      };

      const safeTop = isMobile ? 92 : 104;
      const safeBottom = viewportH - (isMobile ? 120 : 114);
      const safeLeft = 14;
      const safeRight = viewportW - 14;

      const insideSafeArea =
        rect.left >= safeLeft &&
        rect.right <= safeRight &&
        rect.top >= safeTop &&
        rect.bottom <= safeBottom;

      let blocked = frontFactor <= 0.14 || !insideSafeArea || rectsOverlap(rect, heartGuardRect, 8);
      if (!blocked) {
        for (let j = 0; j < occupiedPhotoRects.length; j++) {
          if (rectsOverlap(rect, occupiedPhotoRects[j], 14)) {
            blocked = true;
            break;
          }
        }
      }

      fn.proj = p;
      fn.frontFactor = frontFactor;
      fn.visualScale = visualScale;
      fn.rect = rect;
      // Algunas frases más discretas que otras según su profundidad
      const targetMax = frontFactor < 0.55 ? lerp(0.42, 0.62, frontFactor / 0.55) : lerp(0.68, 0.9, (frontFactor - 0.55) / 0.45);
      fn.candidateAlpha = blocked ? 0 : targetMax * phrasesReveal;
      if (!blocked) {
        phraseCandidates.push(fn);
      }
    }

    // Ordenar frases de adelante hacia atrás, limitar simultáneas y descartar choques
    phraseCandidates.sort((a, b) => a.proj.z - b.proj.z);
    const maxVisiblePhrases = isMobile ? 3 : 5;
    const acceptedPhraseRects = [];
    for (let i = 0; i < phraseCandidates.length; i++) {
      const fn = phraseCandidates[i];
      if (acceptedPhraseRects.length >= maxVisiblePhrases) {
        fn.candidateAlpha = 0;
        continue;
      }
      let overlapsAnother = false;
      for (let j = 0; j < acceptedPhraseRects.length; j++) {
        if (rectsOverlap(fn.rect, acceptedPhraseRects[j], 18)) {
          overlapsAnother = true;
          break;
        }
      }
      if (overlapsAnother) {
        fn.candidateAlpha = 0;
      } else {
        acceptedPhraseRects.push(fn.rect);
      }
    }

    for (let i = 0; i < phraseNodes.length; i++) {
      const fn = phraseNodes[i];
      const targetAlpha = fn.proj ? fn.candidateAlpha || 0 : 0;
      fn.currentOpacity = lerp(fn.currentOpacity, targetAlpha, prefersReducedMotion ? 0.35 : 0.12);

      if (fn.proj && fn.currentOpacity > 0.02) {
        fn.el.classList.toggle("is-whisper", fn.frontFactor < 0.55);
        fn.el.style.transform = `translate3d(${fn.proj.x.toFixed(1)}px, ${fn.proj.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${fn.visualScale.toFixed(3)})`;
        fn.el.style.zIndex = String(Math.round(520 - fn.proj.z));
        fn.el.style.opacity = fn.currentOpacity.toFixed(3);
      } else {
        fn.el.style.opacity = "0";
      }
    }

    requestAnimationFrame(updateAndRender);
  }

  requestAnimationFrame(updateAndRender);
})();
