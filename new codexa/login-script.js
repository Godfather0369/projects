// login-script.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js";
import {
  getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  setPersistence, browserLocalPersistence, browserSessionPersistence, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyA5cYuBf_JywTV8iS1-8aLFqFlY4z8oZVs",
  authDomain: "codexa-41d13.firebaseapp.com",
  databaseURL: "https://codexa-41d13-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "codexa-41d13",
  storageBucket: "codexa-41d13.appspot.com",
  messagingSenderId: "839943853537",
  appId: "1:839943853537:web:e351988842255c38416ea0"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

function showToast(msg) {
  const c = document.getElementById("toast-container");
  if (!c) return alert(msg);
  const t = document.createElement("div");
  t.className = "toast"; t.innerText = msg;
  c.appendChild(t);
  setTimeout(()=>t.classList.add("show"),100);
  setTimeout(()=>{ t.classList.remove("show"); setTimeout(()=>t.remove(),500); },3000);
}

const email = document.getElementById("email");
const password = document.getElementById("password");
const loginBtn = document.getElementById("loginBtn");
const signupBtn = document.getElementById("signupBtn");
const rememberMe = document.getElementById("rememberMe");

loginBtn?.addEventListener("click", async () => {
  if (!email?.value || !password?.value) return showToast("Email & password required");
  try {
    const persistence = rememberMe?.checked ? browserLocalPersistence : browserSessionPersistence;
    await setPersistence(auth, persistence);
    await signInWithEmailAndPassword(auth, email.value.trim(), password.value);
    localStorage.setItem("rememberMe", rememberMe?.checked ? "true" : "false");
    showToast("Login successful");
    window.location.href = "dashboard.html";
  } catch (e) {
    console.error(e); showToast(e.message || "Login failed");
  }
});

signupBtn?.addEventListener("click", async () => {
  if (!email?.value || !password?.value) return showToast("Email & password required");
  try {
    await createUserWithEmailAndPassword(auth, email.value.trim(), password.value);
    showToast("Account created");
    window.location.href = "dashboard.html";
  } catch (e) {
    console.error(e); showToast(e.message || "Signup failed");
  }
});

onAuthStateChanged(auth, (user) => {
  try {
    const rem = localStorage.getItem("rememberMe") === "true";
    if (user && rem) window.location.href = "dashboard.html";
  } catch (e) {}
});
