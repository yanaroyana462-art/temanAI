// /home/fillahalghifari01/teman/public/firebase-init.js

// TODO: Ganti dengan konfigurasi Firebase proyek Anda
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyByLLub49UzQVpknEd4eBr3gsWjPUPmK24",
  authDomain: "teman-ai-6919a.firebaseapp.com",
  projectId: "teman-ai-6919a",
  storageBucket: "teman-ai-6919a.firebasestorage.app",
  messagingSenderId: "1093701422996",
  appId: "1:1093701422996:web:a9a54c68a054050bba4981",
  measurementId: "G-RE9N35BGS1"
};

// Inisialisasi Firebase
const app = firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const firestore = firebase.firestore();

// Redirect ke halaman login jika pengguna belum login, kecuali di halaman index.html
auth.onAuthStateChanged(user => {
    if (!user && window.location.pathname !== '/index.html') {
        console.log("Pengguna belum login, mengalihkan ke index.html");
        window.location.href = 'index.html';
    }
});