# Project Stack & Conventions
- **Language / Runtime**: Node.js 22 / TypeScript 5 (strict mode)
- **Frameworks**: React 19, Vite, Tailwind CSS, Telegram WebApp SDK (`window.Telegram.WebApp`)
- **Database / Storage**: Stateless frontend + fire-and-forget telemetry to FastAPI/SQLite (`VITE_API_BASE_URL/api/v1/events`)
- **Test & Lint Commands**: `npm run build && npx vitest run`
- **Naming Conventions**: camelCase for functions/vars, PascalCase for React components/types, < 250 LOC per file
