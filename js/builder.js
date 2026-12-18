(function (global) {
  "use strict";

  const { EXERCISES_DATA } = global.CampoBaseData;

  const PHASE_LABELS = {
    warmup: "Calentamiento",
    main: "Bloque principal",
    cooldown: "Vuelta a la calma",
    complement: "Complemento"
  };

  const PRIORITY_LABELS = {
    control: "Control y pase",
    conduccion: "Conducción y regate",
    velocidad: "Velocidad y agilidad",
    fuerza: "Fuerza y core",
    definicion: "Definición y remate"
  };

  const PHASE_ORDER = ["warmup", "main", "cooldown", "complement"];
  const CATEGORY_ORDER = [
    "calentamiento",
    "control",
    "conduccion",
    "velocidad",
    "fuerza",
    "definicion",
    "mentalidad"
  ];

  // Cierre corto para sesiones donde el bloque de 10 min no cabe.
  const EXPRESS_COOLDOWN = {
    id: "CIERRE-EXPRESS",
    cat: "cierre",
    catLabel: "Cierre",
    phase: "cooldown",
    sub: "Vuelta a la calma",
    title: "Cierre express: respiración y movilidad",
    steps: [
      "Caminar y respirar profundo — 90 s.",
      "Estiramiento suave de cuádriceps e isquiotibiales — 30 s por pierna.",
      "Respiración diafragmática (inhala 4 s, exhala 6 s) — 60 s."
    ],
    summary: "1 ronda · Sin pausa · Total: 3 min.",
    spaces: ["casa", "cancha"],
    spaceLabel: "Ambos (Casa / Cancha)",
    minSpace: "2x2 m",
    material: "Ninguno",
    minutes: 3,
    seriesLabel: "3 min",
    rest: "Sin pausa",
    focus: "Bajar pulsaciones y cerrar la sesión",
    photo: null,
    builtin: true
  };

  function normalizeSpace(space) {
    return space === "casa" ? "casa" : "cancha";
  }

  function fitsSpace(exercise, space) {
    return exercise.spaces.indexOf(space) !== -1;
  }

  function exercisesForSpace(space) {
    return EXERCISES_DATA.filter(function (ex) {
      return fitsSpace(ex, space);
    });
  }

  function byId(id) {
    if (id === EXPRESS_COOLDOWN.id) return EXPRESS_COOLDOWN;
    return EXERCISES_DATA.find(function (ex) { return ex.id === id; }) || null;
  }

  function sumMinutes(blocks) {
    return blocks.reduce(function (total, block) {
      return total + (Number(block.ex.minutes) || 0);
    }, 0);
  }

  function pickWarmups(space, budget) {
    const pool = exercisesForSpace(space).filter(function (ex) { return ex.phase === "warmup"; });
    const map = {};
    pool.forEach(function (ex) { map[ex.id] = ex; });

    if (budget >= 60) {
      const long = [];
      if (map["EJ-01"]) long.push(map["EJ-01"]);
      if (map["EJ-02"]) long.push(map["EJ-02"]);
      if (long.length > 0) return long;
    }
    if (budget >= 35 && map["EJ-01"]) return [map["EJ-01"]];
    if (map["EJ-03"]) return [map["EJ-03"]];
    return pool.slice(0, 1);
  }

  function pickCooldown(space, budget) {
    const full = EXERCISES_DATA.find(function (ex) {
      return ex.phase === "cooldown" && fitsSpace(ex, space);
    });
    if (full && budget >= 30) return full;
    return EXPRESS_COOLDOWN;
  }

  function mainPool(space, priority) {
    const pool = exercisesForSpace(space).filter(function (ex) { return ex.phase === "main"; });
    return pool.slice().sort(function (a, b) {
      const aPriority = a.cat === priority ? 0 : 1;
      const bPriority = b.cat === priority ? 0 : 1;
      if (aPriority !== bPriority) return aPriority - bPriority;
      // Bloques largos primero: aprovechan el presupuesto sin inventar relleno.
      return b.minutes - a.minutes;
    });
  }

  function composeSession(options) {
    const opts = options || {};
    const budget = Number(opts.minutes) || 45;
    const space = normalizeSpace(opts.space);
    const priority = opts.priority || "control";

    const warmups = pickWarmups(space, budget);
    const cooldown = pickCooldown(space, budget);
    const blocks = [];

    warmups.forEach(function (ex) { blocks.push({ ex: ex }); });

    let remaining = budget;
    blocks.forEach(function (block) { remaining -= block.ex.minutes; });
    remaining -= cooldown ? cooldown.minutes : 0;

    const pool = mainPool(space, priority);
    const maxMain = budget >= 60 ? 6 : 3;
    const maxPriority = budget >= 60 ? 3 : 2;
    const chosen = [];
    let priorityCount = 0;

    while (chosen.length < maxMain) {
      const candidates = pool.filter(function (ex) {
        return chosen.indexOf(ex) === -1 && ex.minutes <= remaining;
      });
      if (candidates.length === 0) break;

      let next = null;
      if (priorityCount < maxPriority) {
        next = candidates.find(function (ex) { return ex.cat === priority; }) || null;
      }
      if (!next) {
        next = candidates.find(function (ex) { return ex.cat !== priority; }) || candidates[0];
      }
      chosen.push(next);
      remaining -= next.minutes;
      if (next.cat === priority) priorityCount += 1;
    }

    // Si no cabe nada de la prioridad, al menos un bloque corto que sí quepa.
    if (chosen.length === 0) {
      const fallback = pool.filter(function (ex) { return ex.minutes <= remaining; })[0] ||
        pool.slice().sort(function (a, b) { return a.minutes - b.minutes; })[0];
      if (fallback) chosen.push(fallback);
    }

    chosen.forEach(function (ex) { blocks.push({ ex: ex }); });
    if (cooldown) blocks.push({ ex: cooldown });

    const ordered = orderBlocks(blocks);
    const total = sumMinutes(ordered);
    return {
      budget: budget,
      space: space,
      priority: priority,
      blocks: ordered,
      total: total,
      over: total > budget,
      spare: Math.max(0, budget - total),
      warnings: buildWarnings(total, budget)
    };
  }

  function buildWarnings(total, budget) {
    const warnings = [];
    if (total > budget) {
      warnings.push("Te pasas por " + (total - budget) + " min. Quita un bloque o usa una versión más corta.");
    }
    return warnings;
  }

  function totals(blocks) {
    const total = sumMinutes(blocks);
    return {
      total: total,
      exercises: blocks.length,
      main: blocks.filter(function (b) { return b.ex.phase === "main"; }).length
    };
  }

  function groupByCategory(list) {
    const groups = [];
    const index = {};
    list.forEach(function (ex) {
      if (!index[ex.cat]) {
        index[ex.cat] = { key: ex.cat, label: ex.catLabel, items: [] };
        groups.push(index[ex.cat]);
      }
      index[ex.cat].items.push(ex);
    });
    return groups;
  }

  function phaseRank(phase) {
    const i = PHASE_ORDER.indexOf(phase);
    return i === -1 ? PHASE_ORDER.length : i;
  }

  function categoryRank(cat) {
    const i = CATEGORY_ORDER.indexOf(cat);
    return i === -1 ? CATEGORY_ORDER.length : i;
  }

  function availablePriorities(space) {
    const present = {};
    exercisesForSpace(space).forEach(function (ex) {
      if (ex.phase === "main") present[ex.cat] = true;
    });
    return Object.keys(PRIORITY_LABELS).filter(function (key) {
      return present[key];
    });
  }

  // Orden de la sesión: primero por fase (calentamiento → bloques → cierre) y,
  // dentro de cada fase, por categoría. El sort es estable, así que los bloques
  // de una misma categoría conservan el orden en que se añadieron.
  function orderBlocks(blocks) {
    return blocks.slice().sort(function (a, b) {
      const phaseDiff = phaseRank(a.ex.phase) - phaseRank(b.ex.phase);
      if (phaseDiff !== 0) return phaseDiff;
      return categoryRank(a.ex.cat) - categoryRank(b.ex.cat);
    });
  }

  function formatSessionAsText(session) {
    const lines = [
      "CAMPOBASE — SESIÓN DE HOY",
      "Espacio: " + (session.space === "casa" ? "Casa" : "Cancha") +
        " · Presupuesto: " + session.budget + " min · Total: " + session.total + " min",
      ""
    ];
    session.blocks.forEach(function (block, i) {
      lines.push((i + 1) + ". " + block.ex.title + " — " + block.ex.minutes + " min");
      lines.push("   " + block.ex.summary);
      block.ex.steps.forEach(function (step) {
        lines.push("   · " + step);
      });
      lines.push("");
    });
    return lines.join("\n");
  }

  global.CampoBaseBuilder = {
    PHASE_LABELS: PHASE_LABELS,
    PRIORITY_LABELS: PRIORITY_LABELS,
    PHASE_ORDER: PHASE_ORDER,
    CATEGORY_ORDER: CATEGORY_ORDER,
    EXPRESS_COOLDOWN: EXPRESS_COOLDOWN,
    normalizeSpace: normalizeSpace,
    fitsSpace: fitsSpace,
    exercisesForSpace: exercisesForSpace,
    byId: byId,
    composeSession: composeSession,
    totals: totals,
    sumMinutes: sumMinutes,
    groupByCategory: groupByCategory,
    phaseRank: phaseRank,
    categoryRank: categoryRank,
    availablePriorities: availablePriorities,
    orderBlocks: orderBlocks,
    formatSessionAsText: formatSessionAsText
  };
})(window);
