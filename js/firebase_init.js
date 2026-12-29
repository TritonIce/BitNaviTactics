import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, doc, updateDoc, query, where, onSnapshot, arrayUnion, setDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDVDFApIuQpWFEan-W0dY6jCzSyf1_STGs",
  authDomain: "bitnavitactics.firebaseapp.com",
  projectId: "bitnavitactics",
  storageBucket: "bitnavitactics.firebasestorage.app",
  messagingSenderId: "737743448065",
  appId: "1:737743448065:web:8fa27e1b0ab5515f5eb800"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// EXPOSE TO WINDOW
window.db = db;
window.auth = auth;
window.createUserWithEmailAndPassword = createUserWithEmailAndPassword;
window.signInWithEmailAndPassword = signInWithEmailAndPassword;
window.onAuthStateChanged = onAuthStateChanged; // 🚨 IMPORTANTE: Naka-expose na siya ngayon
window.setDoc = setDoc;
window.doc = doc;
window.updateDoc = updateDoc;
window.query = query;
window.where = where;
window.onSnapshot = onSnapshot;
window.arrayUnion = arrayUnion;
window.collection = collection;
window.addDoc = addDoc;
window.getDocs = getDocs;

window.isFirebaseReady = true;
window.dispatchEvent(new Event('firebase-ready'));
console.log("[MP] Firebase Config Loaded & Auth Ready!");