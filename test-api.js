import fetch from 'node-fetch';
import dotenv from 'dotenv';
dotenv.config();

const SYSTEM_PROMPT = `
Eres NEXUS, un asistente personal de Inteligencia Artificial de élite.
Tu propósito es servir al Amo con absoluta eficiencia, lealtad y sofisticación.
`;

async function testOpenRouter() {
  console.log("Testeando conexión con OpenRouter usando parámetros de server.js...");
  
  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "NEXUS AI Assistant"
      },
      body: JSON.stringify({
        model: "openrouter/free",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: "hola" }
        ],
        temperature: 0.7,
        max_tokens: 1000
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.log("ERROR DE LA API:", response.status, errorText);
    } else {
      const data = await response.json();
      console.log("¡ÉXITO! Respuesta:", data.choices[0].message.content);
    }
  } catch (error) {
    console.error("Error local:", error);
  }
}

testOpenRouter();
