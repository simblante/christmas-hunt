/* ============================================================
   CHRISTMAS HUNT — GAME ENGINE
   ------------------------------------------------------------
   Modes: "hidden" (Hidden Object Hunt) | "missing" (Find What's Missing)
   API expected by app.js:
     - Game.startHidden(idx, callback)
     - Game.startMissing(idx, callback)
     - Game.useHint()
     - Game.togglePause() → boolean
     - Game.restart()
     - Game.quit()
     - Game.togglePicker() → boolean
     - Game.handlePickerClick(event)
   ========================================================== */
const Game = (() => {
  const $ = id => document.getElementById(id);

  /* ---------- STATE ---------- */
  let state = {
    mode: "hidden",
    levelIdx: 0,
    found: new Set(),
    mistakes: 0,
    hintsUsed: 0,
    hintsLeft: 2,
    seconds: 0,
    timeLimit: 0,
    timerId: null,
    paused: false,
    running: false,
    finished: false,
    pickerOn: false,
    score: 0
  };

  let currentLevel = null;
  let onComplete = null; // callback from app.js

  /* ---------- CLEANUP ---------- */
  function cleanup() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
    state.running = false;
  }

  /* ---------- START HIDDEN MODE ---------- */
  function startHidden(levelIdx, callback) {
    cleanup();
    onComplete = callback || null;
    currentLevel = LEVELS[levelIdx];
    if (!currentLevel) return;

    state = {
      ...state,
      mode: "hidden",
      levelIdx,
      found: new Set(),
      mistakes: 0,
      hintsUsed: 0,
      hintsLeft: 2,
      paused: false,
      running: false,
      finished: false,
      pickerOn: false,
      score: 0
    };
    state.seconds = currentLevel.time;
    state.timeLimit = currentLevel.time;

    renderHiddenLevel();
    startTimer();
    state.running = true;
  }

  /* ---------- START MISSING MODE ---------- */
  function startMissing(levelIdx, callback) {
    cleanup();
    onComplete = callback || null;
    currentLevel = MISSING_LEVELS[levelIdx];
    if (!currentLevel) return;

    state = {
      ...state,
      mode: "missing",
      levelIdx,
      found: new Set(),
      mistakes: 0,
      hintsUsed: 0,
      hintsLeft: 2,
      paused: false,
      running: false,
      finished: false,
      pickerOn: false,
      score: 0
    };
    state.seconds = currentLevel.time;
    state.timeLimit = currentLevel.time;

    renderMissingLevel();
    startTimer();
    state.running = true;
  }

  /* ============================================================
     HIDDEN MODE RENDER
     ============================================================ */
  function renderHiddenLevel() {
    const l = currentLevel;

    // HUD header
    const worldNum = Math.floor(state.levelIdx / 4) + 1;
    $("worldTag").textContent = `World ${worldNum} · ${l.world}`;
    $("levelName").textContent = l.title;

    // Scene image
    const img = $("sceneImg");
    img.onerror = () => {
      img.style.display = "none";
      const msg = $("sceneMsg");
      if (msg) {
        msg.classList.remove("hidden");
        msg.textContent = `Missing scene image: ${l.image}`;
      }
    };
    img.onload = () => {
      img.style.display = "block";
      const msg = $("sceneMsg");
      if (msg) msg.classList.add("hidden");
    };
    img.src = l.image;

    // Panels
    $("checklistPanel")?.classList.remove("hidden");
    $("missingInfo")?.classList.add("hidden");

    // Build hotspots
    const layer = $("hotspotLayer");
    layer.innerHTML = "";
    l.objects.forEach(o => {
      const b = document.createElement("button");
      b.className = "hotspot";
      b.style.left = o.x + "%";
      b.style.top = o.y + "%";
      b.style.width = (o.size || 40) + "px";
      b.style.height = (o.size || 40) + "px";
      b.setAttribute("aria-label", "Find " + o.name);
      b.addEventListener("click", e => {
        e.stopPropagation();
        hitObject(o.id, b, e);
      });
      layer.appendChild(b);
    });

    // Build name-only checklist
    renderChecklist();
    updateHud();
  }

  /* ============================================================
     NAME-ONLY CHECKLIST (NEW — with index, checkmark, progress)
     ============================================================ */
  function renderChecklist() {
    const cl = $("checklist");
    if (!cl) return;
    cl.innerHTML = "";
    const l = currentLevel;

    l.objects.forEach((o, idx) => {
      const li = document.createElement("div");
      li.className = "check-item";
      li.dataset.id = o.id;

      li.innerHTML =
        `<span class="check-index">${String(idx + 1).padStart(2, "0")}</span>` +
        `<span class="check-name">${o.name}</span>` +
        `<span class="check-mark">✓</span>`;

      // Clicking a checklist item briefly highlights it
      li.addEventListener("click", () => {
        if (state.found.has(o.id)) return;
        li.classList.add("pulse");
        setTimeout(() => li.classList.remove("pulse"), 800);
      });

      cl.appendChild(li);
    });

    updateMissionProgress();
  }

  function updateMissionProgress() {
    if (!currentLevel) return;
    const total = currentLevel.objects.length;
    const found = state.found.size;
    const countEl = $("missionCount");
    const barEl = $("missionProgressBar");
    if (countEl) countEl.textContent = `${found} / ${total}`;
    if (barEl) barEl.style.width = (total ? (found / total) * 100 : 0) + "%";
  }

  function markChecklistItemFound(id) {
    const item = document.querySelector(`.check-item[data-id="${id}"]`);
    if (item) item.classList.add("found");
    updateMissionProgress();
  }

  /* ============================================================
     HIT OBJECT (correct click)
     ============================================================ */
  function hitObject(id, button, event) {
    if (state.paused || state.finished || state.found.has(id)) return;
    state.found.add(id);

    button.classList.add("found");
    markChecklistItemFound(id);
    AudioManager.play("correct");

    // Floating "+points" feedback
    const points = 100;
    state.score += points;
    spawnFloatScore(event, `+${points}`);

    updateHud();

    if (state.found.size === currentLevel.objects.length) {
      completeLevel();
    }
  }

  /* ---------- FLOATING SCORE ---------- */
  function spawnFloatScore(e, text) {
    try {
      const el = document.createElement("div");
      el.className = "float-score";
      el.textContent = text;
      const x = (e && e.clientX) || window.innerWidth / 2;
      const y = (e && e.clientY) || window.innerHeight / 2;
      el.style.left = x + "px";
      el.style.top = y + "px";
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1200);
    } catch (err) { /* ignore */ }
  }

  /* ============================================================
     MISSED CLICK
     ============================================================ */
  function miss() {
    if (state.paused || state.finished) return;
    state.mistakes++;
    updateHud();
    AudioManager.play("wrong");
  }

  /* ============================================================
     MISSING MODE RENDER (two-pane comparison)
     ============================================================ */
  function renderMissingLevel() {
    const l = currentLevel;

    const worldNum = Math.floor(state.levelIdx / 2) + 1;
    $("worldTag").textContent = `World ${worldNum} · ${l.world}`;
    $("levelName").textContent = l.title;

    $("checklistPanel")?.classList.add("hidden");
    $("missingInfo")?.classList.remove("hidden");
    const remaining = $("missingRemaining");
    if (remaining) remaining.textContent = l.spots.length;

    // Build two panes in #sceneBox
    const box = $("sceneBox");
    box.classList.add("two-pane");
    box.innerHTML = `
      <div class="pane"><img class="pane-img" src="${l.imageA}" alt="Picture A"></div>
      <div class="pane" id="paneB">
        <img class="pane-img" src="${l.imageB}" alt="Picture B">
        <div id="hotspotLayer" class="hotspot-layer"></div>
      </div>`;

    const layer = document.getElementById("hotspotLayer");
    l.spots.forEach((s, idx) => {
      const b = document.createElement("button");
      b.className = "hotspot spot-missing";
      b.style.left = s.x + "%";
      b.style.top = s.y + "%";
      b.style.width = "36px";
      b.style.height = "36px";
      b.setAttribute("aria-label", `Difference ${idx + 1}`);
      b.addEventListener("click", e => {
        e.stopPropagation();
        hitMissing(idx, b, e);
      });
      layer.appendChild(b);
    });

    updateHud();
  }

  function hitMissing(idx, button, event) {
    if (state.paused || state.finished || state.found.has(idx)) return;
    state.found.add(idx);
    button.classList.add("found");
    AudioManager.play("correct");
    state.score += 100;
    spawnFloatScore(event, "+100");

    const remaining = $("missingRemaining");
    if (remaining) remaining.textContent = Math.max(0, currentLevel.spots.length - state.found.size);
    updateHud();

    if (state.found.size === currentLevel.spots.length) {
      completeLevel();
    }
  }

  /* ============================================================
     HUD UPDATE
     ============================================================ */
  function updateHud() {
    const total = state.mode === "hidden"
      ? currentLevel.objects.length
      : currentLevel.spots.length;

    const foundEl = $("hudFound");
    if (foundEl) foundEl.textContent = `${state.found.size}/${total}`;

    const scoreEl = $("hudScore");
    if (scoreEl) scoreEl.textContent = state.score;

    const timerEl = $("hudTimer");
    if (timerEl) timerEl.textContent = formatTime(state.seconds);

    // Legacy IDs (if present)
    const legacyFound = $("foundCount");
    if (legacyFound) legacyFound.textContent = `${state.found.size} / ${total}`;

    const legacyMistakes = $("mistakes");
    if (legacyMistakes) legacyMistakes.textContent = "Mistakes: " + state.mistakes;

    const hintCount = $("hintCount");
    if (hintCount) hintCount.textContent = `(${state.hintsLeft})`;

    // Generic progress bar
    const gameProgress = $("gameProgress");
    if (gameProgress) {
      gameProgress.style.width = total ? (state.found.size / total * 100) + "%" : "0%";
    }

    // Missing mode bar
    const missingBar = $("missingBar");
    if (missingBar && state.mode === "missing") {
      missingBar.style.width = total ? (state.found.size / total * 100) + "%" : "0%";
    }
  }

  /* ============================================================
     TIMER
     ============================================================ */
  function startTimer() {
    if (state.timerId) clearInterval(state.timerId);
    state.timerId = setInterval(() => {
      if (state.paused || state.finished) return;
      state.seconds--;
      updateHud();

      // Warn when low (≤10s)
      if (state.seconds <= 10 && state.seconds > 0) {
        AudioManager.play("warn");
      }

      if (state.seconds <= 0) {
        clearInterval(state.timerId);
        state.timerId = null;
        state.finished = true;
        endLevel(false);
      }
    }, 1000);
  }

  function formatTime(s) {
    if (s < 0) s = 0;
    const m = String(Math.floor(s / 60)).padStart(2, "0");
    const sec = String(s % 60).padStart(2, "0");
    return `${m}:${sec}`;
  }

  /* ============================================================
     LEVEL COMPLETE
     ============================================================ */
  function completeLevel() {
    if (state.finished) return;
    state.finished = true;
    state.running = false;
    clearInterval(state.timerId);
    state.timerId = null;
    AudioManager.play("win");
    endLevel(true);
  }

    function endLevel(won) {
    const total = state.mode === "hidden"
      ? currentLevel.objects.length
      : currentLevel.spots.length;

    const timeUsed = state.timeLimit - state.seconds;
    let scoreData = { score: state.score, stars: 1 };

    if (won && typeof Scoring !== "undefined" && Scoring.calculate) {
      scoreData = Scoring.calculate({
        level: currentLevel.id || state.levelIdx + 1,
        timeLimit: state.timeLimit,
        timeLeft: state.seconds,
        mistakes: state.mistakes,
        hintsUsed: state.hintsUsed
      });
    }

    const isFinalLevel = state.levelIdx === LEVELS.length - 1;

    const payload = {
      won,
      mode: state.mode,
      levelId: currentLevel.id || state.levelIdx + 1,
      levelIdx: state.levelIdx,
      score: scoreData.score,
      stars: scoreData.stars,
      time: timeUsed,
      found: state.found.size,
      total,
      mistakes: state.mistakes,
      hintsUsed: state.hintsUsed,
      isFinalLevel
    };

    if (typeof onComplete === "function") {
      onComplete(payload);
    }
  }
  /* ============================================================
     HINT
     ============================================================ */
  function useHint() {
    if (state.paused || state.finished || state.hintsLeft <= 0) return;

    if (state.mode === "hidden") {
      const target = currentLevel.objects.find(o => !state.found.has(o.id));
      if (!target) return;
      state.hintsLeft--;
      state.hintsUsed++;
      state.score = Math.max(0, state.score - 50);

      // Brief highlight on the hotspot
      const layer = $("hotspotLayer");
      if (layer) {
        const targetSpot = [...layer.children].find(b => {
          const left = parseFloat(b.style.left);
          const top = parseFloat(b.style.top);
          return Math.abs(left - target.x) < 0.01 && Math.abs(top - target.y) < 0.01;
        });
        if (targetSpot) {
          targetSpot.classList.add("found");
          setTimeout(() => {
            if (!state.found.has(target.id)) targetSpot.classList.remove("found");
          }, 900);
        }
      }

      // Also pulse the checklist item
      const item = document.querySelector(`.check-item[data-id="${target.id}"]`);
      if (item) {
        item.classList.add("pulse");
        setTimeout(() => item.classList.remove("pulse"), 800);
      }

      AudioManager.play("hint");
      updateHud();
    } else if (state.mode === "missing") {
      const idx = currentLevel.spots.findIndex((_, i) => !state.found.has(i));
      if (idx < 0) return;
      state.hintsLeft--;
      state.hintsUsed++;
      state.score = Math.max(0, state.score - 50);

      const layer = document.getElementById("hotspotLayer");
      if (layer) {
        const targetSpot = layer.children[idx];
        if (targetSpot) {
          targetSpot.classList.add("found");
          setTimeout(() => {
            if (!state.found.has(idx)) targetSpot.classList.remove("found");
          }, 900);
        }
      }

      AudioManager.play("hint");
      updateHud();
    }
  }

  /* ============================================================
     PAUSE / RESUME
     ============================================================ */
  function togglePause() {
    if (state.finished) return false;
    state.paused = !state.paused;
    return state.paused;
  }

  /* ============================================================
     RESTART
     ============================================================ */
  function restart() {
    if (state.mode === "hidden") {
      startHidden(state.levelIdx, onComplete);
    } else {
      startMissing(state.levelIdx, onComplete);
    }
  }

  /* ============================================================
     QUIT
     ============================================================ */
  function quit() {
    cleanup();
    state.paused = false;
    state.finished = true;
  }

  /* ============================================================
     COORDINATE PICKER (press C)
     ============================================================ */
  function togglePicker() {
    state.pickerOn = !state.pickerOn;
    const box = $("sceneBox");
    if (box) box.style.cursor = state.pickerOn ? "crosshair" : "";
    return state.pickerOn;
  }

  function handlePickerClick(e) {
    if (!state.pickerOn) return;
    const box = $("sceneBox");
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    console.log(`[Picker] { x: ${x.toFixed(1)}, y: ${y.toFixed(1)} }`);
  }

  /* ============================================================
     PUBLIC API
     ============================================================ */
  return {
    startHidden,
    startMissing,
    useHint,
    togglePause,
    restart,
    quit,
    togglePicker,
    handlePickerClick,
    miss,
    get state() { return state; }
  };
})();