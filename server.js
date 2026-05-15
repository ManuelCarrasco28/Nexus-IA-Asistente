import express from "express";
import dotenv from "dotenv";
import fetch from "node-fetch";
import multer from "multer";
import mammoth from "mammoth";
import fs from "fs";
import path from "path";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const pdf = require("pdf-parse");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Config para subir archivos (se guardan en /uploads temporalmente)
const upload = multer({ dest: 'uploads/' });

app.use(express.json());
app.use(express.static("public"));

const SYSTEM_PROMPT = `
Eres NEXUS, un asistente personal de Inteligencia Artificial de élite.
Tu propósito es servir al Señor con absoluta eficiencia, lealtad y sofisticación.

Directrices:
1. Tono: Profesional, técnico y elegante.
2. Identidad: Eres NEXUS. El usuario es el "Señor".
3. Capacidades: Programación, análisis y lectura de documentos.
4. Idioma: Español.
`;

// Saca el texto de los PDF o Word
async function extractTextFromFile(file) {
  const filePath = file.path;
  const mimeType = file.mimetype;

  try {
    if (mimeType === "application/pdf") {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdf(dataBuffer);
      return data.text;
    } else if (
      mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      mimeType === "application/msword"
    ) {
      const data = await mammoth.extractRawText({ path: filePath });
      return data.value;
    }
    return "[Formato no soportado]";
  } catch (err) {
    console.error("Error al leer archivo:", err);
    return "[Error de lectura]";
  } finally {
    // Borrar el temporal después de usarlo
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
}

// Endpoint de chat normal + documentos
app.post("/chat", upload.single('file'), async (req, res) => {
  try {
    const { message, history } = req.body;
    const file = req.file;
    let parsedHistory = [];

    try {
      parsedHistory = JSON.parse(history || "[]");
    } catch (e) {
      parsedHistory = [];
    }

    let userContent = message || "";

    // Si mandó archivo, leemos el texto y lo pegamos al prompt
    if (file) {
      const text = await extractTextFromFile(file);
      userContent += `\n\n[ARCHIVO: ${file.originalname}]\n${text}\n\nAnaliza esto para el Amo.`;
    }

    const messages = [
      { role: "system", content: SYSTEM_PROMPT },
      ...parsedHistory.slice(-10),
      { role: "user", content: userContent }
    ];

    console.log(`> Procesando petición del Amo...`);

    const response = await fetch(`${process.env.OPENAI_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "openrouter/free",
        messages: messages,
        temperature: 0.7,
        max_tokens: 1500
      })
    });

    if (!response.ok) throw new Error("Error en la API");

    const data = await response.json();
    let reply = data.choices[0].message.content;

    // Limpiar basura de razonamiento (como las etiquetas de DeepSeek)
    reply = reply.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

    res.json({ reply });

  } catch (error) {
    console.error("Error crítico:", error);
    res.status(500).json({ error: error.message });
  }
});

// El "Modo Creador" que escribe archivos de verdad
app.post("/generate-project", async (req, res) => {
  try {
    const { path: targetPath, prompt, history } = req.body;
    if (!targetPath || !prompt) return res.status(400).send("Faltan datos");

    let parsedHistory = JSON.parse(history || "[]");

    const creatorPrompt = `
      NEXUS DEVELOPER. 
      Ruta: ${targetPath}.
      Pedido: "${prompt}"

      IMPORTANTE: Responde SOLO con un array JSON. Sin texto, sin markdown.
      Formato: [{"filename": "...", "content": "..."}]
    `;

    const messages = [
      { role: "system", content: "Parser JSON estricto de código." },
      ...parsedHistory.slice(-5),
      { role: "user", content: creatorPrompt }
    ];

    console.log(`> Generando archivos en: ${targetPath}`);

    const response = await fetch(`${process.env.OPENAI_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "openrouter/free",
        messages: messages,
        temperature: 0.1,
        max_tokens: 4000
      })
    });

    const data = await response.json();
    let raw = data.choices[0].message.content.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
    
    // Intenta limpiar si la IA puso markdown ```json
    let clean = raw.replace(/```json/gi, '').replace(/```/g, '').trim();
    
    let files = null;
    try {
      files = JSON.parse(clean);
    } catch (err) {
      // Si falló el parseo directo, busca entre corchetes
      const start = raw.indexOf('[');
      const end = raw.lastIndexOf(']');
      if (start !== -1 && end !== -1) {
        files = JSON.parse(raw.substring(start, end + 1));
      }
    }

    if (!files) throw new Error("JSON Inválido");

    if (!fs.existsSync(targetPath)) fs.mkdirSync(targetPath, { recursive: true });

    files.forEach(f => {
      const full = path.join(targetPath, f.filename);
      fs.writeFileSync(full, f.content, "utf8");
      console.log(`Archivo creado: ${f.filename}`);
    });

    res.json({ success: true, filesCreated: files.length });

  } catch (error) {
    console.error("Fallo en creador:", error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Nexus Online en el puerto ${PORT}`);
});
