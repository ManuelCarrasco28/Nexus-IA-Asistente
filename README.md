# 🌌 NEXUS - CORE V1.0
### ASISTENTE PERSONAL DE IA DE ÉLITE

Nexus es un ecosistema de inteligencia artificial avanzada diseñado con una estética **Cyberpunk / Glassmorphic**. No es solo un chatbot; es un compañero digital sofisticado capaz de interactuar mediante voz, analizar documentos complejos y actuar como un agente de desarrollo autónomo directamente en su sistema de archivos local.

---

## ✨ Características Principales

### 🧠 Inteligencia y Versatilidad
- **Motor Multimodelo**: Optimizado para **OpenRouter**, permitiendo el uso de los modelos más potentes del mercado (DeepSeek-R1, Llama 3.1, Gemini) de forma gratuita o premium.
- **Personalidad Sofisticada**: Nexus se comporta como un mayordomo digital de élite, tratando al usuario como "Señor" y manteniendo un tono profesional y técnico.

### 📄 Procesamiento de Documentos
- **Lectura de PDF y Word**: Nexus puede ingerir y analizar archivos `.pdf`, `.doc` y `.docx` para responder preguntas, resumir o extraer datos específicos.
- **Privacidad Local**: La extracción de texto se realiza en el servidor local antes de enviarse a la IA.

### 🛠️ Modo Creador Autónomo (Agente de Código)
- **Generación Local**: Nexus puede crear y modificar archivos físicos en su computadora. Usted define una ruta absoluta yNexus escribe el código por usted.
- **Iteración Continua**: El modo creador mantiene un historial independiente para que pueda mejorar su proyecto paso a paso conversando con el agente.

### 🎙️ Interacción Inmersiva
- **Control por Voz (STT)**: Micrófono integrado con reconocimiento de voz en tiempo real.
- **Respuesta por Voz (TTS)**: Nexus le habla de vuelta con una voz clara y profesional, filtrando etiquetas innecesarias para una dicción fluida.
- **Orbe Neuronal Animado**: Un núcleo visual central que reacciona dinámicamente cuando Nexus está "escuchando" o "hablando".

---

## 🚀 Instalación Rápida

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/ManuelCarrasco28/Nexus-IA-Asistente.git
   ```

2. **Instalar dependencias dentro de Nexus-IA-Asistente**
   ```bash
   npm install
   ```

3. **Configurar el entorno:**
   Cree un archivo `.env` en la raíz del proyecto y configure su llave de OpenRouter:
   ```env
   OPENAI_API_KEY=tu_api_key_de_openrouter
   OPENAI_BASE_URL=https://openrouter.ai/api/v1
   OPENAI_MODEL=openrouter/free
   ```

   > [!TIP]
   > **¿Cómo obtener tu Token?**
   > 1. Entra en [OpenRouter.ai](https://openrouter.ai/).
   > 2. Ve a la sección **Keys** (o "Get API Key").
   > 3. Haz clic en **"New Key"**.
   > 4. Asigna un nombre a tu llave.
   > 5. En **Expiration**, selecciona **"No expiration"**.
   > 6. Haz clic en **Create**, copia el código generado y pégalo en tu archivo `.env`.

4. **Lanzar Sistema:**
   ```bash
   npm start
   ```
   Acceda a `http://localhost:3000` en su navegador.

---

## 🛠️ Tecnologías Utilizadas

- **Servidor**: [Node.js](https://nodejs.org/) & [Express](https://expressjs.com/)
- **IA**: [OpenRouter API](https://openrouter.ai/) (DeepSeek R1, Llama, Gemini)
- **Documentos**: `pdf-parse`, `mammoth`, `multer`
- **Frontend**: HTML5, CSS3 (Glassmorphism), Vanilla JavaScript
- **Interfaces de Voz**: Web Speech API (Recognition & Synthesis)

---

## 📄 Licencia

Este proyecto es de código abierto y está bajo la licencia MIT.

---
*Desarrollado con pasión por **Manuel Carrasco**.*
*Diseñado para el Señor. El futuro de la asistencia personal comienza ahora.* 🌌
