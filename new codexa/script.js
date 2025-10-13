import { initializeApp } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js";
import { getDatabase, ref, push, set, onValue } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-database.js";
import { getAuth, signOut } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";

const firebaseConfig = { /* YOUR FIREBASE CONFIG */ };
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = getAuth(app);

// DOM
const editorDiv = document.getElementById("editor");
const livePreview = document.getElementById("livePreview");
const roomIdSpan = document.getElementById("roomId");
const newSessionBtn = document.getElementById("newSessionBtn");
const copyRoomBtn = document.getElementById("copyRoomId");
const participantsList = document.getElementById("participantsList");
const logoutBtn = document.getElementById("logoutBtn");
const fileNameInput = document.getElementById("fileName");

let editor;
let currentRoomId = null;
let userId = Math.random().toString(36).substring(2,10);

function showToast(msg){
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerText = msg;
    document.getElementById("toast-container").appendChild(toast);
    setTimeout(()=>toast.classList.add("show"),100);
    setTimeout(()=>{toast.classList.remove("show"); setTimeout(()=>toast.remove(),500)},3000);
}

// THEME
document.querySelector(".theme-toggle")?.addEventListener("click",()=>{
    document.body.classList.toggle("dark");
});

// LOGOUT
logoutBtn.addEventListener("click", async()=>{
    try{ await signOut(auth); window.location.href="login.html"; }
    catch(err){ showToast("Logout failed: "+err.message); }
});

// Monaco Editor Setup
require.config({ paths: { vs: "https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs" }});
require(["vs/editor/editor.main"], function(){
    editor = monaco.editor.create(editorDiv, {
        value: "<!DOCTYPE html>\n<html>\n<head>\n</head>\n<body>\n</body>\n</html>",
        language: "html",
        theme: "vs-dark",
        automaticLayout: true
    });

    editor.onDidChangeModelContent(()=>{
        if(fileNameInput.value.endsWith(".html") || fileNameInput.value.endsWith(".js") || fileNameInput.value.endsWith(".css")){
            livePreview.srcdoc = editor.getValue();
        }
        if(currentRoomId) set(ref(db,`rooms/${currentRoomId}/code`), editor.getValue());
    });
});

// ROOM HANDLERS
newSessionBtn.addEventListener("click",()=>{
    const newRoomRef = push(ref(db,"rooms"));
    currentRoomId = newRoomRef.key;
    roomIdSpan.innerText = currentRoomId;
    navigator.clipboard.writeText(`${window.location.origin}/editor.html?room=${currentRoomId}`);
    showToast("New room created & link copied!");
    setupRoomListeners();
});

copyRoomBtn.addEventListener("click",()=>{
    if(!currentRoomId) return showToast("No room yet!");
    navigator.clipboard.writeText(`${window.location.origin}/editor.html?room=${currentRoomId}`);
    showToast("Room link copied!");
});

function setupRoomListeners(){
    if(!editor || !currentRoomId) return;
    set(ref(db,`rooms/${currentRoomId}/participants/${userId}`), {typing:false});

    onValue(ref(db,`rooms/${currentRoomId}/participants`),(snapshot)=>{
        const users = snapshot.val()||{};
        if(participantsList) participantsList.innerText = Object.keys(users).map(id=>id===userId?`${id} (You)`:id).join(", ");
    });

    onValue(ref(db,`rooms/${currentRoomId}/code`),(snapshot)=>{
        const val = snapshot.val();
        if(val!==editor.getValue()) editor.setValue(val||"");
    });
}
