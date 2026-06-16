# Internal Testing Launch Checklist

Use this checklist before opening the internal test link to users.

## Required Configuration

- Set `SECRET_KEY` to a strong private value. Do not use example values.
- Set `CORS_ORIGINS` to the actual internal test frontend origin.
- Set `DEEPSEEK_API_KEY` for real AI generation during internal testing.
- Build the frontend with `VITE_API_BASE_URL` pointing to the deployed backend `/api` endpoint.
- Keep `VITE_ENABLE_MOCK_FALLBACK=false` for internal testing unless deliberately running an offline demo.

## Verification

- Run `npm run build` and confirm the exit code is `0`.
- Run backend tests in the target environment and confirm the core flows pass.
- Open `/api/health` on the deployed backend and confirm it returns `{"status":"ok"}`.
- Run `npm run verify:internal` with `API_BASE_URL` and `FRONTEND_URL` set to the deployed internal test URLs.
- From a new account, verify: register, create project, generate content, save chapter, export Word, and use the internal simulated subscription flow.
- Confirm the payment page says it is an internal simulated activation and does not claim real payment collection.
