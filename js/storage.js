/* ==========================================================
   STORAGE — Local progress + attempts per level (max 2)
   ========================================================== */
const Storage = (() => {
  const KEY = "ch_progress_v1";
  const MAX_ATTEMPTS = 2;

  function defaults() {
    return {
      unlockedHidden: 1,
      unlockedMissing: 1,
      best: {},
      stars: {},
      attempts: {},
      locked: {}
    };
  }

  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY));
      if (!raw || typeof raw !== "object") return defaults();
      return {
        unlockedHidden: raw.unlockedHidden || 1,
        unlockedMissing: raw.unlockedMissing || 1,
        best: raw.best || {},
        stars: raw.stars || {},
        attempts: raw.attempts || {},
        locked: raw.locked || {}
      };
    } catch (e) {
      return defaults();
    }
  }

  function save(p) {
    localStorage.setItem(KEY, JSON.stringify(p));
  }

  /* ---------- MARK LEVEL COMPLETE ---------- */
  function markLevelComplete(mode, levelId, score, stars) {
    const p = load();
    const key = `${mode}_${levelId}`;
    if (!p.best[key] || score > p.best[key]) p.best[key] = score;
    if (!p.stars[key] || stars > p.stars[key]) p.stars[key] = stars;
    if (mode === "hidden") p.unlockedHidden = Math.max(p.unlockedHidden, levelId + 1);
    if (mode === "missing") p.unlockedMissing = Math.max(p.unlockedMissing, levelId + 1);

    // Reset attempts kapag natapos (success)
    p.attempts[key] = 0;
    delete p.locked[key];

    save(p);
    return p;
  }

  /* ---------- RECORD FAILED ATTEMPT ---------- */
  function recordFailedAttempt(mode, levelId) {
    const p = load();
    const key = `${mode}_${levelId}`;
    p.attempts[key] = (p.attempts[key] || 0) + 1;

    if (p.attempts[key] >= MAX_ATTEMPTS) {
      p.locked[key] = true;
    }
    save(p);
    return {
      attempts: p.attempts[key],
      locked: !!p.locked[key],
      remaining: Math.max(0, MAX_ATTEMPTS - p.attempts[key])
    };
  }

  /* ---------- GETTERS ---------- */
  function getAttempts(mode, levelId) {
    const p = load();
    return p.attempts[`${mode}_${levelId}`] || 0;
  }

  function getRemainingAttempts(mode, levelId) {
    return Math.max(0, MAX_ATTEMPTS - getAttempts(mode, levelId));
  }

  /* ⭐ IMPORTANT: nagche-check din ng attempts >= MAX_ATTEMPTS */
  function isLevelLocked(mode, levelId) {
    const p = load();
    const key = `${mode}_${levelId}`;
    return !!p.locked[key] || (p.attempts[key] || 0) >= MAX_ATTEMPTS;
  }

  function resetAttempts(mode, levelId) {
    const p = load();
    const key = `${mode}_${levelId}`;
    p.attempts[key] = 0;
    delete p.locked[key];
    save(p);
    return true;
  }

  function getBest(mode, levelId) {
    const p = load();
    return p.best[`${mode}_${levelId}`] || 0;
  }

  function getStars(mode, levelId) {
    const p = load();
    return p.stars[`${mode}_${levelId}`] || 0;
  }

  function getUnlocked(mode) {
    const p = load();
    return mode === "hidden" ? p.unlockedHidden : p.unlockedMissing;
  }

  function clearProgress() {
    if (confirm("This will erase all local progress. Continue?")) {
      localStorage.removeItem(KEY);
      return true;
    }
    return false;
  }

  return {
    load, save,
    markLevelComplete,
    recordFailedAttempt,
    getAttempts,
    getRemainingAttempts,
    isLevelLocked,
    resetAttempts,
    getBest,
    getStars,
    getUnlocked,
    clearProgress,
    MAX_ATTEMPTS
  };
})();