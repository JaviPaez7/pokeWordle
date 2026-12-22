# Pokewordle Daily

Juego diario de adivinar Pokémon. Dos modos, generaciones seleccionables y resultados compartibles.

**Estado:** proyecto en pausa desde diciembre de 2026, sin demo en línea. Se puede levantar en local con los pasos de abajo.

![Pokewordle Daily](public/pokewor.png)

## Características

- **Modo clásico** — pistas por tipo, hábitat, evolución, altura y peso
- **Silueta** — ¿quién es ese Pokémon?
- Pokémon del día por modo
- Selector de generaciones (1 · 1–2 · 1–3)
- Intentos ilimitados y resultados para compartir
- UI responsive (móvil y escritorio)

### Pistas del modo clásico

| Color | Significado |
|-------|-------------|
| Verde | Coincidencia exacta |
| Amarillo | Parcial (p. ej. tipo correcto, slot incorrecto) |
| Rojo | Sin coincidencia |

## Stack

| Capa | Tecnología |
|------|------------|
| App | Next.js · TypeScript |
| UI | Tailwind CSS · shadcn/ui |
| Infra | Docker · Traefik · GHCR |

## Arranque local

```bash
git clone https://github.com/JaviPaez7/pokeWordle.git
cd pokeWordle
npm install
npm run dev                   # http://localhost:3000
```

```bash
npm run build
npm start
npm run lint
npm run typecheck
```

## Despliegue

Imagen `ghcr.io/javipaez7/pokewordle` + Compose con Traefik. CI en GitHub Actions. Ahora mismo no está desplegado.

---

¡Buena suerte, entrenador!
