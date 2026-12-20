/* ==========================================================
   MULTIPLAYER — Real-time 1v1 via Firebase Realtime DB
   ========================================================== */
const Multiplayer = (() => {
  let rtdbFns = null;
  let rtdb = null;
  let myRole = null;        // "host" | "guest"
  let myUid = null;
  let roomCode = null;
  let roomListener = null;
  let currentRoomData = null;

  function init() {
    console.log("[Multiplayer] init() called");
    tryAttach();
    window.addEventListener("firebase-ready", tryAttach);
  }

  function tryAttach() {
    if (window.FirebaseApp && window.FirebaseApp.rtdb && !rtdb) {
      rtdb = window.FirebaseApp.rtdb;
      myUid = window.FirebaseApp.auth?.currentUser?.uid || null;
      console.log("[Multiplayer] Attached to RTDB.");
    }
  }

  function isConfigured() {
    return !!(window.FirebaseApp && window.FirebaseApp.rtdb);
  }

  async function ensureFns() {
    if (rtdbFns) return true;
    try {
      const mod = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js");
      rtdbFns = {
        ref: mod.ref,
        set: mod.set,
        get: mod.get,
        update: mod.update,
        remove: mod.remove,
        onValue: mod.onValue,
        off: mod.off,
        onDisconnect: mod.onDisconnect,
        runTransaction: mod.runTransaction
      };
      return true;
    } catch (err) {
      console.error("[Multiplayer] RTDB load failed:", err);
      return false;
    }
  }

  function genCode() {
    return String(Math.floor(1000 + Math.random() * 9000));
  }

  /* ============ CREATE ROOM (host) ============ */
  async function createRoom() {
    if (!isConfigured()) return { ok: false, reason: "not-configured" };
    if (!(await ensureFns())) return { ok: false, reason: "rtdb-load-failed" };
    const user = window.FirebaseApp.auth?.currentUser;
    if (!user) return { ok: false, reason: "auth-failed" };
    myUid = user.uid;

    const code = genCode();
    const name = (localStorage.getItem("ch_player_name") || "HOST").toUpperCase();

    try {
      const { ref, set, get, onDisconnect } = rtdbFns;
      const roomRef = ref(rtdb, `lobbies/${code}`);
      const existing = await get(roomRef);
      if (existing.exists()) return createRoom();

      // Pick a random level (1..20) for the match
      const levelIdx = Math.floor(Math.random() * 20);

      await set(roomRef, {
        status: "waiting",
        createdAt: Date.now(),
        levelIndex: levelIdx,
        host: {
          uid: myUid,
          name: name,
          progress: 0,
          total: 0,
          mistakes: 0,
          online: true,
          finished: false
        },
        guest: null,
        winner: null
      });

      // Auto-cleanup on disconnect
      onDisconnect(roomRef).remove();
      onDisconnect(ref(rtdb, `lobbies/${code}/host/online`)).set(false);

      roomCode = code;
      myRole = "host";
      console.log("[Multiplayer] Room created:", code, "level:", levelIdx);
      return { ok: true, code, levelIndex: levelIdx };
    } catch (err) {
      console.error("[Multiplayer] createRoom failed:", err);
      return { ok: false, reason: "firestore-error" };
    }
  }

  /* ============ JOIN ROOM (guest) ============ */
  async function joinRoom(code) {
    if (!isConfigured()) return { ok: false, reason: "not-configured" };
    if (!(await ensureFns())) return { ok: false, reason: "rtdb-load-failed" };
    const user = window.FirebaseApp.auth?.currentUser;
    if (!user) return { ok: false, reason: "auth-failed" };
    myUid = user.uid;

    const cleanCode = String(code || "").trim().toUpperCase();
    if (!cleanCode) return { ok: false, reason: "empty-code" };

    const name = (localStorage.getItem("ch_player_name") || "GUEST").toUpperCase();

    try {
      const { ref, get, update, onDisconnect } = rtdbFns;
      const roomRef = ref(rtdb, `lobbies/${cleanCode}`);
      const snap = await get(roomRef);
      if (!snap.exists()) return { ok: false, reason: "not-found" };

      const data = snap.val();
      if (data.guest && data.guest.uid !== myUid) return { ok: false, reason: "full" };

      await update(roomRef, {
        guest: {
          uid: myUid,
          name: name,
          progress: 0,
          total: 0,
          mistakes: 0,
          online: true,
          finished: false
        },
        status: data.status === "waiting" ? "ready" : data.status
      });

      onDisconnect(roomRef).remove();
      onDisconnect(ref(rtdb, `lobbies/${cleanCode}/guest/online`)).set(false);

      roomCode = cleanCode;
      myRole = "guest";
      console.log("[Multiplayer] Joined room:", cleanCode);
      return { ok: true, code: cleanCode, levelIndex: data.levelIndex || 0 };
    } catch (err) {
      console.error("[Multiplayer] joinRoom failed:", err);
      return { ok: false, reason: "firestore-error" };
    }
  }

  /* ============ HOST STARTS MATCH ============ */
  async function startMatch() {
    if (!rtdbFns || !roomCode || myRole !== "host") return false;
    const { ref, update } = rtdbFns;
    try {
      await update(ref(rtdb, `lobbies/${roomCode}`), {
        status: "playing",
        startedAt: Date.now()
      });
      console.log("[Multiplayer] Match started.");
      return true;
    } catch (err) {
      console.error("[Multiplayer] startMatch failed:", err);
      return false;
    }
  }

  /* ============ WATCH ROOM (real-time) ============ */
  function watchRoom(callback) {
    if (!rtdbFns || !roomCode) return;
    const { ref, onValue } = rtdbFns;
    const roomRef = ref(rtdb, `lobbies/${roomCode}`);
    roomListener = onValue(roomRef, snap => {
      if (snap.exists()) {
        currentRoomData = snap.val();
        callback(currentRoomData);
      }
    });
  }

  /* ============ UPDATE MY PROGRESS ============ */
  async function updateProgress(progress, total, mistakes) {
    if (!rtdbFns || !roomCode || !myRole) return;
    const { ref, update } = rtdbFns;
    const obj = {};
    obj[`${myRole}/progress`] = progress;
    if (typeof total === "number") obj[`${myRole}/total`] = total;
    if (typeof mistakes === "number") obj[`${myRole}/mistakes`] = mistakes;
    try {
      await update(ref(rtdb, `lobbies/${roomCode}`), obj);
    } catch (err) { /* ignore */ }
  }

  /* ============ MARK ME AS FINISHED ============ */
  async function markFinished() {
    if (!rtdbFns || !roomCode || !myRole) return false;
    const { ref, update, runTransaction } = rtdbFns;
    try {
      // Mark finished
      const obj = {};
      obj[`${myRole}/finished`] = true;
      obj[`${myRole}/finishedAt`] = Date.now();
      await update(ref(rtdb, `lobbies/${roomCode}`), obj);

      // Atomically declare winner if not set
      const result = await runTransaction(ref(rtdb, `lobbies/${roomCode}`), current => {
        if (!current) return current;
        if (current.winner) return current;
        current.winner = myRole;
        current.status = "finished";
        current.finishedAt = Date.now();
        return current;
      });
      return result.committed;
    } catch (err) {
      console.error("[Multiplayer] markFinished failed:", err);
      return false;
    }
  }

  /* ============ REMATCH ============ */
  async function requestRematch() {
    if (!rtdbFns || !roomCode || !myRole) return false;
    const { ref, update } = rtdbFns;
    const obj = {};
    obj[`${myRole}/rematch`] = true;
    try {
      await update(ref(rtdb, `lobbies/${roomCode}`), obj);
      return true;
    } catch (err) {
      return false;
    }
  }

  /* ============ LEAVE ROOM ============ */
  async function leaveRoom() {
    if (!rtdbFns || !roomCode) return;
    const { ref, update, onValue, off, remove } = rtdbFns;
    if (roomListener) {
      try { off(ref(rtdb, `lobbies/${roomCode}`), "value", roomListener); } catch (e) {}
      roomListener = null;
    }
    try {
      if (myRole) {
        const obj = {};
        obj[`${myRole}/online`] = false;
        await update(ref(rtdb, `lobbies/${roomCode}`), obj);
      }
    } catch (e) {}
    roomCode = null;
    myRole = null;
    currentRoomData = null;
  }

  /* ============ FORCE CLEANUP (when leaving screen) ============ */
  async function forceCleanup() {
    if (!rtdbFns || !roomCode) return;
    const { ref, remove } = rtdbFns;
    try { await remove(ref(rtdb, `lobbies/${roomCode}`)); } catch (e) {}
    roomCode = null;
    myRole = null;
    currentRoomData = null;
  }

  return {
    init,
    isConfigured,
    createRoom,
    joinRoom,
    startMatch,
    watchRoom,
    updateProgress,
    markFinished,
    requestRematch,
    leaveRoom,
    forceCleanup,
    get myRole() { return myRole; },
    get roomCode() { return roomCode; },
    get data() { return currentRoomData; }
  };
})();