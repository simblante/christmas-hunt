/* ==========================================================
   APP.JS — UI wiring, navigation, settings, leaderboard, multiplayer
   + Multiplayer locked until all 20 Solo levels complete
   + Grand Finale message on Level 20
   + 2 attempts per level (lock after 2 fails)
   ========================================================== */
document.addEventListener("DOMContentLoaded", function () {
  function $(id) { return document.getElementById(id); }
  function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  injectIcons();
  AudioManager.init();
  Leaderboard.init();
  Multiplayer.init();

  /* ============================================================
     PLAYER NAME — ALL CAPS + SAVE
     ============================================================ */
  var nameInput = $("playerNameInput");
  var saveNameBtn = $("saveNameBtn");
  var nameSavedMsg = $("nameSavedMsg");

  function normalizeName(s) {
    return String(s || "").trim().toUpperCase().slice(0, 24);
  }

  function showNameMsg(text, type) {
    if (!nameSavedMsg) return;
    nameSavedMsg.textContent = text;
    nameSavedMsg.className = "name-saved-msg " + (type || "info");
  }

  if (nameInput) {
    var saved = localStorage.getItem("ch_player_name") || "";
    nameInput.value = normalizeName(saved);

    nameInput.addEventListener("input", function () {
      var pos = nameInput.selectionStart;
      nameInput.value = nameInput.value.toUpperCase();
      nameInput.setSelectionRange(pos, pos);
    });
  }

  if (saveNameBtn) {
    saveNameBtn.addEventListener("click", async function () {
      AudioManager.play("click");
      var clean = normalizeName(nameInput.value);
      if (!clean) {
        showNameMsg("Enter a name", "error");
        return;
      }

      nameInput.value = clean;
      localStorage.setItem("ch_player_name", clean);

      if (Leaderboard.isConfigured() && Leaderboard.updateName) {
        showNameMsg("Saving…", "info");
        var result = await Leaderboard.updateName(clean);
        if (result.ok) {
          showNameMsg(result.updated ? "Saved ✓" : "Saved (applies on next score)", "success");
        } else {
          showNameMsg("Save failed: " + result.reason, "error");
        }
      } else {
        showNameMsg("Saved (offline)", "info");
      }

      setTimeout(function () {
        if (nameSavedMsg) nameSavedMsg.textContent = "";
      }, 3500);
    });
  }

  /* ============================================================
     NAVIGATION
     ============================================================ */
  function showScreen(id) {
    $$(".screen").forEach(function (s) {
      s.classList.remove("active");
      s.classList.add("hidden");
    });
    var el = $(id);
    if (el) {
      el.classList.remove("hidden");
      el.classList.add("active");
    }
    window.scrollTo(0, 0);
  }

  $$("[data-nav]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      AudioManager.play("click");
      showScreen("screenHome");
    });
  });

  $("btnPlaySolo").addEventListener("click", function () {
    AudioManager.play("click");
    openLevelSelect("hidden");
  });

  /* ============================================================
     MULTIPLAYER — LOCKED UNTIL ALL 20 SOLO LEVELS COMPLETE
     ============================================================ */
  $("btnMultiplayer").addEventListener("click", function () {
    AudioManager.play("click");

    var unlocked = Storage.getUnlocked("hidden");
    if (unlocked < 20) {
      openModal(
        "Multiplayer Locked",
        '<p class="muted">Complete all <b>20 Solo levels</b> to unlock 1v1 Multiplayer.</p>' +
        '<p class="muted">Progress: <b>' + (unlocked - 1) + ' / 20</b> levels completed.</p>',
        [{ label: "Got it", action: closeModal, primary: true }]
      );
      return;
    }

    showScreen("screenMultiplayer");
    if (!Multiplayer.isConfigured()) {
      $("mpStatus").textContent = "Firebase not configured. See README for setup.";
      $("mpStatus").className = "mp-status error";
    } else {
      $("mpStatus").textContent = "Ready. Create or join a room.";
      $("mpStatus").className = "mp-status";
    }
  });

  $("btnLeaderboard").addEventListener("click", async function () {
    AudioManager.play("click");
    showScreen("screenLeaderboard");
    await renderLeaderboard();
  });

  $("btnHowTo").addEventListener("click", function () {
    AudioManager.play("click");
    showScreen("screenHowTo");
  });

  $("btnSettingsHome").addEventListener("click", function () { openSettings(); });
  $("settingsBtn").addEventListener("click", function () { openSettings(); });

  $("homeNavBtn").addEventListener("click", function () {
    AudioManager.play("click");
    Game.quit();
    showScreen("screenHome");
  });

  /* ============================================================
     LEVEL SELECT
     ============================================================ */
  function openLevelSelect(mode) {
    $("levelSelectMode").textContent = "Hidden Object Hunt";
    renderLevelGrid("hidden");
    showScreen("screenLevels");
  }

  function renderLevelGrid(mode) {
    var grid = $("levelGrid");
    grid.innerHTML = "";
    var levels = LEVELS;
    var unlocked = Storage.getUnlocked("hidden");

    levels.forEach(function (lvl, idx) {
      var levelId = idx + 1;
      var isLocked = levelId > unlocked;
      var remaining = Storage.getRemainingAttempts("hidden", levelId);
      var isAttemptsLocked = Storage.isLevelLocked("hidden", levelId);
      var stars = Storage.getStars("hidden", levelId);
      var best = Storage.getBest("hidden", levelId);

      var card = document.createElement("div");
      card.className = "level-card" + (isLocked || isAttemptsLocked ? " locked" : "");

      var starsHtml = "";
      for (var i = 0; i < 3; i++) {
        starsHtml += '<svg viewBox="0 0 24 24" class="' + (i < stars ? "on" : "off") +
          '" fill="currentColor"><path d="m12 3 2.7 5.7 6.3.9-4.6 4.4 1.1 6.3L12 17.6 6.5 20.3l1.1-6.3L3 9.6l6.3-.9z"/></svg>';
      }

      var attemptsHtml = "";
      if (!isLocked) {
        if (isAttemptsLocked) {
          attemptsHtml = '<div class="lv-locked-msg">🔒 Locked (0/2 attempts)</div>';
        } else {
          attemptsHtml = '<div class="lv-attempts">Attempts left: ' + remaining + ' / 2</div>';
        }
      }

      card.innerHTML =
        '<div class="lv-world">' + lvl.world + '</div>' +
        '<div class="lv-num">' + levelId + '</div>' +
        '<div class="lv-name">' + lvl.title + '</div>' +
        '<div class="lv-stars">' + starsHtml + '</div>' +
        (best ? '<div class="lv-best">Best: ' + best + '</div>' : '') +
        attemptsHtml;

      if (!isLocked && !isAttemptsLocked) {
        card.addEventListener("click", function () {
          AudioManager.play("click");
          startLevel("hidden", idx);
        });
      } else if (isAttemptsLocked) {
        card.style.cursor = "pointer";
        card.addEventListener("click", function () {
          AudioManager.play("click");
          openModal(
            "Reset Level?",
            '<p class="muted">This level is locked because you used all 2 attempts.</p>' +
            '<p class="muted">Reset attempts to try again?</p>',
            [
              { label: "Cancel", action: closeModal },
              { label: "Reset & Try Again", action: function () {
                closeModal();
                Storage.resetAttempts("hidden", levelId);
                renderLevelGrid("hidden");
              }, primary: true }
            ]
          );
        });
      }
      grid.appendChild(card);
    });
  }

  function startLevel(mode, idx) {
    showScreen("screenGame");
    Game.startHidden(idx, handleLevelEnd);
  }

  /* ============================================================
     LEVEL END — storage + leaderboard + FINALE + 2 attempts
     ============================================================ */
  function handleLevelEnd(payload) {
    if (payload.won) {
      Storage.markLevelComplete("hidden", payload.levelId, payload.score, payload.stars);

      if (Leaderboard.isConfigured()) {
        var playerName = normalizeName(localStorage.getItem("ch_player_name") || "GUEST");
        Leaderboard.submitScore({
          playerName: playerName,
          score: payload.score,
          time: payload.time,
          mistakes: payload.mistakes,
          hints: payload.hintsUsed,
          levelId: payload.levelId,
          stars: payload.stars
        }).then(function (ok) {
          if (ok) console.log("[App] Score submitted to leaderboard.");
        });
      }
    } else {
      var result = Storage.recordFailedAttempt("hidden", payload.levelId);
      console.log("[App] Failed attempt recorded:", result);
    }

    if (payload.won && payload.isFinalLevel) {
      showFinalMessage(payload);
      return;
    }

    renderResults(payload);
    showScreen("screenResults");
  }

  /* ============================================================
     RESULTS SCREEN (isang beses lang, may retry blocking)
     ============================================================ */
  function renderResults(p) {
    $("resultsTitle").textContent = p.won ? "Level Complete!" : "Time's Up!";
    $("rScore").textContent = p.score;
    $("rTime").textContent = p.time + "s";
    $("rFound").textContent = p.found + "/" + p.total;
    $("rMistakes").textContent = p.mistakes;
    $("rHints").textContent = p.hintsUsed;
    var best = Storage.getBest("hidden", p.levelId);
    $("rBest").textContent = Math.max(best, p.score);

    var starsEl = $("resultsStars");
    starsEl.innerHTML = "";
    for (var i = 0; i < 3; i++) {
      var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      if (i < p.stars) svg.classList.add("on");
      svg.innerHTML = '<path d="m12 3 2.7 5.7 6.3.9-4.6 4.4 1.1 6.3L12 17.6 6.5 20.3l1.1-6.3L3 9.6l6.3-.9z" fill="currentColor"/>';
      starsEl.appendChild(svg);
    }

    var levels = LEVELS;
    var isLast = p.levelIdx >= levels.length - 1;
    $("btnNext").style.display = (p.won && !isLast) ? "" : "none";

    // ⭐ RETRY blocking if locked
    var isLocked = Storage.isLevelLocked("hidden", p.levelId);
    var btnRetry = $("btnRetry");
    if (isLocked && !p.won) {
      btnRetry.disabled = true;
      btnRetry.style.opacity = ".45";
      btnRetry.style.cursor = "not-allowed";
      btnRetry.textContent = "Locked (0/2)";
      btnRetry.onclick = function () {
        AudioManager.play("wrong");
        openModal(
          "Level Locked",
          '<p class="muted">You used all 2 attempts. Level <b>' + p.levelId + '</b> is locked.</p>' +
          '<p class="muted">Go back to Level Select and reset the level to try again.</p>',
          [{ label: "OK", action: closeModal, primary: true }]
        );
      };
    } else {
      btnRetry.disabled = false;
      btnRetry.style.opacity = "";
      btnRetry.style.cursor = "";
      btnRetry.textContent = "Retry";
      btnRetry.onclick = function () {
        AudioManager.play("click");
        startLevel("hidden", p.levelIdx);
      };
    }

    $("btnNext").onclick = function () {
      AudioManager.play("click");
      if (!isLast) startLevel("hidden", p.levelIdx + 1);
    };
    $("btnHome").onclick = function () {
      AudioManager.play("click");
      Game.quit();
      showScreen("screenHome");
    };
  }

  /* ============================================================
     GRAND FINALE
     ============================================================ */
  function showFinalMessage(payload) {
    var playerName = normalizeName(localStorage.getItem("ch_player_name") || "GUEST");

    var totalScore = 0;
    for (var i = 1; i <= 20; i++) {
      totalScore += Storage.getBest("hidden", i) || 0;
    }

    openModal(
      "CONGRATULATIONS!",
      '<div class="final-msg">' +
        '<p class="final-eyebrow">YOU DID IT!</p>' +
        '<p class="final-text">All <b>20 Levels</b> Complete!</p>' +
        '<p class="final-name">' + escapeHtml(playerName) + '</p>' +
        '<p class="final-score">Total Score: <b>' + totalScore.toLocaleString() + '</b></p>' +
        '<p class="final-merry">Merry Christmas &amp; Happy Holidays!</p>' +
      '</div>',
      [
        { label: "Back to Home", action: function () { closeModal(); Game.quit(); showScreen("screenHome"); }, primary: true }
      ],
      true
    );

    AudioManager.play("win");
  }

  /* ============================================================
     GAME CONTROLS
     ============================================================ */
  $("btnHint").addEventListener("click", function () {
    AudioManager.play("click");
    Game.useHint();
  });

  $("btnPause").addEventListener("click", function () {
    AudioManager.play("click");
    var paused = Game.togglePause();
    if (paused) showPauseModal();
    else closeModal();
  });

  $("btnRestart").addEventListener("click", function () {
    AudioManager.play("click");
    Game.restart();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key.toLowerCase() === "c") {
      var on = Game.togglePicker();
      console.log("[Picker]", on ? "ON — click on scene to log coords" : "OFF");
    }
  });
  $("sceneBox").addEventListener("click", function (e) {
    Game.handlePickerClick(e);
  }, true);

  /* ============================================================
     MODAL SYSTEM
     ============================================================ */
  var modalEl = $("modal");
  var modalTitle = $("modalTitle");
  var modalBody = $("modalBody");
  var modalActions = $("modalActions");
  var modalCloseBtn = $("modalClose");

  function openModal(title, bodyHtml, actions, hideClose) {
    if (!modalEl) return;
    modalTitle.textContent = title;
    modalBody.innerHTML = bodyHtml;
    modalActions.innerHTML = "";
    actions.forEach(function (a) {
      var btn = document.createElement("button");
      btn.className = "btn" + (a.primary ? " primary" : "");
      btn.textContent = a.label;
      btn.onclick = a.action;
      modalActions.appendChild(btn);
    });
    modalCloseBtn.style.display = hideClose ? "none" : "";
    modalEl.classList.remove("hidden");
  }

  function closeModal() {
    if (modalEl) modalEl.classList.add("hidden");
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
  if (modalEl) {
    modalEl.addEventListener("click", function (e) {
      if (e.target === modalEl) closeModal();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeModal();
  });

  function showPauseModal() {
    openModal("Paused",
      '<p class="muted">Take a break. Timer is stopped.</p>',
      [
        { label: "Resume", action: function () { Game.togglePause(); closeModal(); }, primary: true },
        { label: "Restart", action: function () { closeModal(); Game.restart(); } },
        { label: "Home", action: function () { closeModal(); Game.quit(); showScreen("screenHome"); } }
      ],
      true
    );
  }

  function openSettings() {
    AudioManager.play("click");
    var s = AudioManager.state;
    openModal("Settings",
      '<div class="settings-row"><span>Music</span><input type="checkbox" id="optMusic" ' + (s.musicOn ? "checked" : "") + '></div>' +
      '<div class="settings-row"><span>Sound Effects</span><input type="checkbox" id="optSfx" ' + (s.sfxOn ? "checked" : "") + '></div>' +
      '<div class="settings-row"><span>Music Volume</span><input type="range" id="optMusicVol" min="0" max="1" step="0.05" value="' + s.musicVolume + '"></div>' +
      '<div class="settings-row"><span>Sound Volume</span><input type="range" id="optSfxVol" min="0" max="1" step="0.05" value="' + s.sfxVolume + '"></div>' +
      '<div class="settings-row"><span>Fullscreen</span><button class="btn small" id="optFullscreen">Toggle</button></div>' +
      '<div class="settings-row"><span>Clear Progress</span><button class="btn small" id="optClear">Clear</button></div>',
      [{ label: "Close", action: closeModal, primary: true }]
    );

    setTimeout(function () {
      var m = $("optMusic"); if (m) m.addEventListener("change", function (e) {
        if (e.target.checked !== AudioManager.state.musicOn) AudioManager.toggleMusic();
        updateMusicBtn();
      });
      var sx = $("optSfx"); if (sx) sx.addEventListener("change", function (e) {
        if (e.target.checked !== AudioManager.state.sfxOn) AudioManager.toggleSfx();
        updateSoundBtn();
      });
      var mv = $("optMusicVol"); if (mv) mv.addEventListener("input", function (e) { AudioManager.setMusicVolume(Number(e.target.value)); });
      var sv = $("optSfxVol"); if (sv) sv.addEventListener("input", function (e) { AudioManager.setSfxVolume(Number(e.target.value)); });
      var fs = $("optFullscreen"); if (fs) fs.addEventListener("click", toggleFullscreen);
      var cl = $("optClear"); if (cl) cl.addEventListener("click", function () {
        if (Storage.clearProgress()) {
          closeModal();
          alert("Progress cleared. Reload to see changes.");
        }
      });
    }, 50);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(function () {});
    } else {
      document.exitFullscreen().catch(function () {});
    }
  }

  /* ============================================================
     AUDIO BUTTONS
     ============================================================ */
  function updateMusicBtn() {
    var on = AudioManager.state.musicOn;
    $("musicBtn").classList.toggle("active", on);
    $("musicBtn").classList.toggle("off", !on);
  }
  function updateSoundBtn() {
    var on = AudioManager.state.sfxOn;
    $("soundBtn").classList.toggle("active", on);
    $("soundBtn").classList.toggle("off", !on);
  }

  $("musicBtn").addEventListener("click", function () {
    AudioManager.toggleMusic();
    updateMusicBtn();
    AudioManager.play("click");
  });
  $("soundBtn").addEventListener("click", function () {
    AudioManager.toggleSfx();
    updateSoundBtn();
    AudioManager.play("click");
  });
  updateMusicBtn();
  updateSoundBtn();

  /* ============================================================
     LEADERBOARD
     ============================================================ */
  async function renderLeaderboard() {
    var body = $("leaderboardBody");
    if (!body) return;

    if (!Leaderboard.isConfigured()) {
      body.innerHTML =
        '<p class="muted">Leaderboard backend is not configured yet.<br><br>' +
        'Open README.md → "Firebase setup" for instructions.<br>' +
        'The game will still play offline and save progress locally.</p>';
      return;
    }

    body.innerHTML = '<p class="muted">Loading…</p>';
    var result = await Leaderboard.fetchTop(20);
    if (!result.ok || !result.entries.length) {
      body.innerHTML = '<p class="muted">No scores yet. Be the first!</p>';
      return;
    }

    function fmtTime(s) {
      s = Math.max(0, Math.floor(s || 0));
      var m = Math.floor(s / 60);
      var sec = s % 60;
      return m > 0 ? m + "m " + sec + "s" : sec + "s";
    }

    const crownGold = '<svg class="crown crown-gold" viewBox="0 0 24 24" fill="currentColor" title="1st Place"><path d="M2 18h20l-2-10-5 4-3-7-3 7-5-4z"/></svg>';
    const crownSilver = '<svg class="crown crown-silver" viewBox="0 0 24 24" fill="currentColor" title="2nd Place"><path d="M2 18h20l-2-10-5 4-3-7-3 7-5-4z"/></svg>';
    const crownBronze = '<svg class="crown crown-bronze" viewBox="0 0 24 24" fill="currentColor" title="3rd Place"><path d="M2 18h20l-2-10-5 4-3-7-3 7-5-4z"/></svg>';

    function getRankBadge(rank) {
      if (rank === 1) return crownGold;
      if (rank === 2) return crownSilver;
      if (rank === 3) return crownBronze;
      return '<span class="rank-num">' + rank + '</span>';
    }

    var html =
      '<div class="lb-row header">' +
        '<div>#</div>' +
        '<div>Player</div>' +
        '<div>Score</div>' +
        '<div>Total Time</div>' +
        '<div>Levels</div>' +
      '</div>';

    result.entries.forEach(function (e) {
      var rankClass = e.rank <= 3 ? " top-" + e.rank : "";
      html +=
        '<div class="lb-row' + rankClass + '">' +
          '<div class="rank">' + getRankBadge(e.rank) + '</div>' +
          '<div class="name">' + escapeHtml(e.playerName) + '</div>' +
          '<div class="score">' + (e.score || 0) + '</div>' +
          '<div class="totalTime">' + fmtTime(e.totalTime) + '</div>' +
          '<div class="levels">' + (e.levelsCompleted || 0) + '</div>' +
        '</div>';
    });
    body.innerHTML = html;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ============================================================
     MULTIPLAYER MATCH FLOW
     ============================================================ */
  (function initMultiplayerFlow() {
    if (typeof Multiplayer === "undefined") return;

    const mpRoom = $("mpRoom");
    const mpLobby = $("mpLobby");
    const mpWaiting = $("mpWaiting");
    const mpStartBox = $("mpStartBox");
    const mpMatch = $("mpMatch");
    const mpFinish = $("mpFinish");

    function showMpLobby() {
      if (mpLobby) mpLobby.classList.remove("hidden");
      if (mpRoom) mpRoom.classList.add("hidden");
    }
    function showMpRoom() {
      if (mpLobby) mpLobby.classList.add("hidden");
      if (mpRoom) mpRoom.classList.remove("hidden");
    }
    function setStatus(text, cls) {
      const el = $("mpStatus");
      if (!el) return;
      el.textContent = text;
      el.className = "mp-status" + (cls ? " " + cls : "");
    }

    $("btnCreateRoom")?.addEventListener("click", async () => {
      AudioManager.play("click");
      setStatus("Creating room…");
      const r = await Multiplayer.createRoom();
      if (!r.ok) { setStatus("Failed: " + r.reason, "error"); return; }
      $("mpRoomCode").textContent = r.code;
      $("mpShareCode").textContent = r.code;
      $("mpHostName").textContent = (localStorage.getItem("ch_player_name") || "HOST").toUpperCase();
      showMpRoom();
      Multiplayer.watchRoom(updateRoomUI);
    });

    $("btnJoinRoom")?.addEventListener("click", async () => {
      AudioManager.play("click");
      const code = $("joinCodeInput").value.trim().toUpperCase();
      if (!code) { setStatus("Enter a room code.", "error"); return; }
      setStatus("Joining…");
      const r = await Multiplayer.joinRoom(code);
      if (!r.ok) { setStatus("Failed: " + r.reason, "error"); return; }
      $("mpRoomCode").textContent = r.code;
      $("mpShareCode").textContent = r.code;
      showMpRoom();
      Multiplayer.watchRoom(updateRoomUI);
    });

    $("btnStartMatch")?.addEventListener("click", async () => {
      AudioManager.play("click");
      const ok = await Multiplayer.startMatch();
      if (!ok) $("mpStatus").textContent = "Could not start match.";
    });

    $("btnLeaveRoom")?.addEventListener("click", async () => {
      AudioManager.play("click");
      await Multiplayer.leaveRoom();
      showMpLobby();
      setStatus("Left room.");
    });

    $("btnRematch")?.addEventListener("click", async () => {
      AudioManager.play("click");
      await Multiplayer.requestRematch();
    });

    $("btnFinishHome")?.addEventListener("click", async () => {
      AudioManager.play("click");
      await Multiplayer.leaveRoom();
      showMpLobby();
      showScreen("screenHome");
    });

    function updateRoomUI(data) {
      if (!data) return;
      const host = data.host || {};
      const guest = data.guest || {};

      $("mpHostName").textContent = (host.name || "HOST").toUpperCase();
      $("mpGuestName").textContent = guest.uid ? (guest.name || "GUEST").toUpperCase() : "WAITING…";
      $("mpHostProgress").textContent = host.progress || 0;
      $("mpHostTotal").textContent = host.total || 0;
      $("mpGuestProgress").textContent = guest.progress || 0;
      $("mpGuestTotal").textContent = guest.total || 0;

      const hostPct = host.total ? (host.progress / host.total * 100) : 0;
      const guestPct = guest.total ? (guest.progress / guest.total * 100) : 0;
      $("mpHostBar").style.width = hostPct + "%";
      $("mpGuestBar").style.width = guestPct + "%";

      $("mpHostOnline").classList.toggle("online", !!host.online);
      $("mpGuestOnline").classList.toggle("online", !!guest.online);

      if (data.status === "waiting") {
        mpWaiting?.classList.remove("hidden");
        mpStartBox?.classList.add("hidden");
        mpMatch?.classList.add("hidden");
        mpFinish?.classList.add("hidden");
      } else if (data.status === "ready") {
        mpWaiting?.classList.add("hidden");
        mpMatch?.classList.add("hidden");
        mpFinish?.classList.add("hidden");
        if (Multiplayer.myRole === "host") {
          mpStartBox?.classList.remove("hidden");
        } else {
          mpStartBox?.classList.add("hidden");
          setStatus("Waiting for host to start…");
        }
      } else if (data.status === "playing") {
        mpWaiting?.classList.add("hidden");
        mpStartBox?.classList.add("hidden");
        mpFinish?.classList.add("hidden");
        if (!mpMatch || mpMatch.classList.contains("hidden")) {
          mpMatch?.classList.remove("hidden");
          startMpMatch(data.levelIndex);
        }
      } else if (data.status === "finished") {
        mpMatch?.classList.add("hidden");
        mpFinish?.classList.remove("hidden");
        const iWon = data.winner === Multiplayer.myRole;
        $("mpFinishTitle").textContent = iWon ? "You Win!" : "You Lost!";
        $("mpFinishText").textContent = iWon
          ? "You found everything first! 🎉"
          : "Your opponent finished first. Better luck next time!";
      }
    }

    let mpLevel = null;
    let mpFound = new Set();
    let mpTimer = null;
    let mpMistakes = 0;
    let mpSeconds = 0;

    function startMpMatch(levelIdx) {
      mpLevel = LEVELS[levelIdx] || LEVELS[0];
      mpFound = new Set();
      mpMistakes = 0;
      mpSeconds = mpLevel.time;

      const img = $("mpSceneImg");
      img.src = mpLevel.image;
      img.onerror = () => { img.style.display = "none"; };
      img.onload = () => { img.style.display = "block"; };

      const layer = $("mpHotspotLayer");
      layer.innerHTML = "";

      mpLevel.objects.forEach(o => {
        const b = document.createElement("button");
        b.className = "hotspot";
        b.style.left = o.x + "%";
        b.style.top = o.y + "%";
        b.style.width = (o.size || 40) + "px";
        b.style.height = (o.size || 40) + "px";
        b.setAttribute("aria-label", "Find " + o.name);
        b.addEventListener("click", (e) => {
          e.stopPropagation();
          if (mpFound.has(o.id)) return;
          mpFound.add(o.id);
          b.classList.add("found");
          AudioManager.play("correct");
          const total = mpLevel.objects.length;
          Multiplayer.updateProgress(mpFound.size, total, mpMistakes);
          if (mpFound.size === total) {
            clearInterval(mpTimer);
            Multiplayer.markFinished();
          }
        });
        layer.appendChild(b);
      });

      Multiplayer.updateProgress(0, mpLevel.objects.length, 0);

      clearInterval(mpTimer);
      mpTimer = setInterval(() => {
        mpSeconds--;
        if (mpSeconds <= 0) {
          clearInterval(mpTimer);
          Multiplayer.markFinished();
        }
      }, 1000);
    }

    $("homeNavBtn")?.addEventListener("click", () => {
      if (mpTimer) clearInterval(mpTimer);
    });
  })();

});