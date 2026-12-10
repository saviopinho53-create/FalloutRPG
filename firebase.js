import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDiWTSE2ORNJ3PpOz_YSDVar-JTAEaqubk",
  authDomain: "falloutrpg-3f4e2.firebaseapp.com",
  projectId: "falloutrpg-3f4e2",
  storageBucket: "falloutrpg-3f4e2.firebasestorage.app",
  messagingSenderId: "125528846634",
  appId: "1:125528846634:web:3013f784a94c3b0790ee53"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Firestore com cache persistente local para funcionar offline sem travar
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
});

const provider = new GoogleAuthProvider();

export async function signInWithGoogle() {
  return signInWithPopup(auth, provider);
}

export async function logoutUser() {
  return signOut(auth);
}

export function listenAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function saveCharacterToCloud(uid, character) {
  if (!uid || !character?.id) return;
  const ref = doc(db, "users", uid, "characters", character.id);
  await setDoc(ref, {
    ...character,
    updatedAt: Date.now()
  }, { merge: true });
}

export async function deleteCharacterFromCloud(uid, charId) {
  if (!uid || !charId) return;
  const ref = doc(db, "users", uid, "characters", charId);
  await deleteDoc(ref);
}

export async function loadCharactersFromCloud(uid) {
  if (!uid) return [];
  const colRef = collection(db, "users", uid, "characters");
  const snap = await getDocs(colRef);
  const list = [];
  snap.forEach((docSnap) => list.push(docSnap.data()));
  return list;
}
