/* ==========================================================
   LEADERBOARD — Solo Mode only
   - score           = TOTAL SCORE (cumulative across all levels)
   - totalTime       = TOTAL TIME in seconds (cumulative)
   - levelsCompleted = number of levels completed
   Sorting: score DESC → totalTime ASC → levelsCompleted DESC
   ========================================================== */
const Leaderboard = (() => {
  let fns = null;
  let db = null;

  function init() {
    console.log("[Leaderboard] init() called");
    tryAttach();
    window.addEventListener("firebase-ready", tryAttach);
  }

  function tryAttach() {
    if (window.FirebaseApp && window.FirebaseApp.db && !db) {
      db = window.FirebaseApp.db;
      console.log("[Leaderboard] Attached to Firestore.");
    }
  }

  function isConfigured() {
    return !!(window.FirebaseApp && window.FirebaseApp.db);
  }

  async function ensureFns() {
    if (fns) return true;
    try {
      const mod = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
      fns = {
        collection: mod.collection,
        doc: mod.doc,
        setDoc: mod.setDoc,
        getDoc: mod.getDoc,
        getDocs: mod.getDocs,
        query: mod.query,
        orderBy: mod.orderBy,
        limit: mod.limit,
        serverTimestamp: mod.serverTimestamp
      };
      return true;
    } catch (err) {
      console.error("[Leaderboard] Firestore load failed:", err);
      return false;
    }
  }

  /* ---------- UPDATE NAME ---------- */
  async function updateName(newName) {
    if (!isConfigured()) return { ok: false, reason: "not-configured" };
    if (!(await ensureFns())) return { ok: false, reason: "firestore-load-failed" };
    const user = window.FirebaseApp.auth?.currentUser;
    if (!user) return { ok: false, reason: "no-auth" };

    const cleanName = String(newName || "GUEST").trim().toUpperCase().slice(0, 24);
    if (!cleanName) return { ok: false, reason: "empty-name" };

    try {
      const { doc, setDoc, getDoc, serverTimestamp } = fns;
      const ref = doc(db, "leaderboard", user.uid);

      const snap = await getDoc(ref);
      if (snap.exists()) {
        await setDoc(ref, {
          playerName: cleanName,
          updatedAt: serverTimestamp()
        }, { merge: true });
        console.log("[Leaderboard] Name updated:", cleanName);
        return { ok: true, updated: true };
      } else {
        console.log("[Leaderboard] No entry yet — will create on first win.");
        return { ok: true, updated: false };
      }
    } catch (err) {
      console.error("[Leaderboard] Name update failed:", err);
      return { ok: false, reason: "firestore-error" };
    }
  }

  /* ---------- SUBMIT SCORE — ACCUMULATE ---------- */
  async function submitScore({ playerName, score, time, mistakes, hints, levelId, stars }) {
    if (!isConfigured()) return false;
    if (!(await ensureFns())) return false;
    const user = window.FirebaseApp.auth?.currentUser;
    if (!user) return false;

    const cleanName = String(playerName || "GUEST").trim().toUpperCase().slice(0, 24);

    try {
      const { doc, setDoc, getDoc, serverTimestamp } = fns;
      const ref = doc(db, "leaderboard", user.uid);

      let existing = null;
      try {
        const snap = await getDoc(ref);
        if (snap.exists()) existing = snap.data();
      } catch (e) { /* ignore */ }

      // ===== ACCUMULATE =====
      const oldScore  = Number(existing?.score) || 0;
      const oldTime   = Number(existing?.totalTime) || 0;
      const oldLevels = Number(existing?.levelsCompleted) || 0;

      const addScore  = Math.max(0, Number(score) || 0);
      const addTime   = Math.max(0, Number(time) || 0);

      const newScore  = oldScore + addScore;
      const newTime   = oldTime + addTime;
      const newLevels = oldLevels + 1;

      await setDoc(ref, {
        uid: user.uid,
        playerName: cleanName,
        score: newScore,
        totalTime: newTime,
        levelsCompleted: newLevels,
        lastLevelId: Number(levelId) || 0,
        lastTime: addTime,
        lastScore: addScore,
        lastMistakes: Math.max(0, Number(mistakes) || 0),
        lastHints: Math.max(0, Number(hints) || 0),
        lastStars: Math.max(0, Math.min(3, Number(stars) || 0)),
        updatedAt: serverTimestamp()
      });

      console.log("[Leaderboard] Saved → score:", oldScore, "+", addScore, "=", newScore,
                  "| totalTime:", oldTime, "+", addTime, "=", newTime,
                  "| levels:", newLevels);
      return true;
    } catch (err) {
      console.error("[Leaderboard] Submit failed:", err);
      return false;
    }
  }

  /* ---------- FETCH TOP ---------- */
  async function fetchTop(max = 20) {
    if (!isConfigured()) return { ok: false, entries: [] };
    if (!(await ensureFns())) return { ok: false, entries: [] };

    try {
      const { collection, getDocs, query, orderBy, limit } = fns;
      const q = query(
        collection(db, "leaderboard"),
        orderBy("score", "desc"),
        limit(max)
      );
      const snap = await getDocs(q);
      const rows = [];
      snap.forEach(doc => {
        const d = doc.data();
        rows.push({
          playerName: d.playerName || "GUEST",
          score: Number(d.score) || 0,
          totalTime: Number(d.totalTime) || 0,
          levelsCompleted: Number(d.levelsCompleted) || 0,
          time: Number(d.lastTime) || 0,
          mistakes: Number(d.lastMistakes) || 0
        });
      });

      // Sort: score DESC → totalTime ASC (mas mabilis = mas mataas) → levels DESC
      rows.sort((a, b) =>
        b.score - a.score ||
        a.totalTime - b.totalTime ||
        b.levelsCompleted - a.levelsCompleted
      );

      const entries = rows.map((r, i) => ({ ...r, rank: i + 1 }));
      return { ok: true, entries };
    } catch (err) {
      console.error("[Leaderboard] Fetch failed:", err);
      return { ok: false, entries: [] };
    }
  }

  return { init, isConfigured, submitScore, fetchTop, updateName };
})();