(function (global) {
  "use strict";

  const STORAGE_KEY = "campobase_sound_v1";
  let enabled = true;
  let ctx = null;

  try {
    enabled = global.localStorage.getItem(STORAGE_KEY) !== "off";
  } catch (_) {
    enabled = true;
  }

  function getContext() {
    if (ctx) return ctx;
    const Ctor = global.AudioContext || global.webkitAudioContext;
    if (!Ctor) return null;
    try {
      ctx = new Ctor();
    } catch (_) {
      ctx = null;
    }
    return ctx;
  }

  // Cada sonido es una lista de notas: [frecuencia, retardo, duración, tipo, volumen].
  // Tonos suaves (seno/triángulo) y cortos para que acompañen sin molestar.
  const PRESETS = {
    tap: [[660, 0, 0.06, "sine", 0.04]],
    add: [[523.25, 0, 0.1, "sine", 0.085], [783.99, 0.09, 0.16, "sine", 0.09]],
    swap: [[523.25, 0, 0.09, "triangle", 0.065], [659.25, 0.08, 0.09, "triangle", 0.065], [783.99, 0.16, 0.2, "triangle", 0.075]],
    remove: [[587.33, 0, 0.09, "sine", 0.065], [392, 0.08, 0.16, "sine", 0.07]],
    cancel: [[440, 0, 0.08, "sine", 0.055], [349.23, 0.07, 0.15, "sine", 0.055]],
    generate: [[392, 0, 0.11, "sine", 0.07], [523.25, 0.1, 0.11, "sine", 0.075], [659.25, 0.2, 0.22, "sine", 0.085]],
    save: [[659.25, 0, 0.1, "triangle", 0.065], [880, 0.1, 0.22, "triangle", 0.075]],
    copy: [[880, 0, 0.06, "sine", 0.045], [1174.66, 0.06, 0.13, "sine", 0.05]],
    warning: [[392, 0, 0.14, "sine", 0.075], [311.13, 0.15, 0.24, "sine", 0.075]],
    toggleOn: [[523.25, 0, 0.08, "sine", 0.065], [783.99, 0.08, 0.16, "sine", 0.075]]
  };

  function play(name) {
    if (!enabled) return;
    const preset = PRESETS[name];
    if (!preset) return;
    const audio = getContext();
    if (!audio) return;
    try {
      if (audio.state === "suspended" && typeof audio.resume === "function") {
        audio.resume();
      }
      const now = audio.currentTime + 0.01;
      preset.forEach(function (n) {
        const start = now + n[1];
        const duration = n[2];
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.type = n[3] || "sine";
        osc.frequency.setValueAtTime(n[0], start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(n[4] || 0.07, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        osc.connect(gain);
        gain.connect(audio.destination);
        osc.start(start);
        osc.stop(start + duration + 0.03);
      });
    } catch (_) {
      // Si el navegador bloquea el audio, la interfaz sigue funcionando igual.
    }
  }

  function setEnabled(value) {
    enabled = !!value;
    try {
      global.localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off");
    } catch (_) {
      // Ignorar errores de almacenamiento.
    }
    if (enabled) play("toggleOn");
  }

  function isEnabled() {
    return enabled;
  }

  global.CampoBaseSounds = {
    play: play,
    setEnabled: setEnabled,
    isEnabled: isEnabled
  };
})(window);
