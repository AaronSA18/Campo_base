(function (global) {
  "use strict";

  const STORAGE_KEY = "campobase_state_v1";

  const DEFAULT_STATE = {
    profile: {
      nivel: "principiante",
      contexto: "hobby",
      dias: "3",
      minutos: "45",
      espacio: "cancha",
      prioridad: "1.1"
    },
    completedDrills: [],
    sessions: []
  };

  function loadState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        profile: { ...DEFAULT_STATE.profile, ...(parsed.profile || {}) },
        completedDrills: Array.isArray(parsed.completedDrills) ? parsed.completedDrills : [],
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : []
      };
    } catch (_) {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota / privacy mode errors gracefully
    }
  }

  function resetProgress(state) {
    const next = {
      profile: state.profile,
      completedDrills: [],
      sessions: []
    };
    saveState(next);
    return next;
  }

  global.CampoBaseStorage = {
    loadState: loadState,
    saveState: saveState,
    resetProgress: resetProgress
  };
})(window);
