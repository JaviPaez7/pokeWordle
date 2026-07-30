# Pokewordle Daily

Juego diario de adivinar Pokémon (español). Prod: [pokewordle.javistudio.dev](https://pokewordle.javistudio.dev).

`RULES.md` es legado; este archivo manda. Deploy = Docker/GHCR/Traefik (**no Vercel**).

## Stack

- Next.js 15 (App Router, `standalone`) · React 18 · TypeScript · Tailwind · shadcn/ui
- Datos: `src/lib/pokemon-data.ts` + daily seed `daily-pokemon.ts`
- Hints: OpenRouter (`OPENROUTER_API_KEY`) + fallback local Oak
- Infra: GHCR `ghcr.io/javipaez7/pokewordle` · Traefik · `/opt/pokeWordle`

## Comandos

```bash
npm install
npm run dev          # Turbopack en :9002 (no :3000)
npm run build && npm start
npm run lint
npm run typecheck
```

## Modos

| Ruta | Modo |
|------|------|
| `/` | Clásico (pistas atributos) + practice / `?vs=` |
| `/silhouette` | Silueta |
| `/audio` | Cry |
| `/survival` | Racha (localStorage) |

Gens 1–9 (`pokewordle-generations`). Progreso en `localStorage`.

## i18n

Sin framework: UI `lang="es"`. Labels en `src/lib/translations.ts`. Strings nuevas en español.

## No negociables

1. Deploy solo Docker/GHCR — no reintroducir Vercel como prod.
2. `"use client"` solo cuando haga falta; Tailwind + paleta poke existente.
3. Tipado estricto; sin `any` de relleno; quitar `console.log` antes de commit.
4. Commits: Conventional Commits **solo si el usuario lo pide** (no auto-push).
5. Verificar con `npm run dev` tras cambios complejos.
6. Secrets: OpenRouter vía env / `/opt/secrets/shared.env` — no committear.
