import { POKEMON_DATA, type PokemonData } from "@/lib/pokemon-data";

const TYPE_ES: Record<string, string> = {
  normal: "normal",
  fire: "fuego",
  water: "agua",
  electric: "eléctrico",
  grass: "planta",
  ice: "hielo",
  fighting: "lucha",
  poison: "veneno",
  ground: "tierra",
  flying: "volador",
  psychic: "psíquico",
  bug: "bicho",
  rock: "roca",
  ghost: "fantasma",
  dragon: "dragón",
  dark: "siniestro",
  steel: "acero",
  fairy: "hada",
};

const HABITAT_ES: Record<string, string> = {
  cave: "cuevas",
  forest: "bosques",
  grassland: "praderas",
  mountain: "montañas",
  rare: "lugares muy raros",
  "rough-terrain": "terreno abrupto",
  sea: "el mar",
  urban: "ciudades",
  "waters-edge": "la orilla del agua",
  unknown: "parajes misteriosos",
};

const STAGE_HINT: Record<number, string> = {
  1: "todavía está al principio de su línea evolutiva",
  2: "ya ha dado un paso en su evolución, pero quizá no el último",
  3: "parece haber alcanzado una forma bastante avanzada",
};

function typeLabel(type: string): string {
  return TYPE_ES[type] ?? type;
}

function habitatLabel(habitat: string): string {
  return HABITAT_ES[habitat] ?? "sitios curiosos";
}

/** Pista local (sin IA) para cuando OpenRouter falle. Nunca revela el nombre. */
export function buildLocalOakHint(pokemonName: string): string {
  const pokemon =
    POKEMON_DATA.find((p) => p.name.toLowerCase() === pokemonName.toLowerCase()) ??
    null;

  if (!pokemon) {
    return "Hmm… mis notas están un poco borrosas hoy. Fíjate bien en sus tipos y hábitat; la respuesta está más cerca de lo que crees.";
  }

  return pickHint(pokemon);
}

function pickHint(pokemon: PokemonData): string {
  const types = pokemon.types.map(typeLabel);
  const typeText =
    types.length > 1
      ? `mezcla afinidades de ${types[0]} y ${types[1]}`
      : `está muy ligado al tipo ${types[0]}`;
  const habitat = habitatLabel(pokemon.habitat);
  const stage = STAGE_HINT[pokemon.evolutionStage] ?? STAGE_HINT[1];
  const size =
    pokemon.height < 0.8
      ? "es más bien bajito"
      : pokemon.height > 1.8
        ? "tiene un porte bastante imponente"
        : "no destaca demasiado por su altura";
  const weight =
    pokemon.weight < 20
      ? "pesa relativamente poco"
      : pokemon.weight > 100
        ? "es sorprendentemente pesado"
        : "tiene un peso intermedio";

  const options = [
    `Si prestas atención a la naturaleza, notarás que ${typeText}. Suele verse por ${habitat}.`,
    `Los entrenadores comentan que ${stage}. Además, ${size} y ${weight}.`,
    `Mis registros dicen que se siente como en casa en ${habitat}. Y sí: ${typeText}.`,
    `No te diré el nombre, pero ${size}, ${weight}, y ${typeText}. Busca indicios en ${habitat}.`,
    `Una pista de laboratorio: ${stage}. Su energía recuerda al tipo ${types[0]}${
      types[1] ? `, con un toque de ${types[1]}` : ""
    }.`,
  ];

  // Deterministic pick so the same daily Pokémon gets a stable local hint.
  const idx = pokemon.id % options.length;
  return options[idx];
}
