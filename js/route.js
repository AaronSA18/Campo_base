(function (global) {
  "use strict";

  const { SKILLS_DATA } = global.CampoBaseData;
  const Builder = global.CampoBaseBuilder;
  const Planner = global.CampoBasePlanner;

  const PRIORITY_BY_SKILL = {
    "1.1": "control",
    "1.2": "control",
    "1.3": "conduccion",
    "1.4": "control",
    "2.1": "velocidad",
    "2.2": "fuerza",
    "2.3": "control",
    "2.4": "control",
    "3.1": "control",
    "3.2": "control",
    "3.3": "fuerza"
  };

  const LEVEL_LABELS = {
    principiante: "Principiante",
    conocedor: "Conocedor"
  };

  const CONTEXT_LABELS = {
    hobby: "Hobby / Disfrute",
    proyecto: "Proyecto personal",
    competitivo: "Competitivo"
  };

  const SPACE_LABELS = {
    cancha: "Cancha",
    parque: "Parque",
    casa: "Casa / reducido"
  };

  const DAY_NAMES = {
    2: ["Lunes", "Jueves"],
    3: ["Lunes", "Miércoles", "Viernes"],
    5: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"]
  };

  const PRIORITY_SEQUENCE = ["control", "velocidad", "conduccion", "definicion", "fuerza"];

  const PRIORITY_FOCUS = {
    control: "Recepción limpia y pase preciso: dominar el primer toque para jugar rápido y con intención.",
    conduccion: "Conducir con control, cambiar de dirección con soltura y atreverse en el uno contra uno.",
    velocidad: "Activar piernas y reaccionar rápido: aceleraciones cortas, agilidad y cambios de ritmo.",
    fuerza: "Estabilidad, core y fuerza aplicada al fútbol para sostener el gesto técnico sin perder precisión.",
    definicion: "Definir con confianza: tiro colocado, primer remate y sangre fría dentro del área."
  };

  const INTENSITY_BY_PRIORITY = {
    control: "Moderada",
    conduccion: "Media-alta",
    velocidad: "Alta",
    fuerza: "Alta",
    definicion: "Media-alta"
  };

  const PROGRESSION_BY_CONTEXT = {
    hobby: [
      "Semana 1: familiarízate con los ejercicios sin obsesionarte con la velocidad.",
      "Semana 2: repite la misma ruta y reduce las pérdidas de control.",
      "Semana 3: sube un poco la intensidad manteniendo la técnica limpia."
    ],
    proyecto: [
      "Semana 1: domina la ejecución correcta de cada ejercicio.",
      "Semana 2: incrementa la velocidad de ejecución de forma progresiva.",
      "Semana 3: reduce errores y registra tus marcas para comparar."
    ],
    competitivo: [
      "Semana 1: ejecuta a ritmo alto con precisión técnica.",
      "Semana 2: añade fatiga y límites de tiempo a los ejercicios.",
      "Semana 3: traslada todo a situaciones reales de partido."
    ]
  };

  function clampDays(dias) {
    const n = Number(dias);
    if (n >= 5) return 5;
    if (n >= 3) return 3;
    return 2;
  }

  function priorityOrder(profile) {
    const space = Builder.normalizeSpace(profile.espacio);
    const available = Builder.availablePriorities(space);
    const first = PRIORITY_BY_SKILL[profile.prioridad] || "control";
    const ordered = [];
    [first].concat(PRIORITY_SEQUENCE).forEach(function (cat) {
      if (available.indexOf(cat) !== -1 && ordered.indexOf(cat) === -1) {
        ordered.push(cat);
      }
    });
    if (ordered.length === 0 && available.length > 0) ordered.push(available[0]);
    return ordered;
  }

  function materialTokens(blocks) {
    const items = [];
    const add = function (token) {
      if (items.indexOf(token) === -1) items.push(token);
    };
    blocks.forEach(function (block) {
      const raw = String(block.ex.material || "");
      if (/bal[oó]n/i.test(raw)) add("Balón");
      if (/pared/i.test(raw)) add("Pared");
      if (/cono|botella/i.test(raw)) add("Conos");
      if (/arco/i.test(raw)) add("Arco");
      if (/colchoneta/i.test(raw)) add("Colchoneta");
      if (/celular|c[aá]mara/i.test(raw)) add("Celular");
    });
    if (items.length === 0) items.push("Balón");
    return items;
  }

  function logCategoriesForBlocks(blocks) {
    const cats = [];
    const add = function (cat) {
      if (cats.indexOf(cat) === -1) cats.push(cat);
    };
    blocks.forEach(function (block) {
      const ex = block.ex;
      if (ex.phase !== "main") return;
      if (ex.cat === "control") {
        add("control");
        if (/pase|pared|recepci/i.test(String(ex.title || "") + " " + String(ex.summary || ""))) add("pases");
      } else if (ex.cat === "conduccion") {
        add("regate");
      } else if (ex.cat === "velocidad" || ex.cat === "fuerza" || ex.cat === "definicion") {
        add(ex.cat);
      }
    });
    if (cats.length === 0) cats.push("control");
    return cats;
  }

  function routeKey(profile) {
    return [
      profile.nivel,
      profile.contexto,
      profile.dias,
      profile.minutos,
      profile.espacio,
      profile.prioridad
    ].join("|");
  }

  function generateRoute(profile) {
    const skill = SKILLS_DATA.find(function (s) { return s.id === profile.prioridad; }) || SKILLS_DATA[0];
    const levelContent = skill.levels[profile.nivel] || skill.levels.principiante;
    const basePlan = Planner.generatePlan(profile, SKILLS_DATA);
    const space = Builder.normalizeSpace(profile.espacio);
    const minutes = Number(profile.minutos) || 45;
    const dayCount = clampDays(profile.dias);
    const weekdays = DAY_NAMES[dayCount];
    const priorities = priorityOrder(profile);
    const allBlocks = [];
    let weeklyTotal = 0;

    const sourceDays = priorities.length > 0 ? priorities : ["control"];

    const days = weekdays.map(function (weekday, index) {
      const priority = sourceDays[index % sourceDays.length];
      const session = Builder.composeSession({
        space: space,
        minutes: minutes,
        priority: priority
      });
      const blocks = session.blocks || [];
      blocks.forEach(function (block) { allBlocks.push(block); });
      weeklyTotal += session.total;
      return {
        index: index,
        label: "Día " + (index + 1),
        weekday: weekday,
        theme: Builder.PRIORITY_LABELS[priority] || "Entrenamiento",
        focus: PRIORITY_FOCUS[priority] || "",
        cat: priority,
        minutes: session.total,
        budget: minutes,
        intensity: INTENSITY_BY_PRIORITY[priority] || "Moderada",
        blocks: blocks,
        cats: logCategoriesForBlocks(blocks)
      };
    });

    return {
      key: routeKey(profile),
      title: basePlan.title,
      meta: [
        LEVEL_LABELS[profile.nivel] || "Principiante",
        CONTEXT_LABELS[profile.contexto] || "Hobby / Disfrute",
        dayCount + " días/sem · " + minutes + " min",
        SPACE_LABELS[profile.espacio] || "Cancha"
      ],
      objetivo: levelContent.focus || basePlan.focusText,
      level: profile.nivel,
      days: days,
      dayCount: dayCount,
      minutes: minutes,
      weeklyTotal: weeklyTotal,
      material: materialTokens(allBlocks),
      timeBreakdown: basePlan.timeBreakdown,
      spaceTip: basePlan.spaceTip,
      contextAdvice: basePlan.contextAdvice,
      progression: PROGRESSION_BY_CONTEXT[profile.contexto] || PROGRESSION_BY_CONTEXT.hobby,
      categoryRoute: basePlan.categoryRoute
    };
  }

  function formatRouteAsText(route) {
    const lines = [
      "CAMPOBASE — " + route.title,
      "Perfil: " + route.meta.join(" | "),
      "",
      "TU OBJETIVO:",
      route.objetivo,
      "",
      "MATERIAL NECESARIO: " + route.material.join(" · "),
      "",
      "DISTRIBUCIÓN SEMANAL:",
      route.days.map(function (d) {
        return "- " + d.label + " (" + d.weekday + "): " + d.theme + " · " + d.minutes + " min · Intensidad " + d.intensity;
      }).join("\n"),
      "",
      "ESTRUCTURA DE UNA SESIÓN (" + route.minutes + " min):",
      route.timeBreakdown,
      "",
      "ADAPTACIÓN AL ESPACIO:",
      route.spaceTip,
      ""
    ];

    route.days.forEach(function (day) {
      lines.push("========================================");
      lines.push(day.label + " · " + day.weekday + " — " + day.theme);
      lines.push(day.minutes + " min · Intensidad " + day.intensity);
      lines.push("Enfoque: " + day.focus);
      lines.push("");
      day.blocks.forEach(function (block, idx) {
        const ex = block.ex;
        lines.push((idx + 1) + ". " + ex.title + " — " + ex.minutes + " min");
        if (ex.summary) lines.push("   " + ex.summary);
        if (ex.minSpace || ex.material) {
          lines.push("   Espacio: " + (ex.minSpace || "—") + " · Material: " + (ex.material || "Sin material"));
        }
        (ex.steps || []).forEach(function (step) {
          lines.push("   · " + step);
        });
        if (ex.focus) lines.push("   Clave: " + ex.focus);
        lines.push("");
      });
      lines.push("Meta del día: completar " + day.blocks.length + " bloques con técnica limpia y registrar cómo te sentiste.");
      lines.push("");
    });

    lines.push("========================================");
    lines.push("RECOMENDACIÓN DE PROGRESO:");
    route.progression.forEach(function (tip) { lines.push("- " + tip); });
    lines.push("");
    lines.push("CONSEJO SEGÚN TU OBJETIVO: " + route.contextAdvice);
    lines.push("");
    lines.push("Generado con CampoBase · Tus datos se guardan solo en tu dispositivo.");
    return lines.join("\n");
  }

  global.CampoBaseRoute = {
    generateRoute: generateRoute,
    formatRouteAsText: formatRouteAsText,
    routeKey: routeKey,
    PRIORITY_BY_SKILL: PRIORITY_BY_SKILL
  };
})(window);
