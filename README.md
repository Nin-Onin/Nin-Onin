# Niño Austria · portfolio

Freelance portfolio site: static Astro pages with two serverless endpoints on Vercel (the project form and the AI assistant).

- `npm run dev`: local site at http://localhost:4321
- `npm run build`: production build into `.vercel/output` (fails on placeholder text)
- `npm run verify`: type-check, lint, build, links, accessibility and background-contrast tests

Content lives in `src/data/`. The assistant's knowledge is generated from the same files.

- Setup, environment variables and the launch checklist: [docs/setup.md](docs/setup.md)
- Approved decisions and facts corrected during the build: [docs/decisions.md](docs/decisions.md)
- The original plan: [docs/plan/index.html](docs/plan/index.html)
