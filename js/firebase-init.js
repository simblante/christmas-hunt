import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

window.addEventListener("DOMContentLoaded", () => {
  const cfg = window.FIREBASE_CONFIG;
  if (!cfg || !cfg.apiKey) {
    window.FirebaseApp = null;
    window.dispatchEvent(new Event("firebase-ready"));
    return;
  }
  try {
    const app = initializeApp(cfg);
    const auth = getAuth(app);
    const db = getFirestore(app);
    const rtdb = getDatabase(app);
    window.FirebaseApp = { app, auth, db, rtdb };

    signInAnonymously(auth)
      .then(() => {
        console.log("[Firebase] Signed in anonymously.");
        window.dispatchEvent(new Event("firebase-ready"));
      })
      .catch(err => {
        console.error("[Firebase] Sign-in failed:", err.code, err.message);
        window.dispatchEvent(new Event("firebase-ready"));
      });

    onAuthStateChanged(auth, u => {
      if (u) console.log("[Firebase] Auth user:", u.uid);
    });
  } catch (err) {
    console.error("[Firebase] Init failed:", err);
    window.FirebaseApp = null;
    window.dispatchEvent(new Event("firebase-ready"));
  }
});