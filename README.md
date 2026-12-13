# Resumify

Resumify is a portfolio builder with a React/Vite frontend, Express/MongoDB
backend, portfolio templates, and optional AI-assisted resume generation.

## Run locally

Prerequisites: Node.js, MongoDB, and (for AI resume generation) Ollama.

1. Install dependencies:

   ```powershell
   cd backend
   npm install
   cd ..\frontend
   npm install
   ```

2. Create local environment files:

   ```powershell
   Copy-Item backend\.env.example backend\.env
   Copy-Item frontend\.env.example frontend\.env
   ```

   Set a private `JWT_SECRET` in `backend\.env`. Adjust `MongoDB_URI` or
   `CORS_ORIGIN` if your local setup differs.

3. To enable local AI, install Ollama and download the configured model:

   ```powershell
   ollama pull llama3.2:3b
   ```

   Keep Ollama running. The backend uses `AI_PROVIDER=ollama` and
   `OLLAMA_MODEL=llama3.2:3b` by default. OpenAI can be used instead by setting
   `AI_PROVIDER=openai` and providing `OPENAI_API_KEY` in `backend\.env`.

4. Start each service in its own terminal:

   ```powershell
   cd backend
   npm run dev
   ```

   ```powershell
   cd frontend
   npm run dev
   ```

The frontend is served at `http://localhost:5173`; the API is served at
`http://localhost:4040`. AI readiness can be checked at `GET /ai/status`.
