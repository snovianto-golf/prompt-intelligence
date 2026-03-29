# Prompt Intelligence — TODO

## Backend
- [x] Add `promptHistory` table to drizzle schema (userId, prompt, result JSON, createdAt)
- [x] Generate and apply DB migration
- [x] Add `optimizePrompt` tRPC procedure (public) with LLM structured JSON response
- [x] LLM response schema: score, promptType, analysis (issues[], missingInfo[]), optimizedPrompt, superPrompt, simulatedResponse, reusableTemplate

## Frontend
- [x] Global brutalist design tokens in index.css (black/white, heavy fonts, thick borders)
- [x] Add Space Grotesk + IBM Plex Mono fonts via Google Fonts CDN
- [x] Build Home.tsx: hero header with massive typography
- [x] Build PromptInput component: large textarea + Optimize button
- [x] Build ResultsPanel component with all 7 output sections
- [x] Prompt Quality Score — circular/numeric display with color coding
- [x] Prompt Type badge — color-coded by category
- [x] Prompt Analysis section — issues + missing info lists
- [x] Optimized Prompt section — copyable text block
- [x] Super Prompt section — max 10 lines, monospace
- [x] Simulated AI Response Preview — 2–3 sentence preview
- [x] Reusable Template section — collapsible/optional
- [x] Loading state with brutalist animation
- [x] Error state handling

## Quality
- [x] Vitest: test optimizePrompt procedure with mock LLM
- [x] Responsive layout (mobile-friendly)
- [x] Copy-to-clipboard for optimized outputs
