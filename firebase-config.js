// firebase-config.js
// ─────────────────────────────────────────────────────────────
// Central Firebase initialization — imported by ALL services.
// DO NOT call initializeApp() anywhere else in the project.
// ─────────────────────────────────────────────────────────────

import { initializeApp }  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore }   from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth }        from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const firebaseConfig = {
  apiKey:            "AIzaSyCDb9Ky-SQ9PK3eFxSFRTwgUGNr6hOBp4o",
  authDomain:        "geo-reminder-mvp-e5b76.firebaseapp.com",
  projectId:         "geo-reminder-mvp-e5b76",
  storageBucket:     "geo-reminder-mvp-e5b76.firebasestorage.app",
  messagingSenderId: "165882883487",
  appId:             "1:165882883487:web:b8a47918f9731c525421aa"
};

const app = initializeApp(firebaseConfig);

export const db   = getFirestore(app);
export const auth = getAuth(app);
