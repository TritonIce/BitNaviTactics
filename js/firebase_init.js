import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, getDoc, doc, updateDoc, query, where, onSnapshot, arrayUnion, setDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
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

// =========================================================================
// 👤 USERNAME & PROFILE LOGIC
// =========================================================================
async function isUsernameTaken(username) {
    const q = query(collection(db, "users"), where("username", "==", username));
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
}

async function changeUsername() {
    const user = auth.currentUser;
    if (!user) {
        alert("You must be logged in to change your name.");
        return;
    }

    const currentUsername = window.gameState?.userProfile?.username || "";
    const newUsername = prompt("Enter new username (3-15 chars, no spaces):", currentUsername);

    if (!newUsername || newUsername === currentUsername) {
        console.log("[ACCOUNT] Username change cancelled.");
        return;
    }

    if (newUsername.length < 3 || newUsername.length > 15 || /\s/.test(newUsername)) {
        alert("Invalid username. Must be 3-15 characters with no spaces.");
        return;
    }

    const taken = await isUsernameTaken(newUsername);
    if (taken) {
        alert(`Username "${newUsername}" is already taken. Please choose another.`);
        return;
    }

    try {
        const userDocRef = doc(db, "users", user.uid);
        await updateDoc(userDocRef, {
            username: newUsername
        });

        alert("Username updated successfully!");
        
        // Refresh profile data if the function exists sa screen.js
        if (typeof window.fetchUserProfile === 'function') {
            await window.fetchUserProfile();
        }
    } catch (error) {
        console.error("Error updating username:", error);
        alert("Failed to update username. Please try again.");
    }
}

// =========================================================================
// 🌐 EXPOSE TO WINDOW
// =========================================================================
window.db = db;
window.auth = auth;
window.createUserWithEmailAndPassword = createUserWithEmailAndPassword;
window.signInWithEmailAndPassword = signInWithEmailAndPassword;
window.onAuthStateChanged = onAuthStateChanged; 
window.getDoc = getDoc;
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

// Expose the new account functions
window.changeUsername = changeUsername;
window.isUsernameTaken = isUsernameTaken;

window.isFirebaseReady = true;
window.dispatchEvent(new Event('firebase-ready'));
console.log("[MP] Firebase Config Loaded & Auth Ready!");