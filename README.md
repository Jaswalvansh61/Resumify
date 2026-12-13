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

## Deploy

The repository includes a Render Blueprint in `render.yaml` for the API and a
Vercel configuration in `frontend/vercel.json` for the React frontend.

1. Create a MongoDB Atlas database and allow the Render service to connect.
2. Deploy the Render Blueprint and set `MongoDB_URI`, `CORS_ORIGIN`, and the
   Cloudinary credentials in the Render environment. Render generates
   `JWT_SECRET`. Set `CORS_ORIGIN` to the deployed Vercel site URL.
3. Import this repository into Vercel with the project root set to `frontend`.
   Set `VITE_BE_URL` to the deployed Render service URL (without a trailing
   slash), then deploy.
4. Add an OpenAI API key to the Render environment to enable AI resume
   generation. Keep provider credentials in hosting environment settings, not
   in the repository or frontend variables.

The Render free web service can sleep when idle. Production use may require a
paid plan and appropriate database backups.
