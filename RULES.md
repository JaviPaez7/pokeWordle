# Reglas de Desarrollo Asistido por IA (PokeWordle)

> **Obsoleto como fuente principal.** Usa [`AGENTS.md`](./AGENTS.md) y `.cursor/rules/`. Este archivo se conserva por historial.

## Resumen (aún válido)

- Conventional Commits (`feat:`, `fix:`, …) cuando el usuario pida commit
- Componentes funcionales; `"use client"` solo si hace falta
- Tailwind + paleta del juego; feedback visual en UI nueva
- TypeScript estricto; sin `console.log` innecesarios en commit
- UI en español (`src/lib/translations.ts`)
- Verificar con `npm run dev` tras cambios complejos

## Corregido respecto a versiones anteriores

- Prod: **Docker / GHCR / Traefik** en `pokewordle.javistudio.dev` — **no Vercel**
- Dev: puerto **9002**
- **No** auto `git push` — solo con confirmación del usuario
