/* ==========================================================
   AUDIO MANAGER — Synthesized SFX + BGM from file
   ----------------------------------------------------------
   • BGM     : assets/music/bgm.mp3 (file)
   • SFX     : synthesized via Web Audio API (no files needed)
   • Volume  : persisted in localStorage
   ========================================================== */
const AudioManager = (() => {
  let musicOn = true;
  let sfxOn = true;
  let musicVolume = 0.5;
  let sfxVolume = 0.6;
  let musicStarted = false;
  let initialized = false;

  const music = new Audio();
  music.loop = true;
  music.preload = "auto";
  music.volume = musicVolume;
  music.src = "assets/music/bgm.mp3";

  /* ---------- WEB AUDIO CONTEXT ---------- */
  let audioCtx = null;
  function getCtx() {
    if (!audioCtx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      audioCtx = new C();
    }
    // Browsers suspend context until user gesture
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  /* ---------- LOW-LEVEL TONE PLAYER ---------- */
  function tone({ freq = 440, type = "sine", duration = 0.15, volume = 0.3, delay = 0, sweepTo = null }) {
    const ctx = getCtx();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);

    if (sweepTo) {
      osc.frequency.exponentialRampToValueAtTime(sweepTo, ctx.currentTime + delay + duration);
    }

    const peak = volume * sfxVolume;
    gain.gain.setValueAtTime(0, ctx.currentTime + delay);
    gain.gain.linearRampToValueAtTime(peak, ctx.currentTime + delay + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration + 0.02);
  }

  /* ---------- SFX LIBRARY (synthesized) ---------- */
  const SFX = {
    // Soft UI click — short tick
    click() {
      tone({ freq: 900, type: "sine", duration: 0.05, volume: 0.18 });
    },

    // Correct find — bright chime (two notes)
    correct() {
      tone({ freq: 880, type: "sine", duration: 0.12, volume: 0.3, delay: 0 });
      tone({ freq: 1320, type: "sine", duration: 0.18, volume: 0.3, delay: 0.1 });
    },

    // Wrong click — low buzz
    wrong() {
      tone({ freq: 220, type: "sawtooth", duration: 0.18, volume: 0.25, sweepTo: 140 });
    },

    // Hint — magical upward shimmer
    hint() {
      tone({ freq: 660, type: "triangle", duration: 0.1, volume: 0.22, delay: 0 });
      tone({ freq: 880, type: "triangle", duration: 0.12, volume: 0.22, delay: 0.08 });
      tone({ freq: 1100, type: "triangle", duration: 0.14, volume: 0.22, delay: 0.16 });
    },

    // Timer warning — short pulse
    warn() {
      tone({ freq: 1000, type: "square", duration: 0.06, volume: 0.15 });
    },

    // Win — small arpeggio (C E G C)
    win() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((f, i) => {
        tone({ freq: f, type: "triangle", duration: 0.2, volume: 0.28, delay: i * 0.12 });
      });
    },

    // Lose — descending minor
    lose() {
      const notes = [660, 560, 460, 360];
      notes.forEach((f, i) => {
        tone({ freq: f, type: "triangle", duration: 0.22, volume: 0.28, delay: i * 0.14 });
      });
    }
  };

  /* ---------- INIT ---------- */
  function init() {
    if (initialized) return;
    initialized = true;

    // Load saved settings
    try {
      const saved = JSON.parse(localStorage.getItem("ch_audio") || "{}");
      musicOn = saved.musicOn !== false;
      sfxOn = saved.sfxOn !== false;
      musicVolume = saved.musicVolume ?? 0.5;
      sfxVolume = saved.sfxVolume ?? 0.6;
    } catch (e) { /* ignore */ }

    music.volume = musicVolume;

    // Autoplay: start music on first user interaction
    const startMusic = () => {
      if (musicStarted || !musicOn) return;
      musicStarted = true;
      music.play().catch(() => {});
      getCtx(); // warm up audio context for SFX
      document.removeEventListener("click", startMusic);
      document.removeEventListener("keydown", startMusic);
      document.removeEventListener("touchstart", startMusic);
    };
    document.addEventListener("click", startMusic);
    document.addEventListener("keydown", startMusic);
    document.addEventListener("touchstart", startMusic);

    // Try immediate play (may be blocked by browser policy)
    music.play().catch(() => {});

    console.log("[Audio] init() called (synth SFX)");
  }

  /* ---------- PERSISTENCE ---------- */
  function save() {
    localStorage.setItem("ch_audio", JSON.stringify({
      musicOn, sfxOn, musicVolume, sfxVolume
    }));
  }

  /* ---------- MUSIC ---------- */
  function playMusic() {
    if (!musicOn) return;
    musicStarted = true;
    music.play().catch(() => {});
  }
  function pauseMusic() { music.pause(); }
  function toggleMusic() {
    musicOn = !musicOn;
    if (musicOn) {
      musicStarted = true;
      music.play().catch(() => {});
    } else {
      music.pause();
    }
    save();
    return musicOn;
  }

  /* ---------- SFX ---------- */
  function toggleSfx() {
    sfxOn = !sfxOn;
    save();
    return sfxOn;
  }
  function play(name) {
    if (!sfxOn) return;
    const fn = SFX[name];
    if (fn) {
      try { fn(); } catch (e) { /* ignore */ }
    }
  }

  /* ---------- VOLUME ---------- */
  function setMusicVolume(v) {
    musicVolume = Math.max(0, Math.min(1, Number(v) || 0));
    music.volume = musicVolume;
    save();
  }
  function setSfxVolume(v) {
    sfxVolume = Math.max(0, Math.min(1, Number(v) || 0));
    save();
  }

  return {
    init,
    playMusic,
    pauseMusic,
    toggleMusic,
    toggleSfx,
    setMusicVolume,
    setSfxVolume,
    play,
    get state() {
      return { musicOn, sfxOn, musicVolume, sfxVolume };
    }
  };
})();