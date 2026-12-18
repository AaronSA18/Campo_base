(function (global) {
  "use strict";

  const CONTEXT_LABELS = {
    hobby: "Hobby / Disfrute",
    proyecto: "Proyecto personal",
    competitivo: "Competitivo"
  };

  const SPACE_LABELS = {
    cancha: "Cancha",
    parque: "Parque",
    casa: "Casa / Espacio reducido"
  };

  const LEVEL_LABELS = {
    principiante: "Principiante (desde cero)",
    conocedor: "Conocedor (ajustes finos)"
  };

  function buildWeeklySplit(dias, prioridadSkill, isConocedor) {
    const d = Number(dias);
    if (d <= 2) {
      return [
        "Día 1: Calentamiento + Bloque prioritario (" + prioridadSkill.title + ") + Simulación corta.",
        "Día 2: Ambos perfiles (1.4) + Físico aplicado (2.1/2.2) + Repaso técnico."
      ];
    }
    if (d <= 4) {
      return [
        "Día 1: Técnica prioritaria (" + prioridadSkill.title + ") + Primer toque.",
        "Día 2: Velocidad/Agilidad (2.1) + Conducción o Pase en fatiga.",
        "Día 3: Ambos perfiles (1.4) + Visión/Toma de decisiones (2.4) + Simulación de partido.",
        isConocedor
          ? "Día 4 (opcional): Balón parado, juego sin balón (2.3) y movilidad recuperadora."
          : "Día 4 (opcional): Sesión ligera de pared, coordinación y diversión con balón."
      ];
    }
    return [
      "Días 1 y 4: Enfoque profundo en " + prioridadSkill.title + " + transferencia a partido.",
      "Días 2 y 5: Físico futbolístico (2.1 Explosividad / 2.2 Resistencia) + técnica bajo fatiga.",
      "Día 3: Ambos perfiles (1.4) + Lectura de juego (2.3/2.4).",
      "Día 6 (si aplica): Recuperación activa, movilidad (3.1) y revisión en video (3.2)."
    ];
  }

  function getSpaceTip(espacio, isConocedor) {
    if (espacio === "casa") {
      return isConocedor
        ? "En espacio reducido (3x3m o pared), prioriza densidad de toques, escaneo previo al rebote y perfil débil a 1 toque."
        : "Usa una pared firme o un espacio de 2-3 metros: el 80% del control y el pase corto se pueden dominar ahí.";
    }
    if (espacio === "parque") {
      return isConocedor
        ? "Aprovecha el césped irregular para exigir ajustes finos de tobillo en el primer toque y sprints cortos 5-10-5."
        : "Marca distancias con mochilas, botellas o conos para practicar conducciones, cambios de dirección y pases medios.";
    }
    return isConocedor
      ? "Usa las líneas del campo y el arco para medir distancias reales de pase tenso, rupturas y definición con presión temporal."
      : "Aprovecha el arco y el espacio amplio para practicar tiros al arco, pases largos y desmarques sencillos.";
  }

  function getTimeBreakdown(minutos) {
    const m = Number(minutos);
    if (m <= 30) {
      return "5 min activación + 18 min bloque prioritario intenso + 5 min simulación/vuelta a la calma.";
    }
    if (m <= 50) {
      return "8 min calentamiento + 25 min bloque prioritario + 8 min transferencia/simulación + 4 min movilidad.";
    }
    return "10 min activación neuromuscular + 30 min núcleo técnico + 15 min simulación de partido/físico + 10 min recuperación.";
  }

  function generatePlan(profile, skillsData) {
    const isConocedor = profile.nivel === "conocedor";
    const skill = skillsData.find(function (s) { return s.id === profile.prioridad; }) || skillsData[0];
    const levelContent = skill.levels[profile.nivel] || skill.levels.principiante;
    const drills = levelContent.drills.slice(0, 2);

    const categoryRoute =
      skill.category === "principales"
        ? "#habilidades-principales"
        : skill.category === "secundarias"
          ? "#habilidades-secundarias"
          : "#complementos";

    const contextAdvice =
      profile.contexto === "competitivo"
        ? (isConocedor
            ? "Exige velocidad de ejecución y toma de decisiones con reloj/fatiga en el último tercio de cada sesión."
            : "Construye constancia primero: domina los gestos limpios antes de subir la velocidad.")
        : profile.contexto === "proyecto"
          ? "Registra cada sesión en 'Sesión y Progreso' y repite los mismos ejercicios 3 semanas para medir mejora real."
          : "Mantén sesiones dinámicas y disfrutables; 25-45 minutos bien enfocados superan a 2 horas sin rumbo.";

    return {
      title: "Ruta: " + skill.title,
      meta: [
        LEVEL_LABELS[profile.nivel],
        CONTEXT_LABELS[profile.contexto],
        profile.dias + " días/sem · " + profile.minutos + " min",
        SPACE_LABELS[profile.espacio]
      ],
      focusText: levelContent.focus,
      timeBreakdown: getTimeBreakdown(profile.minutos),
      spaceTip: getSpaceTip(profile.espacio, isConocedor),
      contextAdvice: contextAdvice,
      weeklySplit: buildWeeklySplit(profile.dias, skill, isConocedor),
      recommendedDrills: drills,
      categoryRoute: categoryRoute
    };
  }

  function formatPlanAsText(plan) {
    const lines = [
      "CAMPOBASE — " + plan.title,
      "Perfil: " + plan.meta.join(" | "),
      "",
      "ENFOQUE PRINCIPAL:",
      plan.focusText,
      "",
      "ESTRUCTURA POR SESIÓN:",
      plan.timeBreakdown,
      "",
      "ADAPTACIÓN AL ESPACIO:",
      plan.spaceTip,
      "",
      "REPARTO SEMANAL SUGERIDO:"
    ];
    plan.weeklySplit.forEach(function (item) {
      lines.push("- " + item);
    });
    lines.push("");
    lines.push("EJERCICIOS INICIALES:");
    plan.recommendedDrills.forEach(function (d) {
      lines.push("- " + d.title + " (" + d.meta + "): " + d.desc);
    });
    lines.push("");
    lines.push("CONSEJO DE CONTEXTO: " + plan.contextAdvice);
    return lines.join("\n");
  }

  global.CampoBasePlanner = {
    generatePlan: generatePlan,
    formatPlanAsText: formatPlanAsText
  };
})(window);
