(function (global) {
  "use strict";

  const { SKILLS_DATA, EXERCISES_DATA, GEAR_RECOMMENDATIONS } = global.CampoBaseData;
  const Storage = global.CampoBaseStorage;
  const Planner = global.CampoBasePlanner;
  const Builder = global.CampoBaseBuilder;
  const Route = global.CampoBaseRoute;
  const Sounds = global.CampoBaseSounds;

  const THEME_KEY = "campobase_theme_v1";

  const LOG_CATEGORY_LABELS = {
    control: "Control",
    pases: "Pases",
    regate: "Regate",
    conduccion: "Conducción y regate",
    velocidad: "Velocidad",
    fuerza: "Fuerza",
    definicion: "Definición",
    resistencia: "Resistencia",
    tactica: "Táctica",
    partido: "Partido",
    recuperacion: "Recuperación",
    otro: "Otro"
  };

  const LOG_CATEGORIES = [
    { id: "control", label: "Control" },
    { id: "pases", label: "Pases" },
    { id: "regate", label: "Regate" },
    { id: "velocidad", label: "Velocidad" },
    { id: "fuerza", label: "Fuerza" },
    { id: "definicion", label: "Definición" },
    { id: "resistencia", label: "Resistencia" },
    { id: "tactica", label: "Táctica" },
    { id: "partido", label: "Partido" },
    { id: "recuperacion", label: "Recuperación" },
    { id: "otro", label: "Otro" }
  ];

  const LOG_IMPROVEMENTS = [
    { id: "precision", label: "Precisión" },
    { id: "velocidad", label: "Velocidad" },
    { id: "resistencia", label: "Resistencia" },
    { id: "pierna_debil", label: "Pierna débil" },
    { id: "control", label: "Control" },
    { id: "concentracion", label: "Concentración" }
  ];

  const LOG_IMPROVEMENT_LABELS = LOG_IMPROVEMENTS.reduce(function (map, item) {
    map[item.id] = item.label;
    return map;
  }, {});

  const LOG_DURATION_PRESETS = [15, 25, 30, 45, 60, 90];

  const INTENSITY_LABELS = {
    "1": "Suave",
    "2": "Ligera",
    "3": "Moderada",
    "4": "Alta",
    "5": "Máxima"
  };

  const INTENSITY_FACES = {
    "1": "😌",
    "2": "🙂",
    "3": "😐",
    "4": "😤",
    "5": "🥵"
  };

  const VALID_ROUTES = [
    "rutina",
    "diagnostico",
    "habilidades-principales",
    "habilidades-secundarias",
    "complementos",
    "estructura-sesion"
  ];

  const ROUTE_TITLES = {
    "rutina": "Crear sesión — CampoBase",
    "diagnostico": "Diagnóstico — CampoBase",
    "habilidades-principales": "1. Habilidades principales — CampoBase",
    "habilidades-secundarias": "2. Habilidades secundarias — CampoBase",
    "complementos": "3. Complementos y soporte — CampoBase",
    "estructura-sesion": "Sesión y progreso — CampoBase"
  };

  const SPACE_LABELS = {
    cancha: "Cancha",
    parque: "Parque",
    casa: "Casa"
  };

  const CATEGORY_IMAGES = {
    principales: {
      src: "assets/skill-tecnica.svg",
      alt: "Esquema técnico de control orientado, pase y conducción entre conos"
    },
    secundarias: {
      src: "assets/skill-fisico.svg",
      alt: "Esquema de desplazamientos rápidos, cambios de dirección y lectura de juego"
    },
    complementos: {
      src: "assets/skill-soporte.svg",
      alt: "Ilustración de movilidad articular, recuperación y hábitos de apoyo"
    }
  };

  let state = Storage.loadState();
  let activeDrawerSkillId = null;
  let bentoObserver = null;
  let buildSpace = "cancha";
  let buildMinutes = 45;
  let buildPriority = "control";
  let sessionBlocks = [];
  let pendingSwapIndex = null;
  let pickerCategoryBeforeSwap = null;
  let flashBlockId = null;
  let flashTimer = null;
  let guideTimer = null;
  let pickerCategory = "todas";
  let currentSpaceFilter = {
    principales: "todos",
    secundarias: "todos"
  };
  let toastTimer = null;
  let routeLoadingTimer = null;
  let currentRoute = null;
  let pendingLog = null;
  let selectedLogCats = [];
  let selectedLogMinutes = 45;
  let selectedLogIntensity = 3;
  let selectedLogImprovements = [];
  let dialogLogIntensity = 3;
  let dialogLogImprovements = [];
  let editingIndex = null;
  let editCats = [];
  let editMinutes = 45;
  let editIntensity = 3;
  let editImprovements = [];

  // =========================================================================
  // DOM Helpers & Toast
  // =========================================================================

  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function $$(selector, scope) {
    return Array.from((scope || document).querySelectorAll(selector));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function playSound(name) {
    if (Sounds && typeof Sounds.play === "function") Sounds.play(name);
  }

  function showToast(message, tone) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.toggle("toast--warning", tone === "warning");
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.hidden = true;
    }, 2600);
  }

  function syncSoundUI() {
    const btn = $("#sound-toggle");
    if (!btn || !Sounds) return;
    const on = Sounds.isEnabled();
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.setAttribute("aria-label", on ? "Sonidos de la interfaz activados. Pulsa para desactivarlos" : "Sonidos de la interfaz desactivados. Pulsa para activarlos");
    btn.title = on ? "Desactivar sonidos" : "Activar sonidos";
  }

  function getTheme() {
    const attr = document.documentElement.dataset.theme;
    return attr === "dark" ? "dark" : "light";
  }

  function syncThemeUI() {
    const btn = $("#theme-toggle");
    const dark = getTheme() === "dark";
    if (btn) {
      btn.setAttribute("aria-pressed", dark ? "true" : "false");
      btn.setAttribute("aria-label", dark ? "Modo oscuro activado. Pulsa para cambiar a modo claro" : "Modo claro activado. Pulsa para cambiar a modo oscuro");
      btn.title = dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#0b1120" : "#ffffff");
  }

  function setTheme(theme) {
    const next = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try {
      global.localStorage.setItem(THEME_KEY, next);
    } catch (_) {
      // Sin almacenamiento: el tema sigue activo en esta sesión.
    }
    syncThemeUI();
  }

  // =========================================================================
  // Hash Routing
  // =========================================================================

  function getRouteFromHash() {
    const raw = (global.location.hash || "").replace(/^#/, "").trim();
    return VALID_ROUTES.includes(raw) ? raw : "rutina";
  }

  function renderRoute() {
    const activeRoute = getRouteFromHash();
    document.title = ROUTE_TITLES[activeRoute] || ROUTE_TITLES.rutina;

    $$(".view-section").forEach(function (section) {
      const isMatch = section.dataset.view === activeRoute;
      section.hidden = !isMatch;
    });

    $$(".nav-link").forEach(function (link) {
      const isMatch = link.dataset.route === activeRoute;
      link.classList.toggle("is-active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    observeBentoCards();
  }

  // =========================================================================
  // Diagnostic Form Sync
  // =========================================================================

  function syncLevelUI() {
    const currentLevel = state.profile.nivel;

    const form = $("#diagnostic-form");
    if (form) {
      const nivelRadio = form.querySelector('input[name="nivel"][value="' + currentLevel + '"]');
      if (nivelRadio) nivelRadio.checked = true;
    }
  }

  function hydrateDiagnosticForm() {
    const form = $("#diagnostic-form");
    if (!form) return;
    const p = state.profile;

    ["nivel", "contexto", "espacio"].forEach(function (field) {
      const radio = form.querySelector('input[name="' + field + '"][value="' + p[field] + '"]');
      if (radio) radio.checked = true;
    });

    $("#dias-semana").value = p.dias;
    $("#minutos-sesion").value = p.minutos;
    $("#capacidad-prioritaria").value = p.prioridad;
  }

  // =========================================================================
  // Session Builder (catálogo de 29 ejercicios)
  // =========================================================================

  const PRIORITY_FROM_PROFILE = {
    "1.1": "control",
    "1.2": "control",
    "1.3": "conduccion",
    "1.4": "control",
    "2.1": "velocidad",
    "2.2": "fuerza",
    "2.3": "control",
    "2.4": "control",
    "3.1": "control"
  };

  function priorityFromProfile(prioridad) {
    return PRIORITY_FROM_PROFILE[prioridad] || "control";
  }

  function hydrateBuilderFromProfile() {
    const profile = state.profile;
    buildSpace = Builder.normalizeSpace(profile.espacio);
    buildMinutes = Number(profile.minutos) || 45;
    buildPriority = priorityFromProfile(profile.prioridad);
    syncSetupUI();
  }

  function syncSetupUI() {
    $$("[data-build-space]").forEach(function (btn) {
      const active = btn.dataset.buildSpace === buildSpace;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    $$("[data-build-minutes]").forEach(function (btn) {
      const active = Number(btn.dataset.buildMinutes) === buildMinutes;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    const select = $("#build-priority");
    if (select) {
      const available = Builder.availablePriorities(buildSpace);
      if (available.indexOf(buildPriority) === -1) {
        buildPriority = available.indexOf("control") !== -1 ? "control" : available[0];
      }
      Array.prototype.forEach.call(select.options, function (opt) {
        const enabled = available.indexOf(opt.value) !== -1;
        opt.disabled = !enabled;
        opt.title = enabled ? "" : "No hay ejercicios de esta prioridad en el espacio elegido";
        if (!enabled) opt.removeAttribute("selected");
      });
      select.value = buildPriority;

      const disabledLabels = [];
      Array.prototype.forEach.call(select.options, function (opt) {
        if (opt.disabled) disabledLabels.push(opt.textContent.trim());
      });
      const hint = $("#priority-hint");
      if (hint) {
        if (disabledLabels.length > 0) {
          const here = buildSpace === "casa" ? "Casa" : "Cancha / parque";
          const other = buildSpace === "casa" ? "Cancha / parque" : "Casa";
          hint.textContent = disabledLabels.join(" y ") +
            (disabledLabels.length > 1 ? " no tienen" : " no tiene") +
            " ejercicios para " + here + ". Cambia el espacio a " + other +
            " para " + (disabledLabels.length > 1 ? "elegirlas" : "elegirla") + ".";
          hint.hidden = false;
        } else {
          hint.hidden = true;
        }
      }
    }
    const spaceCats = {};
    Builder.exercisesForSpace(buildSpace).forEach(function (ex) { spaceCats[ex.cat] = true; });
    if (pickerCategory !== "todas" && !spaceCats[pickerCategory]) {
      pickerCategory = "todas";
    }
    $$("[data-picker-cat]").forEach(function (btn) {
      const key = btn.dataset.pickerCat;
      const enabled = key === "todas" || !!spaceCats[key];
      btn.disabled = !enabled;
      btn.title = enabled ? "" : "Sin ejercicios de esta categoría en el espacio elegido";
      const active = key === pickerCategory;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function generateSession(announce) {
    const session = Builder.composeSession({
      space: buildSpace,
      minutes: buildMinutes,
      priority: buildPriority
    });
    sessionBlocks = session.blocks.slice();
    pendingSwapIndex = null;
    pickerCategoryBeforeSwap = null;
    renderSession();
    renderPicker();
    if (announce) {
      playSound("generate");
      showToast("Sesión generada: " + session.total + " min");
    }
  }

  function flashBlock(id) {
    flashBlockId = id;
    if (flashTimer) clearTimeout(flashTimer);
    flashTimer = setTimeout(function () {
      flashBlockId = null;
      flashTimer = null;
      $$(".session-block.is-flash").forEach(function (el) {
        el.classList.remove("is-flash");
      });
    }, 2200);
  }

  function scrollToBlock(id) {
    const el = document.querySelector('.session-block[data-block-id="' + id + '"]');
    if (!el) return;
    const reduceMotion =
      global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  }

  // Guía visual: enciende un momento las tarjetas de la categoría que se está cambiando.
  // Con reemplazo disponible es una ola azul; sin reemplazo, parpadeo rojo en sincronía.
  function guidePicker(hasAlternatives) {
    const cards = $$("#exercise-picker .picker-card");
    if (guideTimer) clearTimeout(guideTimer);
    const variantClass = hasAlternatives === false ? "is-guiding-blocked" : "is-guiding";
    cards.forEach(function (card, i) {
      if (hasAlternatives === false) {
        card.style.removeProperty("--guide-delay");
      } else {
        card.style.setProperty("--guide-delay", Math.min(i, 5) * 70 + "ms");
      }
      card.classList.remove("is-guiding", "is-guiding-blocked");
      card.classList.add(variantClass);
    });
    guideTimer = setTimeout(function () {
      guideTimer = null;
      cards.forEach(function (card) {
        card.classList.remove("is-guiding", "is-guiding-blocked");
        card.style.removeProperty("--guide-delay");
      });
    }, 3200);
  }

  // Categoría del catálogo que se usa para cambiar un bloque. El cierre express no
  // tiene categoría propia en el filtro, así que se apoya en calentamiento.
  function swapPoolCategory(block) {
    if (!block) return pickerCategory;
    const inSpace = Builder.exercisesForSpace(buildSpace);
    const hasOwn = inSpace.some(function (ex) { return ex.cat === block.ex.cat; });
    return hasOwn ? block.ex.cat : "calentamiento";
  }

  // Bloques de la misma categoría que aún no están en la sesión y sirven como reemplazo.
  function swapAlternatives(index) {
    const block = sessionBlocks[index];
    if (!block) return [];
    const cat = swapPoolCategory(block);
    const activeIds = sessionBlocks.map(function (b) { return b.ex.id; });
    return Builder.exercisesForSpace(buildSpace).filter(function (ex) {
      return ex.cat === cat && activeIds.indexOf(ex.id) === -1;
    });
  }

  function renderSession() {
    const container = $("#session-blocks");
    if (!container) return;

    const total = Builder.sumMinutes(sessionBlocks);
    const budget = buildMinutes;
    const pct = budget > 0 ? Math.min(100, Math.round((total / budget) * 100)) : 0;

    const totalEl = $("#session-total");
    if (totalEl) totalEl.textContent = total + " / " + budget + " min";

    const summaryEl = $("#session-summary");
    if (summaryEl) {
      summaryEl.textContent =
        sessionBlocks.length + (sessionBlocks.length === 1 ? " bloque" : " bloques") + " · " + total + " min";
    }

    const liveEl = $("#routine-live-count");
    if (liveEl) {
      liveEl.textContent =
        sessionBlocks.length + (sessionBlocks.length === 1 ? " bloque" : " bloques") + " · " + total + " min";
    }

    const track = $("#session-track");
    if (track) {
      track.setAttribute("aria-valuemax", String(budget));
      track.setAttribute("aria-valuenow", String(Math.min(total, budget)));
    }
    const fill = $("#session-fill");
    if (fill) {
      fill.style.width = pct + "%";
      fill.classList.toggle("is-over", total > budget);
    }

    const warning = $("#session-warning");
    if (warning) {
      if (total > budget) {
        warning.hidden = false;
        warning.classList.remove("is-info");
        warning.textContent = "Te pasas por " + (total - budget) + " min. Quita un bloque o usa una versión más corta.";
      } else if (sessionBlocks.length > 0 && budget - total > 0) {
        warning.hidden = false;
        warning.classList.add("is-info");
        warning.textContent = "Trabajo efectivo: " + total + " min. Quedan " + (budget - total) + " min de margen para transiciones, pausas largas e hidratación.";
      } else {
        warning.hidden = true;
        warning.textContent = "";
      }
    }

    if (sessionBlocks.length === 0) {
      container.innerHTML =
        '<li class="session-empty">' +
          "<p>Tu sesión está vacía. Pulsa <strong>Generar sesión</strong> o añade bloques desde el catálogo.</p>" +
        "</li>";
      return;
    }

    container.innerHTML = sessionBlocks
      .map(function (block, index) {
        const ex = block.ex;
        const phaseLabel = Builder.PHASE_LABELS[ex.phase] || "Bloque";
        const thumb = ex.photo
          ? '<img src="' + escapeHtml(ex.photo) + '" alt="" width="96" height="72" loading="lazy" decoding="async">'
          : '<span class="session-thumb-fallback" aria-hidden="true">' + escapeHtml(phaseLabel.charAt(0)) + "</span>";
        const stepsHtml = (ex.steps || [])
          .map(function (step) { return "<li>" + escapeHtml(step) + "</li>"; })
          .join("");
        const canSwap = pendingSwapIndex === index || swapAlternatives(index).length > 0;
        const isPending = pendingSwapIndex === index;
        const swapInProgress = pendingSwapIndex !== null;
        return (
          '<li class="session-block' +
            (pendingSwapIndex === index ? " is-swapping" : "") +
            (flashBlockId === ex.id ? " is-flash" : "") +
            '" data-block-index="' + index + '" data-block-id="' + escapeHtml(ex.id) + '">' +
            '<div class="session-thumb">' + thumb + "</div>" +
            '<div class="session-block-body">' +
              '<span class="session-phase">' + escapeHtml(phaseLabel) + (pendingSwapIndex === index ? " · eligiendo reemplazo" : "") + "</span>" +
              "<h3>" + escapeHtml(ex.title) + "</h3>" +
              '<p class="muted-text">' + escapeHtml(ex.summary || ex.focus || "") + "</p>" +
              (ex.minSpace
                ? '<p class="muted-text session-specs">' + escapeHtml(ex.minSpace) + " · " + escapeHtml(ex.material || "Sin material") + "</p>"
                : "") +
              '<details class="session-details">' +
                '<summary>' +
                  '<span class="details-label-when-closed">Ver los pasos</span>' +
                  '<span class="details-label-when-open">Ver menos</span>' +
                "</summary>" +
                "<ol>" + stepsHtml + "</ol>" +
              "</details>" +
            "</div>" +
            '<div class="session-block-side">' +
              '<span class="pill">' + ex.minutes + " min</span>" +
              (isPending
                ? '<button type="button" class="btn btn-ghost btn-sm" data-cancel-swap="1">Cancelar</button>'
                : swapInProgress
                  ? ""
                  : '<button type="button" class="btn btn-ghost btn-sm" data-swap-block="' + index + '" aria-label="Cambiar ' + escapeHtml(ex.title) + ' por otro bloque"' + (canSwap ? "" : ' title="No hay otro bloque de esta categoría para cambiar"') + '>Cambiar</button>' +
                    '<button type="button" class="btn btn-ghost btn-sm" data-remove-block="' + index + '" aria-label="Quitar ' + escapeHtml(ex.title) + '">Quitar</button>') +
            "</div>" +
          "</li>"
        );
      })
      .join("");
  }

  function pickerList() {
    return Builder.exercisesForSpace(buildSpace)
      .filter(function (ex) {
        return pickerCategory === "todas" || ex.cat === pickerCategory;
      })
      .slice()
      .sort(function (a, b) {
        const catDiff = Builder.categoryRank(a.cat) - Builder.categoryRank(b.cat);
        if (catDiff !== 0) return catDiff;
        const phaseDiff = Builder.phaseRank(a.phase) - Builder.phaseRank(b.phase);
        if (phaseDiff !== 0) return phaseDiff;
        return b.minutes - a.minutes;
      });
  }

  function renderPicker() {
    const container = $("#exercise-picker");
    if (!container) return;

    const activeIds = sessionBlocks.map(function (block) { return block.ex.id; });
    const list = pickerList();
    const swapping = pendingSwapIndex !== null;
    const actionLabel = swapping ? "Usar este" : "Añadir";

    if (list.length === 0) {
      container.innerHTML = '<div class="panel"><p class="muted-text">No hay ejercicios para ese filtro en este espacio.</p></div>';
      return;
    }

    const groups = Builder.groupByCategory(list);
    container.innerHTML = groups
      .map(function (group) {
        const cards = group.items
          .map(function (ex) {
            const added = activeIds.indexOf(ex.id) !== -1;
            const thumb = ex.photo
              ? '<img src="' + escapeHtml(ex.photo) + '" alt="" width="72" height="54" loading="lazy" decoding="async">'
              : "";
            return (
              '<article class="picker-card' + (added ? " is-added" : "") + '">' +
                '<div class="picker-thumb">' + thumb + "</div>" +
                '<div class="picker-body">' +
                  '<div class="picker-meta-top">' +
                    '<span class="picker-cat">' + escapeHtml(ex.catLabel) + "</span>" +
                    '<span class="pill">' + ex.minutes + " min</span>" +
                  "</div>" +
                  "<h4>" + escapeHtml(ex.title) + "</h4>" +
                  '<p class="muted-text">' + escapeHtml(ex.focus) + "</p>" +
                  '<p class="muted-text picker-specs">' + escapeHtml(ex.minSpace) + " · " + escapeHtml(ex.material || "Sin material") + "</p>" +
                  '<div class="picker-meta-bottom">' +
                    '<span class="muted-text">' + escapeHtml(ex.spaceLabel) + "</span>" +
                    (added
                      ? '<span class="picker-added">Añadido</span>'
                      : '<button type="button" class="btn btn-secondary btn-sm" data-add-ex="' + escapeHtml(ex.id) + '" aria-label="' + escapeHtml(actionLabel) + ' ' + escapeHtml(ex.title) + (swapping ? ' como reemplazo' : ' a la sesión') + '">' + actionLabel + '</button>') +
                  "</div>" +
                "</div>" +
              "</article>"
            );
          })
          .join("");
        return (
          '<div class="picker-group">' +
            "<h3>" + escapeHtml(group.label) + "</h3>" +
            '<div class="picker-group-grid">' + cards + "</div>" +
          "</div>"
        );
      })
      .join("");
  }

  function addBlock(id) {
    const ex = Builder.byId(id);
    if (!ex) return;
    const exists = sessionBlocks.some(function (block) { return block.ex.id === id; });

    if (pendingSwapIndex !== null) {
      const target = sessionBlocks[pendingSwapIndex];
      if (!target) {
        pendingSwapIndex = null;
        addBlock(id);
        return;
      }
      if (exists) {
        playSound("warning");
        showToast("Ese bloque ya está en la sesión", "warning");
        return;
      }
      sessionBlocks[pendingSwapIndex] = { ex: ex };
      pendingSwapIndex = null;
      pickerCategoryBeforeSwap = null;
      sessionBlocks = Builder.orderBlocks(sessionBlocks);
      flashBlock(ex.id);
      renderSession();
      renderPicker();
      scrollToBlock(ex.id);
      playSound("swap");
      showToast("Bloque cambiado por " + ex.title);
      return;
    }

    if (exists) {
      playSound("warning");
      showToast("Ese bloque ya está en la sesión", "warning");
      return;
    }
    sessionBlocks.push({ ex: ex });
    sessionBlocks = Builder.orderBlocks(sessionBlocks);
    flashBlock(ex.id);
    renderSession();
    renderPicker();
    playSound("add");
    const total = Builder.sumMinutes(sessionBlocks);
    if (total > buildMinutes) {
      showToast("Añadido: " + total + " min. Te pasas del presupuesto");
    } else {
      showToast("Bloque añadido");
    }
  }

  function removeBlock(index) {
    if (index < 0 || index >= sessionBlocks.length) return;
    sessionBlocks.splice(index, 1);
    if (pendingSwapIndex !== null) {
      if (pendingSwapIndex === index) pendingSwapIndex = null;
      else if (pendingSwapIndex > index) pendingSwapIndex -= 1;
    }
    playSound("remove");
    renderSession();
    renderPicker();
  }

  function cancelSwap() {
    if (pendingSwapIndex === null) return;
    if (guideTimer) {
      clearTimeout(guideTimer);
      guideTimer = null;
    }
    pendingSwapIndex = null;
    if (pickerCategoryBeforeSwap !== null) {
      pickerCategory = pickerCategoryBeforeSwap;
      pickerCategoryBeforeSwap = null;
    }
    syncSetupUI();
    renderSession();
    renderPicker();
    playSound("cancel");
    showToast("Cambio cancelado");
  }

  function swapBlock(index) {
    const block = sessionBlocks[index];
    if (!block) return;
    const hasAlternatives = swapAlternatives(index).length > 0;

    const scrollToPicker = function () {
      const pickerSection = $(".picker-section");
      if (!pickerSection) return;
      const reduceMotion =
        global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;
      pickerSection.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    };

    // Sin reemplazo: se muestra el catálogo con el parpadeo rojo, pero el bloque
    // mantiene su botón "Cambiar" y la sesión no entra en estado de cambio.
    if (!hasAlternatives) {
      pickerCategory = swapPoolCategory(block);
      syncSetupUI();
      renderPicker();
      guidePicker(false);
      scrollToPicker();
      playSound("warning");
      showToast("Sin cambios disponibles para " + block.ex.title, "warning");
      return;
    }

    if (pendingSwapIndex === null) pickerCategoryBeforeSwap = pickerCategory;
    pendingSwapIndex = index;
    pickerCategory = swapPoolCategory(block);
    syncSetupUI();
    renderSession();
    renderPicker();
    guidePicker(true);
    scrollToPicker();

    const picker = $("#exercise-picker");
    if (picker) {
      const firstAction = picker.querySelector("[data-add-ex]");
      if (firstAction) firstAction.focus({ preventScroll: true });
    }
    playSound("tap");
    showToast("Elige un reemplazo para " + block.ex.title);
  }

  function logCatsForExercise(ex, target) {
    if (!ex || ex.phase !== "main") return target;
    const add = function (cat) {
      if (target.indexOf(cat) === -1) target.push(cat);
    };
    if (ex.cat === "control") {
      add("control");
      if (/pase|pared|recepci/i.test(String(ex.title || "") + " " + String(ex.summary || ""))) add("pases");
    } else if (ex.cat === "conduccion") {
      add("regate");
    } else if (ex.cat === "velocidad" || ex.cat === "fuerza" || ex.cat === "definicion") {
      add(ex.cat);
    }
    return target;
  }

  function builderLogCategories() {
    const cats = [];
    sessionBlocks.forEach(function (block) {
      logCatsForExercise(block.ex, cats);
    });
    if (cats.length === 0) cats.push("control");
    return cats;
  }

  function formatList(items) {
    if (!items || items.length === 0) return "";
    if (items.length === 1) return items[0];
    return items.slice(0, -1).join(", ") + " y " + items[items.length - 1];
  }

  function formatFocusFromCats(cats) {
    const labels = cats.map(function (cat) { return LOG_CATEGORY_LABELS[cat] || cat; });
    return formatList(labels) || "Entrenamiento";
  }

  function addSessionRecord(record) {
    const now = new Date();
    const entry = {
      focus: record.focus,
      intensity: String(record.intensity || 3),
      note: record.note || "",
      date: now.toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" }),
      iso: now.toISOString(),
      minutes: Number(record.minutes) || 0,
      cats: Array.isArray(record.cats) ? record.cats : [],
      improvements: Array.isArray(record.improvements) ? record.improvements : [],
      type: record.type || "log"
    };
    if (record.blocks) entry.blocks = record.blocks;
    if (typeof record.routeDay === "number") entry.routeDay = record.routeDay;
    if (record.routeKey) entry.routeKey = record.routeKey;
    state.sessions.push(entry);
    Storage.saveState(state);
    renderSessionHistory();
    updateProgressUI();
    return entry;
  }

  function saveBuiltSession() {
    if (sessionBlocks.length === 0) {
      playSound("warning");
      showToast("Añade al menos un bloque antes de guardar", "warning");
      return;
    }
    const total = Builder.sumMinutes(sessionBlocks);
    const titles = sessionBlocks.map(function (block) { return block.ex.title; });
    addSessionRecord({
      focus:
        "Sesión " + (buildSpace === "casa" ? "casa" : "cancha") +
        " · " + (Builder.PRIORITY_LABELS[buildPriority] || "Entrenamiento"),
      intensity: 3,
      note: sessionBlocks.length + " bloques · " + total + " min · " + titles.join(" · "),
      minutes: total,
      cats: builderLogCategories(),
      blocks: sessionBlocks.map(function (block) { return block.ex.id; }),
      type: "plan"
    });
    if (pendingSwapIndex !== null) {
      pendingSwapIndex = null;
      renderSession();
      renderPicker();
    }
    playSound("save");
    showToast("Sesión guardada con " + sessionBlocks.length + " bloques");
  }

  function openFinishSessionDialog() {
    if (sessionBlocks.length === 0) {
      playSound("warning");
      showToast("Añade al menos un bloque antes de finalizar", "warning");
      return;
    }
    const total = Builder.sumMinutes(sessionBlocks);
    openLogDialog({
      title: "Finalizar entrenamiento",
      summary: "Sesión de " + total + " min · " + sessionBlocks.length + " bloques · " + (buildSpace === "casa" ? "Casa" : "Cancha / parque"),
      focus: "Sesión " + (buildSpace === "casa" ? "casa" : "cancha") + " · " + (Builder.PRIORITY_LABELS[buildPriority] || "Entrenamiento"),
      minutes: total,
      cats: builderLogCategories(),
      blocks: sessionBlocks.map(function (block) { return block.ex.id; }),
      type: "session",
      onSaved: function () {
        sessionBlocks = [];
        pendingSwapIndex = null;
        renderSession();
        renderPicker();
      }
    });
  }

  function copyBuiltSession() {
    if (sessionBlocks.length === 0) {
      playSound("warning");
      showToast("Añade al menos un bloque antes de copiar", "warning");
      return;
    }
    const text = Builder.formatSessionAsText({
      space: buildSpace,
      budget: buildMinutes,
      total: Builder.sumMinutes(sessionBlocks),
      blocks: sessionBlocks
    });
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { playSound("copy"); showToast("Sesión copiada"); },
        function () { fallbackCopy(text, "Sesión copiada"); }
      );
    } else {
      fallbackCopy(text, "Sesión copiada");
    }
  }

  // =========================================================================
  // Plan Rendering & Clipboard
  // =========================================================================

  function renderPlan() {
    const copyBtn = $("#copy-plan-btn");
    const openBtn = $("#open-route-btn");
    const planOutput = $("#plan-output");
    const grid = planOutput ? planOutput.closest(".diagnostico-grid") : null;
    const saved = state.profileSaved === true;

    if (planOutput) planOutput.hidden = !saved;
    if (grid) grid.classList.toggle("is-empty", !saved);
    [copyBtn, openBtn].forEach(function (btn) {
      if (!btn) return;
      btn.hidden = !saved;
      btn.disabled = !saved;
    });

    if (!saved) {
      $("#plan-title").textContent = "Tu ruta aún no está lista";
      $("#plan-body").innerHTML =
        '<p class="muted-text">Completa tu perfil y contexto y pulsa «Generar ruta personalizada». Aquí verás tu plan semanal, el enfoque recomendado y los primeros ejercicios.</p>';
      return;
    }

    const route = Route.generateRoute(state.profile);
    const plan = Planner.generatePlan(state.profile, SKILLS_DATA);
    $("#plan-title").textContent = plan.title;

    const metaHtml = route.meta
      .map(function (item, idx) {
        return '<span class="pill ' + (idx === 0 ? "pill-accent" : "") + '">' + escapeHtml(item) + "</span>";
      })
      .join("");

    const daysHtml = route.days
      .map(function (day) {
        return (
          '<li class="plan-day-row">' +
            '<span class="plan-day-name">' + escapeHtml(day.label + " · " + day.weekday) + "</span>" +
            '<span class="plan-day-theme">' + escapeHtml(day.theme) + "</span>" +
            '<span class="pill">' + day.minutes + " min</span>" +
          "</li>"
        );
      })
      .join("");

    const drillsHtml = plan.recommendedDrills
      .map(function (d) {
        return "<li><strong>" + escapeHtml(d.title) + "</strong> (" + escapeHtml(d.meta) + "): " + escapeHtml(d.desc) + "</li>";
      })
      .join("");

    $("#plan-body").innerHTML =
      '<div class="plan-meta-row">' + metaHtml + "</div>" +
      '<div class="plan-block">' +
        "<h3>Enfoque técnico / táctico</h3>" +
        "<p>" + escapeHtml(plan.focusText) + "</p>" +
      "</div>" +
      '<div class="plan-block">' +
        "<h3>Tu semana (" + route.weeklyTotal + " min en total)</h3>" +
        '<ul class="plan-days-list">' + daysHtml + "</ul>" +
      "</div>" +
      '<div class="plan-block">' +
        "<h3>Estructura de tu sesión (" + escapeHtml(state.profile.minutos) + " min)</h3>" +
        "<p>" + escapeHtml(plan.timeBreakdown) + "</p>" +
        '<p class="muted-text">' + escapeHtml(plan.spaceTip) + "</p>" +
      "</div>" +
      '<div class="plan-block">' +
        "<h3>Primeros ejercicios recomendados</h3>" +
        "<ul>" + drillsHtml + "</ul>" +
      "</div>" +
      '<p class="muted-text"><strong>Consejo según tu objetivo:</strong> ' + escapeHtml(plan.contextAdvice) + "</p>" +
      '<div class="plan-cta-row">' +
        '<button type="button" class="btn btn-primary btn-sm" data-open-route="1">Abrir ruta semanal</button>' +
        '<a href="#estructura-sesion" class="btn btn-secondary btn-sm">Registrar entrenamiento</a>' +
      "</div>";
  }

  // =========================================================================
  // Ruta semanal: cuadro flotante con carga ligera
  // =========================================================================

  function openRouteDialog() {
    const dialog = $("#route-dialog");
    if (!dialog) return;
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    const title = $("#route-dialog-title");
    const subtitle = $("#route-dialog-subtitle");
    const body = $("#route-body");
    const footer = $("#route-footer");
    const closeBtn = $("#route-close-btn");

    if (title) title.textContent = "Preparando tu ruta…";
    if (subtitle) subtitle.textContent = "Organizando tus entrenamientos según tu perfil.";
    if (closeBtn) closeBtn.hidden = true;
    if (footer) footer.hidden = true;
    if (body) {
      body.innerHTML =
        '<div class="route-loading" role="status" aria-live="polite">' +
          '<span class="route-spinner" aria-hidden="true"></span>' +
          "<strong>Preparando tu entrenamiento…</strong>" +
          '<p class="muted-text">Adaptando los ejercicios a tu nivel, tiempo y espacio.</p>' +
        "</div>";
    }

    const reduceMotion =
      global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;

    clearTimeout(routeLoadingTimer);
    routeLoadingTimer = setTimeout(function () {
      routeLoadingTimer = null;
      currentRoute = Route.generateRoute(state.profile);
      renderRouteDialog(currentRoute);
    }, reduceMotion ? 60 : 850);
  }

  function renderRouteDialog(route) {
    const title = $("#route-dialog-title");
    const subtitle = $("#route-dialog-subtitle");
    const body = $("#route-body");
    const footer = $("#route-footer");
    const closeBtn = $("#route-close-btn");
    if (!body) return;

    if (title) title.textContent = route.title;
    if (subtitle) subtitle.textContent = route.objetivo;
    if (footer) footer.hidden = false;
    if (closeBtn) closeBtn.hidden = false;

    const metaHtml = route.meta
      .map(function (item, idx) {
        return '<span class="pill ' + (idx === 0 ? "pill-accent" : "") + '">' + escapeHtml(item) + "</span>";
      })
      .join("");

    const weekHtml = route.days
      .map(function (day) {
        const done = isRouteDayLogged(route, day.index);
        return (
          '<div class="route-week-day' + (done ? " is-done" : "") + '">' +
            '<span class="route-week-label">' + escapeHtml(day.weekday) + "</span>" +
            "<strong>" + escapeHtml(day.theme) + "</strong>" +
            '<span class="muted-text">' + day.minutes + " min · " + escapeHtml(day.intensity) + "</span>" +
            (done ? '<span class="route-done-tag">✓ Registrado</span>' : "") +
          "</div>"
        );
      })
      .join("");

    const daysHtml = route.days
      .map(function (day, idx) {
        const done = isRouteDayLogged(route, day.index);
        const exercisesHtml = day.blocks
          .map(function (block, exIdx) {
            const ex = block.ex;
            const stepsHtml = (ex.steps || [])
              .map(function (step) { return "<li>" + escapeHtml(step) + "</li>"; })
              .join("");
            return (
              '<li class="route-exercise">' +
                '<details' + (idx === 0 && exIdx === 0 ? " open" : "") + ">" +
                  "<summary>" +
                    '<span class="route-ex-num">' + String(exIdx + 1).padStart(2, "0") + "</span>" +
                    '<strong>' + escapeHtml(ex.title) + "</strong>" +
                    '<span class="pill">' + ex.minutes + " min</span>" +
                  "</summary>" +
                  '<div class="route-ex-body">' +
                    (ex.summary ? '<p class="muted-text">' + escapeHtml(ex.summary) + "</p>" : "") +
                    (ex.minSpace || ex.material
                      ? '<p class="muted-text">Espacio: ' + escapeHtml(ex.minSpace || "—") + " · Material: " + escapeHtml(ex.material || "Sin material") + "</p>"
                      : "") +
                    '<ol class="route-ex-steps">' + stepsHtml + "</ol>" +
                    (ex.focus ? '<p class="route-ex-focus"><strong>Clave:</strong> ' + escapeHtml(ex.focus) + "</p>" : "") +
                    '<a class="route-ex-link" href="' + escapeHtml(route.categoryRoute) + '">Ver capacidad en el catálogo</a>' +
                  "</div>" +
                "</details>" +
              "</li>"
            );
          })
          .join("");

        return (
          '<li class="route-day">' +
            "<details" + (idx === 0 ? " open" : "") + ">" +
              "<summary>" +
                '<span class="route-day-kicker">' + escapeHtml(day.label) + " · " + escapeHtml(day.weekday) + "</span>" +
                "<strong>" + escapeHtml(day.theme) + "</strong>" +
                '<span class="route-day-meta"><span class="pill">' + day.minutes + " min</span>" +
                  (done ? '<span class="route-done-tag">✓ Registrado</span>' : "") +
                "</span>" +
              "</summary>" +
              '<div class="route-day-body">' +
                '<p class="muted-text">' + escapeHtml(day.focus) + " Intensidad " + escapeHtml(day.intensity) + ".</p>" +
                '<p class="route-day-goal"><strong>Meta del día:</strong> completar ' + day.blocks.length + " bloques con técnica limpia y registrar cómo te sentiste.</p>" +
                '<ol class="route-ex-list">' + exercisesHtml + "</ol>" +
                '<div class="route-day-actions">' +
                  (done
                    ? '<span class="route-done-tag">✓ Día registrado en tu progreso</span>'
                    : '<button type="button" class="btn btn-primary btn-sm" data-complete-day="' + day.index + '">✓ Completar día</button>') +
                "</div>" +
              "</div>" +
            "</details>" +
          "</li>"
        );
      })
      .join("");

    const materialHtml = route.material
      .map(function (item) { return '<span class="pill">' + escapeHtml(item) + "</span>"; })
      .join("");

    const progressionHtml = route.progression
      .map(function (tip) { return "<li>" + escapeHtml(tip) + "</li>"; })
      .join("");

    body.innerHTML =
      '<div class="plan-meta-row">' + metaHtml + "</div>" +
      '<div class="route-summary-grid">' +
        '<div class="route-stat"><span class="route-stat-value">' + route.dayCount + '</span><span class="route-stat-label">días / semana</span></div>' +
        '<div class="route-stat"><span class="route-stat-value">' + route.minutes + '</span><span class="route-stat-label">min / sesión</span></div>' +
        '<div class="route-stat"><span class="route-stat-value">' + route.weeklyTotal + '</span><span class="route-stat-label">min / semana</span></div>' +
      "</div>" +
      '<section class="route-section">' +
        "<h3>Tu objetivo</h3>" +
        "<p>" + escapeHtml(route.objetivo) + "</p>" +
        '<p class="muted-text">' + escapeHtml(route.contextAdvice) + "</p>" +
      "</section>" +
      '<section class="route-section">' +
        "<h3>Material necesario</h3>" +
        '<div class="plan-meta-row">' + materialHtml + "</div>" +
      "</section>" +
      '<section class="route-section">' +
        "<h3>Distribución semanal</h3>" +
        '<div class="route-week-grid">' + weekHtml + "</div>" +
      "</section>" +
      '<section class="route-section">' +
        "<h3>Tu semana de entrenamiento</h3>" +
        '<ol class="route-day-list">' + daysHtml + "</ol>" +
      "</section>" +
      '<section class="route-section">' +
        "<h3>Recomendación de progreso</h3>" +
        "<ul>" + progressionHtml + "</ul>" +
        '<p class="muted-text">' + escapeHtml(route.spaceTip) + "</p>" +
      "</section>";
  }

  function closeRouteDialog() {
    const dialog = $("#route-dialog");
    if (!dialog) return;
    clearTimeout(routeLoadingTimer);
    routeLoadingTimer = null;
    if (typeof dialog.close === "function") {
      if (dialog.open) dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
  }

  function isRouteDayLogged(route, dayIndex) {
    return state.sessions.some(function (s) {
      return s.routeDay === dayIndex && s.routeKey === route.key;
    });
  }

  function copyCurrentRoute() {
    if (state.profileSaved !== true) return;
    const route = currentRoute || Route.generateRoute(state.profile);
    copyText(
      Route.formatRouteAsText(route),
      "Ruta semanal copiada",
      "Ruta semanal copiada"
    );
  }

  function copyText(text, successMessage, fallbackMessage) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { playSound("copy"); showToast(successMessage); },
        function () { fallbackCopy(text, fallbackMessage); }
      );
    } else {
      fallbackCopy(text, fallbackMessage);
    }
  }

  function copyPlanToClipboard() {
    if (state.profileSaved !== true) return;
    const route = Route.generateRoute(state.profile);
    copyText(Route.formatRouteAsText(route), "Ruta semanal copiada", "Ruta semanal copiada");
  }

  function fallbackCopy(text, successMessage) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "absolute";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand("copy");
      playSound("copy");
      showToast(successMessage || "Resumen copiado");
    } catch (_) {
      playSound("warning");
      showToast("No se pudo copiar automáticamente", "warning");
    }
    document.body.removeChild(textarea);
  }

  // =========================================================================
  // Skills Rendering & Drill Progress
  // =========================================================================

  const CATEGORY_LABELS = {
    principales: "Núcleo técnico",
    secundarias: "Físico y lectura",
    complementos: "Soporte y hábitos"
  };

  function getCardProgressCount(skill, level) {
    const levelData = skill.levels[level] || skill.levels.principiante;
    const doneCount = levelData.drills.filter(function (d) {
      return state.completedDrills.includes(d.id);
    }).length;
    return { done: doneCount, total: levelData.drills.length };
  }

  function renderSkillCategory(category, containerId, spaceFilter) {
    const container = $(containerId);
    if (!container) return;

    const level = state.profile.nivel;
    const filteredSkills = SKILLS_DATA.filter(function (skill) {
      if (skill.category !== category) return false;
      if (!spaceFilter || spaceFilter === "todos") return true;
      return skill.spaces.includes(spaceFilter);
    });

    if (filteredSkills.length === 0) {
      container.innerHTML = '<div class="panel"><p class="muted-text">No hay capacidades filtradas para ese espacio en esta categoría.</p></div>';
      return;
    }

    container.innerHTML = filteredSkills
      .map(function (skill, idx) {
        const imgMeta = CATEGORY_IMAGES[skill.category] || CATEGORY_IMAGES.principales;
        const progress = getCardProgressCount(skill, level);
        const optionalHtml = skill.optional
          ? '<span class="optional-badge">Opcional</span>'
          : "";

        return (
          '<article class="bento-card will-animate" style="--stagger:' + idx + ';" id="skill-' + escapeHtml(skill.id) + '">' +
            '<figure class="bento-media">' +
              '<img src="' + imgMeta.src + '" alt="' + escapeHtml(imgMeta.alt) + '" width="400" height="250" loading="lazy" decoding="async">' +
            "</figure>" +
            '<div class="bento-card-content">' +
              "<div>" +
                '<div class="bento-meta-top">' +
                  '<span class="skill-code">' + escapeHtml(skill.id + " · " + (CATEGORY_LABELS[skill.category] || "")) + "</span>" +
                  optionalHtml +
                "</div>" +
                "<h2>" + escapeHtml(skill.title) + "</h2>" +
                '<p class="bento-desc">' + escapeHtml(skill.subtitle) + "</p>" +
              "</div>" +
              '<div class="bento-footer">' +
                '<span class="pill pill-accent" data-skill-progress="' + escapeHtml(skill.id) + '">' + progress.done + " / " + progress.total + " completados</span>" +
                '<button type="button" class="btn btn-secondary btn-sm" data-open-skill="' + escapeHtml(skill.id) + '">' +
                  "Ver más detalles" +
                "</button>" +
              "</div>" +
            "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  function observeBentoCards() {
    const cards = $$(".bento-card.will-animate");
    if (cards.length === 0) return;

    const prefersReduced = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !("IntersectionObserver" in global)) {
      cards.forEach(function (card) { card.classList.add("is-visible"); });
      return;
    }

    if (bentoObserver) {
      bentoObserver.disconnect();
    }

    bentoObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          bentoObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });

    cards.forEach(function (card) {
      bentoObserver.observe(card);
    });
  }

  function renderAllSkills() {
    renderSkillCategory("principales", "#skills-principales-list", currentSpaceFilter.principales);
    renderSkillCategory("secundarias", "#skills-secundarias-list", currentSpaceFilter.secundarias);
    renderSkillCategory("complementos", "#skills-complementos-list", "todos");
    observeBentoCards();
    if (activeDrawerSkillId) {
      renderDrawerContent(activeDrawerSkillId);
    }
  }

  function renderDrawerContent(skillId) {
    const skill = SKILLS_DATA.find(function (s) { return s.id === skillId; });
    if (!skill) return;

    const level = state.profile.nivel;
    const levelData = skill.levels[level] || skill.levels.principiante;
    const spacePills = skill.spaces
      .map(function (sp) {
        return '<span class="pill">' + escapeHtml(SPACE_LABELS[sp] || sp) + "</span>";
      })
      .join("");

    const drillsHtml = levelData.drills
      .map(function (drill) {
        const isDone = state.completedDrills.includes(drill.id);
        return (
          '<label class="drill-item ' + (isDone ? "is-done" : "") + '">' +
            '<input type="checkbox" class="drill-checkbox" data-drill-id="' + escapeHtml(drill.id) + '" data-skill-id="' + escapeHtml(skill.id) + '" ' + (isDone ? "checked" : "") + ">" +
            '<span class="drill-content">' +
              '<span class="drill-title">' + escapeHtml(drill.title) + "</span>" +
              '<div class="drill-meta">' + escapeHtml(drill.meta) + "</div>" +
              '<p class="drill-desc">' + escapeHtml(drill.desc) + "</p>" +
            "</span>" +
          "</label>"
        );
      })
      .join("");

    $("#drawer-code").textContent = skill.id + " · " + (CATEGORY_LABELS[skill.category] || "");
    $("#drawer-title").textContent = skill.title;
    $("#drawer-subtitle").textContent = skill.subtitle;
    $("#drawer-body").innerHTML =
      '<div class="plan-meta-row">' + spacePills + "</div>" +
      '<div class="skill-focus-box"><strong>Clave (' + (level === "conocedor" ? "Conocedor" : "Principiante") + "):</strong> " + escapeHtml(levelData.focus) + "</div>" +
      '<div class="drills-list">' + drillsHtml + "</div>";
  }

  function openSkillDrawer(skillId) {
    const dialog = $("#skill-detail-dialog");
    if (!dialog) return;
    activeDrawerSkillId = skillId;
    renderDrawerContent(skillId);
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  function closeSkillDrawer() {
    const dialog = $("#skill-detail-dialog");
    if (!dialog) return;
    activeDrawerSkillId = null;
    if (typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
  }

  function getTotalDrillsForCurrentLevel() {
    const level = state.profile.nivel;
    const ids = [];
    SKILLS_DATA.forEach(function (skill) {
      const levelData = skill.levels[level] || skill.levels.principiante;
      levelData.drills.forEach(function (d) {
        ids.push(d.id);
      });
    });
    return ids;
  }

  function sessionDate(session) {
    if (session.iso) {
      const d = new Date(session.iso);
      if (!isNaN(d.getTime())) return d;
    }
    if (session.date) {
      const parsed = new Date(session.date);
      if (!isNaN(parsed.getTime())) return parsed;
    }
    return null;
  }

  function startOfWeek(date) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const day = d.getDay();
    const diff = (day + 6) % 7; // lunes = 0
    d.setDate(d.getDate() - diff);
    return d;
  }

  function sessionMinutes(session) {
    if (Number(session.minutes) > 0) return Number(session.minutes);
    return 0;
  }

  function updateProgressUI() {
    const levelDrillIds = getTotalDrillsForCurrentLevel();
    const completedInLevel = levelDrillIds.filter(function (id) {
      return state.completedDrills.includes(id);
    }).length;
    const total = levelDrillIds.length;
    const pct = total > 0 ? Math.round((completedInLevel / total) * 100) : 0;

    const progressText = $("#global-progress-text");
    if (progressText) progressText.textContent = completedInLevel + " / " + total + " ejercicios (" + pct + "%)";
    const progressFill = $("#global-progress-fill");
    if (progressFill) progressFill.style.width = pct + "%";
    const progressBar = $("#global-progress-bar");
    if (progressBar) progressBar.setAttribute("aria-valuenow", String(pct));
    const sessionsBadge = $("#sessions-count-badge");
    if (sessionsBadge) sessionsBadge.textContent = state.sessions.length + (state.sessions.length === 1 ? " sesión" : " sesiones");

    const breakdown = $("#progress-breakdown-text");
    if (breakdown) {
      breakdown.textContent =
        "Ejercicios completados en modo " +
        (state.profile.nivel === "conocedor" ? "Conocedor" : "Principiante") +
        ": " + completedInLevel + " de " + total + " · Entrenamientos registrados: " + state.sessions.length;
    }

    renderProgressDashboard();
  }

  function renderProgressDashboard() {
    const container = $("#progress-dashboard");
    if (!container) return;

    const now = new Date();
    const weekStart = startOfWeek(now);
    const weekEnd = new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000);
    const weekSessions = state.sessions.filter(function (s) {
      const d = sessionDate(s);
      return d && d >= weekStart && d < weekEnd;
    });
    const weekMinutes = weekSessions.reduce(function (sum, s) { return sum + sessionMinutes(s); }, 0);
    const goal = Math.max(1, Number(state.profile.dias) || 3);
    const doneCount = weekSessions.length;
    const pct = Math.min(100, Math.round((doneCount / goal) * 100));
    const message = doneCount === 0
      ? "Aún no registras entrenamientos esta semana. ¡Empieza hoy!"
      : doneCount >= goal
        ? "¡Objetivo semanal cumplido! Mantén el ritmo."
        : "Te " + (goal - doneCount === 1 ? "falta 1 entrenamiento" : "faltan " + (goal - doneCount) + " entrenamientos") + " para cumplir tu meta.";

    const dayLetters = ["L", "M", "X", "J", "V", "S", "D"];
    const weekStrip = dayLetters
      .map(function (letter, i) {
        const dayDate = new Date(weekStart.getTime() + i * 24 * 60 * 60 * 1000);
        const done = weekSessions.some(function (s) {
          const d = sessionDate(s);
          return d && d.getFullYear() === dayDate.getFullYear() && d.getMonth() === dayDate.getMonth() && d.getDate() === dayDate.getDate();
        });
        const isToday = dayDate.getFullYear() === now.getFullYear() && dayDate.getMonth() === now.getMonth() && dayDate.getDate() === now.getDate();
        return (
          '<li class="week-day' + (done ? " is-done" : "") + (isToday ? " is-today" : "") + '">' +
            '<span class="week-day-letter">' + letter + "</span>" +
            '<span class="week-day-dot" aria-hidden="true">' + (done ? "✓" : "·") + "</span>" +
            '<span class="visually-hidden">' + (done ? "Entrenado" : "Sin registrar") + "</span>" +
          "</li>"
        );
      })
      .join("");

    const catCounts = {};
    state.sessions.forEach(function (s) {
      (s.cats || []).forEach(function (cat) {
        catCounts[cat] = (catCounts[cat] || 0) + 1;
      });
    });
    const catRows = Object.keys(catCounts)
      .map(function (cat) { return { cat: cat, count: catCounts[cat] }; })
      .sort(function (a, b) { return b.count - a.count; })
      .slice(0, 5);
    const maxCat = catRows.length > 0 ? catRows[0].count : 1;
    const catsHtml = catRows.length === 0
      ? '<p class="muted-text">Registra entrenamientos para ver qué capacidades trabajas más.</p>'
      : catRows.map(function (row) {
          return (
            '<li class="cat-bar-row">' +
              '<span class="cat-bar-label">' + escapeHtml(LOG_CATEGORY_LABELS[row.cat] || row.cat) + "</span>" +
              '<span class="cat-bar-track"><span class="cat-bar-fill" style="width:' + Math.round((row.count / maxCat) * 100) + '%"></span></span>' +
              '<span class="cat-bar-count">' + row.count + (row.count === 1 ? " sesión" : " sesiones") + "</span>" +
            "</li>"
          );
        }).join("");

    container.innerHTML =
      '<article class="panel progress-card progress-card-week">' +
        '<div class="progress-week-head">' +
          "<div>" +
            '<h2>Tu progreso semanal</h2>' +
            '<p class="muted-text">' + escapeHtml(message) + "</p>" +
          "</div>" +
          '<span class="pill pill-accent">' + pct + "% de la meta</span>" +
        "</div>" +
        '<div class="progress-stats">' +
          '<div class="progress-stat"><strong>' + doneCount + " de " + goal + '</strong><span>entrenamientos</span></div>' +
          '<div class="progress-stat"><strong>' + weekMinutes + ' min</strong><span>esta semana</span></div>' +
          '<div class="progress-stat"><strong>' + state.sessions.length + '</strong><span>en total</span></div>' +
        "</div>" +
        '<div class="progress-track" role="progressbar" aria-label="Meta semanal de entrenamientos" aria-valuemin="0" aria-valuemax="' + goal + '" aria-valuenow="' + Math.min(doneCount, goal) + '">' +
          '<span class="progress-track-fill" style="width:' + pct + '%"></span>' +
        "</div>" +
        '<ol class="week-strip" aria-label="Días de la semana">' + weekStrip + "</ol>" +
      "</article>" +
      '<article class="panel progress-card progress-card-cats">' +
        "<h2>Capacidades más entrenadas</h2>" +
        (catRows.length === 0
          ? '<p class="muted-text">Registra entrenamientos para ver qué capacidades trabajas más.</p>'
          : '<ul class="cat-bars">' + catsHtml + "</ul>") +
      "</article>";
  }

  // =========================================================================
  // Session History & Gear
  // =========================================================================

  function renderSessionHistory() {
    const list = $("#session-history-list");
    if (!list) return;

    if (state.sessions.length === 0) {
      list.innerHTML = '<li class="history-item muted-text">Aún no registras entrenamientos. Completa tu primer día de ruta o guarda una sesión para verlo aquí.</li>';
      return;
    }

    list.innerHTML = state.sessions
      .map(function (s, idx) { return { s: s, idx: idx }; })
      .reverse()
      .map(function (pair) {
        const s = pair.s;
        const intensityNum = Math.min(5, Math.max(1, Number(s.intensity) || 3));
        const intensityKey = String(intensityNum);
        const intensityLabel = INTENSITY_LABELS[intensityKey] || "Moderada";
        const face = INTENSITY_FACES[intensityKey] || "";
        const cats = (s.cats || [])
          .map(function (cat) { return '<span class="pill pill-small">' + escapeHtml(LOG_CATEGORY_LABELS[cat] || cat) + "</span>"; })
          .join("");
        const improvements = (s.improvements || [])
          .map(function (item) { return '<span class="pill pill-small pill-improve">' + escapeHtml(LOG_IMPROVEMENT_LABELS[item] || item) + "</span>"; })
          .join("");
        const focusLabel = s.focus || "Entrenamiento";
        return (
          '<li class="history-item">' +
            '<div class="history-top">' +
              '<span class="history-focus">' + escapeHtml(focusLabel) + "</span>" +
              '<span class="history-actions">' +
                '<span class="pill">' +
                  (s.minutes ? escapeHtml(s.minutes) + " min · " : "") +
                  '<span class="pill-face" aria-hidden="true">' + face + "</span> " +
                  "Intensidad " + intensityNum + "/5 " + escapeHtml(intensityLabel) +
                "</span>" +
                '<button type="button" class="history-action-btn" data-edit-session="' + pair.idx + '" aria-label="Editar registro: ' + escapeHtml(focusLabel) + '" title="Editar registro">' +
                  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>' +
                "</button>" +
                '<button type="button" class="history-action-btn history-delete" data-delete-session="' + pair.idx + '" aria-label="Eliminar registro: ' + escapeHtml(focusLabel) + '" title="Eliminar registro">' +
                  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>' +
                "</button>" +
              "</span>" +
            "</div>" +
            (cats ? '<div class="history-cats">' + cats + "</div>" : "") +
            (improvements ? '<div class="history-cats history-improvements"><span class="history-improve-label">A mejorar:</span>' + improvements + "</div>" : "") +
            '<div class="muted-text">' + escapeHtml(s.date || "Sin fecha") + (s.note ? " · " + escapeHtml(s.note) : "") + "</div>" +
          "</li>"
        );
      })
      .join("");
  }

  function renderGear() {
    const grid = $("#gear-grid");
    if (!grid) return;
    grid.innerHTML = GEAR_RECOMMENDATIONS
      .map(function (item) {
        return (
          '<div class="gear-card">' +
            "<div>" +
              '<span class="pill">' + escapeHtml(item.tag) + "</span>" +
              "<h3>" + escapeHtml(item.name) + "</h3>" +
              "<p>" + escapeHtml(item.use) + "</p>" +
            "</div>" +
            '<a class="gear-link" href="' + escapeHtml(item.href) + '">Ver estructura de sesión</a>' +
          "</div>"
        );
      })
      .join("");
  }

  // =========================================================================
  // Quick Log Dialog (completar día / finalizar sesión) y Datos
  // =========================================================================

  function renderChipSet(selector, attr, items) {
    const el = $(selector);
    if (!el) return;
    el.innerHTML = items.map(function (item) {
      return '<button type="button" class="goal-chip" ' + attr + '="' + escapeHtml(item.value) + '" aria-pressed="false">' + item.html + "</button>";
    }).join("");
  }

  function renderLogChipGroups() {
    const catItems = LOG_CATEGORIES.map(function (cat) {
      return { value: cat.id, html: escapeHtml(cat.label) };
    });
    const improveItems = LOG_IMPROVEMENTS.map(function (item) {
      return { value: item.id, html: escapeHtml(item.label) };
    });
    const durationItems = LOG_DURATION_PRESETS.map(function (mins) {
      return { value: String(mins), html: mins + " min" };
    });
    durationItems.push({ value: "custom", html: "Otro" });
    const intensityItems = ["1", "2", "3", "4", "5"].map(function (value) {
      return {
        value: value,
        html: '<span class="chip-face" aria-hidden="true">' + INTENSITY_FACES[value] + "</span><span>" + value + " " + escapeHtml(INTENSITY_LABELS[value]) + "</span>"
      };
    });

    renderChipSet("#log-categories", "data-log-cat", catItems);
    renderChipSet("#log-durations", "data-log-minutes", durationItems);
    renderChipSet("#log-intensities", "data-log-intensity", intensityItems);
    renderChipSet("#log-improvements", "data-log-improve", improveItems);
    renderChipSet("#log-dialog-intensity", "data-dialog-intensity", intensityItems);
    renderChipSet("#log-dialog-improvements", "data-dialog-improve", improveItems);
    renderChipSet("#edit-categories", "data-edit-cat", catItems);
    renderChipSet("#edit-durations", "data-edit-minutes", durationItems);
    renderChipSet("#edit-intensities", "data-edit-intensity", intensityItems);
    renderChipSet("#edit-improvements", "data-edit-improve", improveItems);
  }

  function toggleInList(list, value) {
    const pos = list.indexOf(value);
    if (pos === -1) list.push(value);
    else list.splice(pos, 1);
  }

  function parseMinutes(raw) {
    const text = String(raw == null ? "" : raw).trim();
    if (!/^\d+$/.test(text)) return null;
    const n = Number(text);
    return n >= 1 && n <= 300 ? n : null;
  }

  function resolveQuickLogMinutes() {
    if (selectedLogMinutes === "custom") {
      const input = $("#log-custom-minutes");
      return parseMinutes(input ? input.value : "");
    }
    return Number(selectedLogMinutes) > 0 ? Number(selectedLogMinutes) : null;
  }

  function updateLogSummaryPreview() {
    const preview = $("#log-summary-preview");
    if (!preview) return;
    if (selectedLogCats.length === 0) {
      preview.textContent = "Elige una o más capacidades para ver el resumen de tu registro.";
      return;
    }
    const mins = resolveQuickLogMinutes();
    const parts = [
      formatFocusFromCats(selectedLogCats),
      mins ? mins + " min" : "duración pendiente",
      "Intensidad " + selectedLogIntensity + "/5 (" + INTENSITY_LABELS[String(selectedLogIntensity)] + ")"
    ];
    if (selectedLogImprovements.length > 0) {
      parts.push("A mejorar: " + formatList(selectedLogImprovements.map(function (id) { return LOG_IMPROVEMENT_LABELS[id] || id; })));
    }
    preview.textContent = "Se guardará: " + parts.join(" · ");
  }

  function syncQuickLogUI() {
    $$("[data-log-cat]").forEach(function (btn) {
      const active = selectedLogCats.indexOf(btn.dataset.logCat) !== -1;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    $$("[data-log-minutes]").forEach(function (btn) {
      const active = String(btn.dataset.logMinutes) === String(selectedLogMinutes);
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    const customWrap = $("#log-custom-minutes-wrap");
    if (customWrap) customWrap.hidden = selectedLogMinutes !== "custom";
    $$("#log-intensities [data-log-intensity]").forEach(function (btn) {
      const active = Number(btn.dataset.logIntensity) === selectedLogIntensity;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    $$("#log-improvements [data-log-improve]").forEach(function (btn) {
      const active = selectedLogImprovements.indexOf(btn.dataset.logImprove) !== -1;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    updateLogSummaryPreview();
  }

  function syncDialogIntensityUI() {
    $$("#log-dialog-intensity [data-dialog-intensity]").forEach(function (btn) {
      const active = Number(btn.dataset.dialogIntensity) === dialogLogIntensity;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    $$("#log-dialog-improvements [data-dialog-improve]").forEach(function (btn) {
      const active = dialogLogImprovements.indexOf(btn.dataset.dialogImprove) !== -1;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function openLogDialog(config) {
    const dialog = $("#log-dialog");
    if (!dialog || !config) return;
    pendingLog = config;
    dialogLogIntensity = 3;
    dialogLogImprovements = Array.isArray(config.improvements) ? config.improvements.slice() : [];
    const title = $("#log-dialog-title");
    const summary = $("#log-dialog-summary");
    const note = $("#log-dialog-note");
    const kicker = dialog.querySelector(".route-kicker");
    if (title) title.textContent = config.title || "¿Cómo te fue?";
    if (summary) summary.textContent = config.summary || "";
    if (note) note.value = "";
    if (kicker) kicker.textContent = "Registrar entrenamiento";
    syncDialogIntensityUI();
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  function closeLogDialog() {
    const dialog = $("#log-dialog");
    if (!dialog) return;
    pendingLog = null;
    if (typeof dialog.close === "function") {
      if (dialog.open) dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
  }

  function saveLogDialog() {
    if (!pendingLog) return;
    const noteInput = $("#log-dialog-note");
    const config = pendingLog;
    const record = {
      focus: config.focus,
      minutes: config.minutes,
      cats: config.cats,
      improvements: dialogLogImprovements.slice(),
      intensity: dialogLogIntensity,
      note: noteInput ? noteInput.value.trim() : "",
      type: config.type || "log"
    };
    if (typeof config.routeDay === "number") {
      record.routeDay = config.routeDay;
      record.routeKey = config.routeKey;
    }
    if (config.blocks) record.blocks = config.blocks;
    addSessionRecord(record);
    if (typeof config.onSaved === "function") config.onSaved();
    closeLogDialog();
    playSound("save");
    showToast("Entrenamiento guardado: " + config.focus);
    if (currentRoute && typeof config.routeDay === "number") {
      renderRouteDialog(currentRoute);
    }
  }

  function syncEditUI() {
    $$("#edit-categories [data-edit-cat]").forEach(function (btn) {
      const active = editCats.indexOf(btn.dataset.editCat) !== -1;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    $$("#edit-durations [data-edit-minutes]").forEach(function (btn) {
      const active = String(btn.dataset.editMinutes) === String(editMinutes);
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    const customWrap = $("#edit-custom-minutes-wrap");
    if (customWrap) customWrap.hidden = editMinutes !== "custom";
    $$("#edit-intensities [data-edit-intensity]").forEach(function (btn) {
      const active = Number(btn.dataset.editIntensity) === editIntensity;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    $$("#edit-improvements [data-edit-improve]").forEach(function (btn) {
      const active = editImprovements.indexOf(btn.dataset.editImprove) !== -1;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function resolveEditMinutes() {
    if (editMinutes === "custom") {
      const input = $("#edit-custom-minutes");
      return parseMinutes(input ? input.value : "");
    }
    return Number(editMinutes) > 0 ? Number(editMinutes) : null;
  }

  function openEditDialog(index) {
    const session = state.sessions[index];
    const dialog = $("#edit-dialog");
    if (!session || !dialog) return;
    editingIndex = index;
    editCats = (Array.isArray(session.cats) ? session.cats : [])
      .map(function (cat) { return cat === "conduccion" ? "regate" : cat; })
      .filter(function (cat, i, arr) { return arr.indexOf(cat) === i && LOG_CATEGORY_LABELS[cat]; });
    const mins = Number(session.minutes);
    const customInput = $("#edit-custom-minutes");
    if (mins > 0 && LOG_DURATION_PRESETS.indexOf(mins) === -1) {
      editMinutes = "custom";
      if (customInput) customInput.value = String(mins);
    } else if (mins > 0) {
      editMinutes = mins;
      if (customInput) customInput.value = "";
    } else {
      editMinutes = 45;
      if (customInput) customInput.value = "";
    }
    editIntensity = Math.min(5, Math.max(1, Number(session.intensity) || 3));
    editImprovements = (Array.isArray(session.improvements) ? session.improvements : [])
      .filter(function (id, i, arr) { return arr.indexOf(id) === i && LOG_IMPROVEMENT_LABELS[id]; });
    const note = $("#edit-note");
    if (note) note.value = session.note || "";
    const summary = $("#edit-dialog-summary");
    if (summary) summary.textContent = (session.date ? session.date + " · " : "") + (session.focus || "Entrenamiento");
    const catError = $("#edit-cat-error");
    if (catError) catError.hidden = true;
    const minutesError = $("#edit-minutes-error");
    if (minutesError) minutesError.hidden = true;
    if (customInput) customInput.removeAttribute("aria-invalid");
    syncEditUI();
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  function closeEditDialog() {
    const dialog = $("#edit-dialog");
    if (!dialog) return;
    editingIndex = null;
    if (typeof dialog.close === "function") {
      if (dialog.open) dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
  }

  function saveEditDialog() {
    const session = state.sessions[editingIndex];
    if (!session) return;
    const catError = $("#edit-cat-error");
    const minutesError = $("#edit-minutes-error");
    let invalid = false;
    if (editCats.length === 0) {
      if (catError) catError.hidden = false;
      invalid = true;
    } else if (catError) {
      catError.hidden = true;
    }
    const minutes = resolveEditMinutes();
    if (!minutes) {
      if (minutesError) minutesError.hidden = false;
      const customInput = $("#edit-custom-minutes");
      if (customInput) customInput.setAttribute("aria-invalid", "true");
      invalid = true;
    } else if (minutesError) {
      minutesError.hidden = true;
    }
    if (invalid) {
      playSound("warning");
      if (editCats.length === 0) {
        const firstCat = $("#edit-categories [data-edit-cat]");
        if (firstCat) firstCat.focus();
      } else {
        const customInput = $("#edit-custom-minutes");
        if (customInput) customInput.focus();
      }
      return;
    }
    const note = $("#edit-note");
    session.cats = editCats.slice();
    session.minutes = minutes;
    session.intensity = String(editIntensity);
    session.improvements = editImprovements.slice();
    session.note = note ? note.value.trim() : "";
    if (!session.focus || session.type === "external" || session.type === "log") {
      session.focus = formatFocusFromCats(session.cats);
    }
    Storage.saveState(state);
    closeEditDialog();
    renderSessionHistory();
    updateProgressUI();
    playSound("save");
    showToast("Registro actualizado");
  }

  function completeRouteDay(dayIndex) {
    const route = currentRoute || Route.generateRoute(state.profile);
    const day = route.days[dayIndex];
    if (!day) return;
    if (isRouteDayLogged(route, day.index)) {
      showToast("Este día ya está registrado");
      return;
    }
    openLogDialog({
      title: day.label + " · " + day.theme,
      summary: day.minutes + " min · Intensidad " + day.intensity + " · " + day.blocks.length + " ejercicios",
      focus: day.label + " · " + day.theme,
      minutes: day.minutes,
      cats: day.cats,
      type: "route",
      routeDay: day.index,
      routeKey: route.key
    });
  }

  function exportProgress() {
    const payload = {
      app: "CampoBase",
      version: 1,
      exportedAt: new Date().toISOString(),
      state: state
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "campobase-progreso.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    playSound("copy");
    showToast("Progreso exportado");
  }

  function importProgress(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      try {
        const parsed = JSON.parse(String(reader.result));
        const incoming = parsed && parsed.state ? parsed.state : parsed;
        if (!incoming || typeof incoming !== "object" || !incoming.profile || typeof incoming.profile !== "object") {
          throw new Error("invalid");
        }
        const next = {
          profile: Object.assign({}, Storage.loadState().profile, incoming.profile),
          completedDrills: Array.isArray(incoming.completedDrills) ? incoming.completedDrills : [],
          sessions: Array.isArray(incoming.sessions) ? incoming.sessions : [],
          profileSaved: incoming.profileSaved === true
        };
        Storage.saveState(next);
        showToast("Progreso importado. Recargando…");
        setTimeout(function () { global.location.reload(); }, 500);
      } catch (_) {
        playSound("warning");
        showToast("El archivo no es una copia válida de CampoBase", "warning");
      }
    };
    reader.readAsText(file);
  }

  // =========================================================================
  // Event Listeners
  // =========================================================================

  function bindEvents() {
    global.addEventListener("hashchange", renderRoute);

    // Theme toggle in header
    const themeToggle = $("#theme-toggle");
    if (themeToggle) {
      themeToggle.addEventListener("click", function () {
        const next = getTheme() === "dark" ? "light" : "dark";
        setTheme(next);
        playSound("tap");
        showToast(next === "dark" ? "Modo oscuro activado" : "Modo claro activado");
      });
    }

    // Session builder: setup chips, generate, save, clear
    const setupForm = $("#session-setup");
    if (setupForm) {
      setupForm.addEventListener("click", function (e) {
        const spaceChip = e.target.closest("[data-build-space]");
        if (spaceChip) {
          buildSpace = spaceChip.dataset.buildSpace;
          syncSetupUI();
          generateSession(false);
          playSound("tap");
          return;
        }
        const minutesChip = e.target.closest("[data-build-minutes]");
        if (minutesChip) {
          buildMinutes = Number(minutesChip.dataset.buildMinutes);
          syncSetupUI();
          generateSession(false);
          playSound("tap");
        }
      });
    }

    const prioritySelect = $("#build-priority");
    if (prioritySelect) {
      prioritySelect.addEventListener("change", function () {
        buildPriority = prioritySelect.value;
        generateSession(false);
        playSound("tap");
      });
    }

    const autoBuildBtn = $("#auto-build-btn");
    if (autoBuildBtn) {
      autoBuildBtn.addEventListener("click", function () {
        generateSession(true);
      });
    }

    const saveSessionBtn = $("#save-session-btn");
    if (saveSessionBtn) {
      saveSessionBtn.addEventListener("click", saveBuiltSession);
    }

    const copySessionBtn = $("#copy-session-btn");
    if (copySessionBtn) {
      copySessionBtn.addEventListener("click", copyBuiltSession);
    }

    const finishSessionBtn = $("#finish-session-btn");
    if (finishSessionBtn) {
      finishSessionBtn.addEventListener("click", openFinishSessionDialog);
    }

    const clearSessionBtn = $("#clear-session-btn");
    if (clearSessionBtn) {
      clearSessionBtn.addEventListener("click", function () {
        sessionBlocks = [];
        pendingSwapIndex = null;
        pickerCategoryBeforeSwap = null;
        renderSession();
        renderPicker();
        playSound("remove");
        showToast("Sesión vaciada");
      });
    }

    const pickerFilters = $("#picker-filters");
    if (pickerFilters) {
      pickerFilters.addEventListener("click", function (e) {
        const chip = e.target.closest("[data-picker-cat]");
        if (!chip) return;
        pickerCategory = chip.dataset.pickerCat;
        syncSetupUI();
        renderPicker();
        playSound("tap");
      });
    }

    const soundToggle = $("#sound-toggle");
    if (soundToggle) {
      soundToggle.addEventListener("click", function () {
        if (!Sounds) return;
        const next = !Sounds.isEnabled();
        Sounds.setEnabled(next);
        syncSoundUI();
        showToast(next ? "Sonidos activados" : "Sonidos desactivados");
      });
    }

    // Diagnostic form submit
    const diagForm = $("#diagnostic-form");
    if (diagForm) {
      diagForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const formData = new FormData(diagForm);
        state.profile = {
          nivel: formData.get("nivel") || "principiante",
          contexto: formData.get("contexto") || "hobby",
          dias: formData.get("dias") || "3",
          minutos: formData.get("minutos") || "45",
          espacio: formData.get("espacio") || "cancha",
          prioridad: formData.get("prioridad") || "1.1"
        };
        state.profileSaved = true;
        Storage.saveState(state);
        syncLevelUI();
        renderPlan();
        renderAllSkills();
        hydrateBuilderFromProfile();
        generateSession(false);
        updateProgressUI();
        playSound("tap");
        openRouteDialog();
      });
    }

    // Copy plan & open route
    const copyBtn = $("#copy-plan-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", copyPlanToClipboard);
    }

    const openRouteBtn = $("#open-route-btn");
    if (openRouteBtn) {
      openRouteBtn.addEventListener("click", function () {
        if (state.profileSaved !== true) return;
        playSound("tap");
        openRouteDialog();
      });
    }

    // Route dialog controls
    const routeDialog = $("#route-dialog");
    if (routeDialog) {
      const routeCloseBtn = $("#route-close-btn");
      const routeBackBtn = $("#route-back-btn");
      const routeCopyBtn = $("#route-copy-btn");
      if (routeCloseBtn) routeCloseBtn.addEventListener("click", closeRouteDialog);
      if (routeBackBtn) {
        routeBackBtn.addEventListener("click", function () {
          closeRouteDialog();
          const form = $("#diagnostic-form");
          if (form) {
            const firstField =
              form.querySelector('input[name="nivel"]:checked') ||
              form.querySelector("input, select, button");
            if (firstField && typeof firstField.focus === "function") firstField.focus({ preventScroll: true });
          }
          showToast("Ajusta tu perfil y vuelve a generar la ruta");
        });
      }
      if (routeCopyBtn) routeCopyBtn.addEventListener("click", copyCurrentRoute);
      routeDialog.addEventListener("click", function (e) {
        if (e.target === routeDialog && routeLoadingTimer === null) closeRouteDialog();
      });
      routeDialog.addEventListener("click", function (e) {
        const completeBtn = e.target.closest("[data-complete-day]");
        if (completeBtn) {
          completeRouteDay(Number(completeBtn.dataset.completeDay));
          return;
        }
        const catalogLink = e.target.closest(".route-ex-link");
        if (catalogLink) {
          closeRouteDialog();
        }
      });
      const stopRouteLoading = function () {
        clearTimeout(routeLoadingTimer);
        routeLoadingTimer = null;
      };
      routeDialog.addEventListener("cancel", stopRouteLoading);
      routeDialog.addEventListener("close", stopRouteLoading);
    }

    // Log dialog controls
    const logDialog = $("#log-dialog");
    if (logDialog) {
      logDialog.addEventListener("click", function (e) {
        const intensityBtn = e.target.closest("[data-dialog-intensity]");
        if (intensityBtn) {
          dialogLogIntensity = Number(intensityBtn.dataset.dialogIntensity);
          syncDialogIntensityUI();
          playSound("tap");
          return;
        }
        const improveBtn = e.target.closest("[data-dialog-improve]");
        if (improveBtn) {
          toggleInList(dialogLogImprovements, improveBtn.dataset.dialogImprove);
          syncDialogIntensityUI();
          playSound("tap");
          return;
        }
        if (e.target.closest("[data-close-log]")) {
          closeLogDialog();
          return;
        }
        if (e.target === logDialog) closeLogDialog();
      });
      const saveLogBtn = $("#log-dialog-save");
      if (saveLogBtn) saveLogBtn.addEventListener("click", saveLogDialog);
      logDialog.addEventListener("close", function () {
        pendingLog = null;
      });
    }

    // Edit dialog controls
    const editDialog = $("#edit-dialog");
    if (editDialog) {
      editDialog.addEventListener("click", function (e) {
        const catBtn = e.target.closest("[data-edit-cat]");
        if (catBtn) {
          toggleInList(editCats, catBtn.dataset.editCat);
          const catError = $("#edit-cat-error");
          if (catError && editCats.length > 0) catError.hidden = true;
          syncEditUI();
          playSound("tap");
          return;
        }
        const minBtn = e.target.closest("[data-edit-minutes]");
        if (minBtn) {
          const raw = minBtn.dataset.editMinutes;
          editMinutes = raw === "custom" ? "custom" : Number(raw);
          const minutesError = $("#edit-minutes-error");
          if (minutesError) minutesError.hidden = true;
          const customInput = $("#edit-custom-minutes");
          if (customInput) customInput.removeAttribute("aria-invalid");
          syncEditUI();
          if (raw === "custom" && customInput) customInput.focus();
          playSound("tap");
          return;
        }
        const intensityBtn = e.target.closest("[data-edit-intensity]");
        if (intensityBtn) {
          editIntensity = Number(intensityBtn.dataset.editIntensity);
          syncEditUI();
          playSound("tap");
          return;
        }
        const improveBtn = e.target.closest("[data-edit-improve]");
        if (improveBtn) {
          toggleInList(editImprovements, improveBtn.dataset.editImprove);
          syncEditUI();
          playSound("tap");
          return;
        }
        if (e.target.closest("[data-close-edit]")) {
          closeEditDialog();
          return;
        }
        if (e.target === editDialog) closeEditDialog();
      });
      const saveEditBtn = $("#edit-dialog-save");
      if (saveEditBtn) saveEditBtn.addEventListener("click", saveEditDialog);
      editDialog.addEventListener("close", function () {
        editingIndex = null;
      });
    }

    const editCustomInput = $("#edit-custom-minutes");
    if (editCustomInput) {
      editCustomInput.addEventListener("input", function () {
        const minutesError = $("#edit-minutes-error");
        if (minutesError) minutesError.hidden = true;
        editCustomInput.removeAttribute("aria-invalid");
      });
    }

    const logCustomInput = $("#log-custom-minutes");
    if (logCustomInput) {
      logCustomInput.addEventListener("input", function () {
        const minutesError = $("#log-minutes-error");
        if (minutesError) minutesError.hidden = true;
        logCustomInput.removeAttribute("aria-invalid");
        updateLogSummaryPreview();
      });
    }

    // Space filter chips inside skill views
    $$(".view-section").forEach(function (section) {
      const view = section.dataset.view;
      if (view !== "habilidades-principales" && view !== "habilidades-secundarias") return;
      const catKey = view === "habilidades-principales" ? "principales" : "secundarias";

      section.addEventListener("click", function (e) {
        const chip = e.target.closest("[data-space-filter]");
        if (!chip) return;
        const space = chip.dataset.spaceFilter;
        currentSpaceFilter[catKey] = space;
        $$("[data-space-filter]", section).forEach(function (c) {
          const isMatch = c === chip;
          c.classList.toggle("is-active", isMatch);
          c.setAttribute("aria-pressed", isMatch ? "true" : "false");
        });
        renderAllSkills();
      });
    });

    // Delegación global: detalle de capacidad, bloques, ruta e historial
    document.addEventListener("click", function (e) {
      const openRouteTrigger = e.target.closest("[data-open-route]");
      if (openRouteTrigger) {
        if (state.profileSaved === true) openRouteDialog();
        return;
      }
      const editSessionBtn = e.target.closest("[data-edit-session]");
      if (editSessionBtn) {
        openEditDialog(Number(editSessionBtn.dataset.editSession));
        return;
      }
      const deleteSessionBtn = e.target.closest("[data-delete-session]");
      if (deleteSessionBtn) {
        const idx = Number(deleteSessionBtn.dataset.deleteSession);
        if (idx >= 0 && idx < state.sessions.length) {
          state.sessions.splice(idx, 1);
          Storage.saveState(state);
          renderSessionHistory();
          updateProgressUI();
          playSound("remove");
          showToast("Entrenamiento eliminado");
        }
        return;
      }
      const openBtn = e.target.closest("[data-open-skill]");
      if (openBtn) {
        openSkillDrawer(openBtn.dataset.openSkill);
        return;
      }
      const addBtn = e.target.closest("[data-add-ex]");
      if (addBtn) {
        addBlock(addBtn.dataset.addEx);
        return;
      }
      const removeBtn = e.target.closest("[data-remove-block]");
      if (removeBtn) {
        removeBlock(Number(removeBtn.dataset.removeBlock));
        return;
      }
      const swapBtn = e.target.closest("[data-swap-block]");
      if (swapBtn) {
        swapBlock(Number(swapBtn.dataset.swapBlock));
        return;
      }
      const cancelSwapBtn = e.target.closest("[data-cancel-swap]");
      if (cancelSwapBtn) {
        cancelSwap();
      }
    });

    const detailDialog = $("#skill-detail-dialog");
    const closeDrawerBtn = $("#close-drawer-btn");
    if (closeDrawerBtn) {
      closeDrawerBtn.addEventListener("click", closeSkillDrawer);
    }
    if (detailDialog) {
      detailDialog.addEventListener("click", function (e) {
        if (e.target === detailDialog) {
          closeSkillDrawer();
        }
      });
      detailDialog.addEventListener("close", function () {
        activeDrawerSkillId = null;
      });
    }

    // Drill checkbox delegation (inside drawer)
    document.addEventListener("change", function (e) {
      const cb = e.target.closest(".drill-checkbox");
      if (!cb) return;
      const id = cb.dataset.drillId;
      const skillId = cb.dataset.skillId;
      if (cb.checked) {
        if (!state.completedDrills.includes(id)) {
          state.completedDrills.push(id);
        }
      } else {
        state.completedDrills = state.completedDrills.filter(function (item) {
          return item !== id;
        });
      }
      Storage.saveState(state);
      const itemEl = cb.closest(".drill-item");
      if (itemEl) itemEl.classList.toggle("is-done", cb.checked);

      if (skillId) {
        const skill = SKILLS_DATA.find(function (s) { return s.id === skillId; });
        if (skill) {
          const progress = getCardProgressCount(skill, state.profile.nivel);
          const badge = document.querySelector('[data-skill-progress="' + skillId + '"]');
          if (badge) {
            badge.textContent = progress.done + " / " + progress.total + " completados";
          }
        }
      }

      updateProgressUI();
    });

    // Quick log form (chips + guardar)
    const sessionForm = $("#session-log-form");
    if (sessionForm) {
      syncQuickLogUI();
      sessionForm.addEventListener("click", function (e) {
        const catBtn = e.target.closest("[data-log-cat]");
        if (catBtn) {
          toggleInList(selectedLogCats, catBtn.dataset.logCat);
          const errorEl = $("#log-cat-error");
          if (errorEl && selectedLogCats.length > 0) errorEl.hidden = true;
          syncQuickLogUI();
          playSound("tap");
          return;
        }
        const minBtn = e.target.closest("[data-log-minutes]");
        if (minBtn) {
          const raw = minBtn.dataset.logMinutes;
          selectedLogMinutes = raw === "custom" ? "custom" : Number(raw);
          const minutesError = $("#log-minutes-error");
          if (minutesError) minutesError.hidden = true;
          const customInput = $("#log-custom-minutes");
          if (customInput) customInput.removeAttribute("aria-invalid");
          syncQuickLogUI();
          if (raw === "custom" && customInput) customInput.focus();
          playSound("tap");
          return;
        }
        const intBtn = e.target.closest("#log-intensities [data-log-intensity]");
        if (intBtn) {
          selectedLogIntensity = Number(intBtn.dataset.logIntensity);
          syncQuickLogUI();
          playSound("tap");
          return;
        }
        const impBtn = e.target.closest("#log-improvements [data-log-improve]");
        if (impBtn) {
          toggleInList(selectedLogImprovements, impBtn.dataset.logImprove);
          syncQuickLogUI();
          playSound("tap");
        }
      });

      sessionForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const catError = $("#log-cat-error");
        const minutesError = $("#log-minutes-error");
        const customInput = $("#log-custom-minutes");
        let invalid = false;

        if (selectedLogCats.length === 0) {
          if (catError) catError.hidden = false;
          invalid = true;
        } else if (catError) {
          catError.hidden = true;
        }

        const minutes = resolveQuickLogMinutes();
        if (!minutes) {
          if (minutesError) minutesError.hidden = false;
          if (customInput) customInput.setAttribute("aria-invalid", "true");
          invalid = true;
        } else if (minutesError) {
          minutesError.hidden = true;
        }

        if (invalid) {
          playSound("warning");
          if (selectedLogCats.length === 0) {
            const firstCat = sessionForm.querySelector("[data-log-cat]");
            if (firstCat) firstCat.focus();
          } else if (customInput) {
            customInput.focus();
          }
          return;
        }

        const focus = formatFocusFromCats(selectedLogCats);
        const noteInput = $("#log-note");
        addSessionRecord({
          focus: focus,
          minutes: minutes,
          cats: selectedLogCats.slice(),
          intensity: selectedLogIntensity,
          note: noteInput ? noteInput.value.trim() : "",
          improvements: selectedLogImprovements.slice(),
          type: "external"
        });
        selectedLogCats = [];
        selectedLogMinutes = 45;
        selectedLogIntensity = 3;
        selectedLogImprovements = [];
        if (noteInput) noteInput.value = "";
        if (customInput) {
          customInput.value = "";
          customInput.removeAttribute("aria-invalid");
        }
        if (catError) catError.hidden = true;
        if (minutesError) minutesError.hidden = true;
        syncQuickLogUI();
        playSound("save");
        showToast("Entrenamiento guardado: " + focus + " · " + minutes + " min");
      });
    }

    // Datos: exportar / importar
    const exportBtn = $("#export-data-btn");
    if (exportBtn) {
      exportBtn.addEventListener("click", exportProgress);
    }
    const importInput = $("#import-data-input");
    if (importInput) {
      importInput.addEventListener("change", function () {
        const file = importInput.files && importInput.files[0];
        importProgress(file);
        importInput.value = "";
      });
    }

    // Reset progress
    const resetBtn = $("#reset-progress-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        state = Storage.resetProgress(state);
        renderAllSkills();
        renderSessionHistory();
        updateProgressUI();
        playSound("cancel");
        showToast("Progreso e historial reiniciados");
      });
    }
  }

  // =========================================================================
  // Init
  // =========================================================================

  function init() {
    if (!global.location.hash) {
      global.history.replaceState(null, "", "#rutina");
    }
    renderLogChipGroups();
    hydrateDiagnosticForm();
    syncLevelUI();
    renderRoute();
    renderPlan();
    renderAllSkills();
    hydrateBuilderFromProfile();
    generateSession(false);
    renderSessionHistory();
    renderGear();
    updateProgressUI();
    syncSoundUI();
    syncThemeUI();
    bindEvents();
  }

  document.addEventListener("DOMContentLoaded", init);
})(window);
