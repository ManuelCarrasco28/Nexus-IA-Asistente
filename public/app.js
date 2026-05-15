let conversationHistory = [];
let selectedFile = null;

// Escuchar cuando eligen un archivo
document.getElementById('file-input').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    selectedFile = file;
    document.getElementById('file-name').innerText = `ADJUNTO: ${file.name}`;
    document.getElementById('file-preview').style.display = 'flex';
  }
});

function clearFile() {
  selectedFile = null;
  document.getElementById('file-input').value = '';
  document.getElementById('file-preview').style.display = 'none';
}

// Nexus habla
function speak(text) {
  const orb = document.getElementById("voice-orb");
  window.speechSynthesis.cancel();

  // Limpiar markdown para que no lea asteriscos o cosas raras
  const cleanText = text
    .replace(/\*+/g, '')       
    .replace(/#+/g, '')        
    .replace(/[-_]{3,}/g, '')  
    .replace(/[`]+/g, '')      
    .trim();

  const utterance = new SpeechSynthesisUtterance(cleanText);
  const voices = window.speechSynthesis.getVoices();
  
  // Buscar voz en español
  utterance.voice = voices.find(v => v.lang.includes('es') && v.name.includes('Google')) ||
                    voices.find(v => v.lang.includes('es') && v.name.includes('Natural')) ||
                    voices.find(v => v.lang.includes('es')) ||
                    voices[0];

  utterance.rate = 0.9;
  utterance.pitch = 1.0;

  utterance.onstart = () => orb.classList.add("speaking");
  utterance.onend = () => orb.classList.remove("speaking");

  window.speechSynthesis.speak(utterance);
}

// Envío de chat principal
async function sendMessage() {
  const input = document.getElementById("message");
  const statusText = document.getElementById("status-text");
  const text = input.value.trim();

  if (!text && !selectedFile) return;

  // Render en pantalla
  let displayMsg = text;
  if (selectedFile) displayMsg += `\n[Doc: ${selectedFile.name}]`;
  addMessage(displayMsg, 'user');
  
  input.value = "";
  statusText.innerText = "PENSANDO...";
  statusText.parentElement.style.borderColor = "var(--secondary)";

  try {
    const fd = new FormData();
    fd.append('message', text);
    fd.append('history', JSON.stringify(conversationHistory));
    if (selectedFile) fd.append('file', selectedFile);

    const res = await fetch("/chat", { method: "POST", body: fd });
    const data = await res.json();

    statusText.innerText = "EN LÍNEA";
    statusText.parentElement.style.borderColor = "var(--glass-border)";

    if (data.reply) {
      addMessage(data.reply, 'bot');
      speak(data.reply);

      conversationHistory.push({ role: "user", content: text });
      conversationHistory.push({ role: "assistant", content: data.reply });

      // Mantener historial corto para no saturar
      if (conversationHistory.length > 20) conversationHistory.shift();
      if (selectedFile) clearFile();

    } else {
      addMessage("Error en enlace: " + (data.error || "Desconocido"), 'bot');
    }
  } catch (err) {
    statusText.innerText = "ERROR";
    addMessage("Fallo en la comunicación.", 'bot');
    console.error(err);
  }
}

// Poner burbujas de texto
function addMessage(text, sender) {
  const win = document.getElementById("chat-window");
  const div = document.createElement("div");
  div.className = `message ${sender}`;
  
  const author = document.createElement("span");
  author.className = "msg-author";
  author.innerText = sender === 'bot' ? 'NEXUS:' : 'SEÑOR:';
  
  div.appendChild(author);
  div.appendChild(document.createTextNode(text));
  win.appendChild(div);
  win.scrollTo({ top: win.scrollHeight, behavior: 'smooth' });
}

// Enviar con Enter
document.getElementById("message").addEventListener("keypress", (e) => {
  if (e.key === "Enter") sendMessage();
});

// Reconocimiento de voz (Micrófono)
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.lang = 'es-ES';

  window.startListening = () => {
    const mic = document.getElementById("mic-btn");
    const st = document.getElementById("status-text");
    try {
      recognition.start();
      mic.classList.add("listening");
      st.innerText = "ESCUCHANDO...";
    } catch (e) {
      recognition.stop();
    }
  };

  recognition.onresult = (ev) => {
    const val = ev.results[0][0].transcript;
    document.getElementById("message").value = val;
    setTimeout(sendMessage, 600);
  };

  recognition.onend = () => {
    document.getElementById("mic-btn").classList.remove("listening");
    if (document.getElementById("status-text").innerText === "ESCUCHANDO...") {
      document.getElementById("status-text").innerText = "EN LÍNEA";
    }
  };

  // Voz para el Creador
  window.startCreatorListening = () => {
    const mic = document.getElementById("creator-mic-btn");
    const btn = document.getElementById("creator-send-btn");
    try {
      recognition.onresult = (ev) => {
        document.getElementById("project-prompt").value = ev.results[0][0].transcript;
        setTimeout(generateProject, 600);
      };
      recognition.onend = () => {
        mic.classList.remove("listening");
        btn.innerText = "CONSTRUIR";
      };
      recognition.start();
      mic.classList.add("listening");
      btn.innerText = "OYENDO...";
    } catch (e) { recognition.stop(); }
  };
}

// --- Lógica del Modo Creador ---
let creatorHistory = [];

function openCreator() { document.getElementById('creator-view').style.display = 'flex'; }
function closeCreator() { document.getElementById('creator-view').style.display = 'none'; }

function addCreatorMessage(text, sender) {
  const win = document.getElementById("creator-chat-window");
  const div = document.createElement("div");
  div.className = `message ${sender}`;
  const author = document.createElement("span");
  author.className = "msg-author";
  author.innerText = sender === 'bot' ? 'NEXUS CREADOR:' : 'SEÑOR:';
  div.appendChild(author);
  div.appendChild(document.createTextNode(text));
  win.appendChild(div);
  win.scrollTo({ top: win.scrollHeight, behavior: 'smooth' });
}

async function generateProject() {
  const path = document.getElementById('project-path').value.trim();
  const promptIn = document.getElementById('project-prompt');
  const prompt = promptIn.value.trim();
  const btn = document.getElementById('creator-send-btn');

  if (!path) return addCreatorMessage("Falta la ruta.", "bot");
  if (!prompt) return;

  addCreatorMessage(prompt, "user");
  creatorHistory.push({ role: "user", content: prompt });
  promptIn.value = "";
  
  btn.innerText = "CREANDO...";
  btn.disabled = true;

  try {
    const res = await fetch('/generate-project', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path, prompt, history: JSON.stringify(creatorHistory) })
    });

    const data = await res.json();
    if (res.ok) {
      const msg = "Hecho. Archivos listos en la carpeta. ¿Algo más, Señor?";
      addCreatorMessage(msg, "bot");
      creatorHistory.push({ role: "assistant", content: msg });
      speak(msg);
    } else {
      addCreatorMessage("Error: " + data.error, "bot");
    }
  } catch (err) {
    addCreatorMessage("Fallo al conectar.", "bot");
  } finally {
    btn.innerText = "CONSTRUIR";
    btn.disabled = false;
  }
}
