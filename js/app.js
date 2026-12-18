(function (global) {
  "use strict";

  const { SKILLS_DATA, EXERCISES_DATA, GEAR_RECOMMENDATIONS } = global.CampoBaseData;
  const Storage = global.CampoBaseStorage;
  const Planner = global.CampoBasePlanner;
  const Builder = global.CampoBaseBuilder;
  const Sounds = global.CampoBaseSounds;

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
    "estructura-sesion": "Estructura de sesión y progreso — CampoBase"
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
  // Level Switcher & Diagnostic Form Sync
  // =========================================================================

  function syncLevelUI() {
    const currentLevel = state.profile.nivel;
    $$("[data-level-toggle]").forEach(function (btn) {
      const active = btn.dataset.levelToggle === currentLevel;
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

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

  function saveBuiltSession() {
    if (sessionBlocks.length === 0) {
      playSound("warning");
      showToast("Añade al menos un bloque antes de guardar", "warning");
      return;
    }
    const total = Builder.sumMinutes(sessionBlocks);
    const today = new Date().toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
    const titles = sessionBlocks.map(function (block) { return block.ex.title; });
    state.sessions.push({
      focus:
        "Sesión " + (buildSpace === "casa" ? "casa" : "cancha") +
        " · " + (Builder.PRIORITY_LABELS[buildPriority] || "Entrenamiento"),
      intensity: "4",
      note: sessionBlocks.length + " bloques · " + total + " min · " + titles.join(" · "),
      date: today,
      minutes: total,
      blocks: sessionBlocks.map(function (block) { return block.ex.id; })
    });
    Storage.saveState(state);
    renderSessionHistory();
    updateProgressUI();
    if (pendingSwapIndex !== null) {
      pendingSwapIndex = null;
      renderSession();
      renderPicker();
    }
    playSound("save");
    showToast("Sesión guardada con " + sessionBlocks.length + " bloques");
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
    const plan = Planner.generatePlan(state.profile, SKILLS_DATA);
    $("#plan-title").textContent = plan.title;

    const metaHtml = plan.meta
      .map(function (item, idx) {
        return '<span class="pill ' + (idx === 0 ? "pill-accent" : "") + '">' + escapeHtml(item) + "</span>";
      })
      .join("");

    const weeklyHtml = plan.weeklySplit
      .map(function (day) {
        return "<li>" + escapeHtml(day) + "</li>";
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
        "<h3>Estructura de tu sesión (" + escapeHtml(state.profile.minutos) + " min)</h3>" +
        "<p>" + escapeHtml(plan.timeBreakdown) + "</p>" +
        "<p class=\"muted-text\">" + escapeHtml(plan.spaceTip) + "</p>" +
      "</div>" +
      '<div class="plan-block">' +
        "<h3>Reparto semanal sugerido</h3>" +
        "<ul>" + weeklyHtml + "</ul>" +
      "</div>" +
      '<div class="plan-block">' +
        "<h3>Primeros ejercicios recomendados</h3>" +
        "<ul>" + drillsHtml + "</ul>" +
      "</div>" +
      '<p class="muted-text"><strong>Consejo según tu objetivo:</strong> ' + escapeHtml(plan.contextAdvice) + "</p>" +
      '<div class="plan-cta-row">' +
        '<a href="' + plan.categoryRoute + '" class="btn btn-primary btn-sm">Ir a los ejercicios</a>' +
        '<a href="#estructura-sesion" class="btn btn-secondary btn-sm">Ver estructura de sesión</a>' +
      "</div>";
  }

  function copyPlanToClipboard() {
    const plan = Planner.generatePlan(state.profile, SKILLS_DATA);
    const text = Planner.formatPlanAsText(plan);

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { playSound("copy"); showToast("Resumen copiado"); },
        function () { fallbackCopy(text); }
      );
    } else {
      fallbackCopy(text);
    }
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
        ": " + completedInLevel + " de " + total + " · Sesiones registradas: " + state.sessions.length;
    }
  }

  // =========================================================================
  // Session History & Gear
  // =========================================================================

  function renderSessionHistory() {
    const list = $("#session-history-list");
    if (!list) return;

    if (state.sessions.length === 0) {
      list.innerHTML = '<li class="history-item muted-text">Aún no registras sesiones. Completa tu primer entrenamiento y anótalo aquí.</li>';
      return;
    }

    list.innerHTML = state.sessions
      .slice()
      .reverse()
      .map(function (s) {
        return (
          '<li class="history-item">' +
            '<div class="history-top">' +
              "<span>" + escapeHtml(s.focus) + "</span>" +
              '<span class="pill">' + (s.minutes ? escapeHtml(s.minutes) + " min · " : "") + "Intensidad " + escapeHtml(s.intensity) + "/5</span>" +
            "</div>" +
            '<div class="muted-text">' + escapeHtml(s.date) + (s.note ? " · Ajuste: " + escapeHtml(s.note) : "") + "</div>" +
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
  // Event Listeners
  // =========================================================================

  function bindEvents() {
    global.addEventListener("hashchange", renderRoute);

    // Level switcher in header
    $$("[data-level-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const nextLevel = btn.dataset.levelToggle;
        if (state.profile.nivel === nextLevel) return;
        state.profile.nivel = nextLevel;
        Storage.saveState(state);
        syncLevelUI();
        renderPlan();
        renderAllSkills();
        updateProgressUI();
        playSound("tap");
        showToast("Modo cambiado a " + (nextLevel === "conocedor" ? "Conocedor" : "Principiante"));
      });
    });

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
        Storage.saveState(state);
        syncLevelUI();
        renderPlan();
        renderAllSkills();
        hydrateBuilderFromProfile();
        generateSession(false);
        updateProgressUI();
        playSound("save");
        showToast("Ruta personalizada guardada");
      });
    }

    // Copy plan
    const copyBtn = $("#copy-plan-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", copyPlanToClipboard);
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

    // Progressive disclosure drawer ("Ver más detalles") + session blocks
    document.addEventListener("click", function (e) {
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

    // Session log form
    const sessionForm = $("#session-log-form");
    if (sessionForm) {
      const focusInput = $("#log-focus");
      const focusError = $("#log-focus-error");

      if (focusInput && focusError) {
        focusInput.addEventListener("input", function () {
          if (focusInput.value.trim()) {
            focusInput.removeAttribute("aria-invalid");
            focusError.hidden = true;
          }
        });
      }

      sessionForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const intensityInput = $("#log-intensity");
        const noteInput = $("#log-note");

        const focusVal = focusInput.value.trim();
        if (!focusVal) {
          focusInput.setAttribute("aria-invalid", "true");
          if (focusError) focusError.hidden = false;
          focusInput.focus();
          return;
        }

        focusInput.removeAttribute("aria-invalid");
        if (focusError) focusError.hidden = true;

        const today = new Date().toLocaleDateString("es-ES", {
          day: "2-digit",
          month: "short",
          year: "numeric"
        });

        state.sessions.push({
          focus: focusVal,
          intensity: intensityInput.value,
          note: noteInput.value.trim(),
          date: today
        });
        Storage.saveState(state);
        focusInput.value = "";
        noteInput.value = "";
        renderSessionHistory();
        updateProgressUI();
        playSound("save");
        showToast("Sesión guardada");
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
    bindEvents();
  }

  document.addEventListener("DOMContentLoaded", init);
})(window);
