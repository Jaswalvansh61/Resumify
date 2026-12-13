# Backend setup

1. Copy `.env.example` to `.env`.
2. Set `MongoDB_URI`, `JWT_SECRET`, and `CORS_ORIGIN`.
3. AI resume generation uses local Ollama by default, without an API key:
   install Ollama, run `ollama pull llama3.2:3b`, then keep Ollama running.
   Configure `AI_PROVIDER=ollama`, `OLLAMA_BASE_URL`, and `OLLAMA_MODEL` if
   using different settings. Alternatively set `AI_PROVIDER=openai` and
   configure `OPENAI_API_KEY` for OpenAI. Keep any API key in the backend
   environment only; do not put it in frontend environment variables or commit
   it to source control.
4. Install dependencies with `npm install` and start the API with `npm run dev`.

The AI readiness endpoint is `GET /ai/status`. After changing environment
variables, restart the backend so it loads the new configuration.

For deployment, the repository's `render.yaml` provisions the API service.
Configure its MongoDB Atlas URI, frontend CORS origin, OpenAI key, and
Cloudinary credentials as environment variables in Render. Never commit
production secrets.
