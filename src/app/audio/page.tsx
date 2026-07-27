'use client';

import { useState, useEffect } from 'react';
import { getDailyPokemon } from '@/lib/daily-pokemon';
import { POKEMON_LIST_ALL, getPokemonList } from '@/lib/pokemon';
import { AudioGame } from '@/components/audio-game';
import { GameShell } from '@/components/game-shell';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function AudioPage() {
  const [generations, setGenerations] = useState(3);
  const [pokemonList, setPokemonList] = useState(POKEMON_LIST_ALL);
  const [correctPokemonName, setCorrectPokemonName] = useState('');

  useEffect(() => {
    const storedGenerations = localStorage.getItem('pokewordle-generations');
    const initialGenerations = storedGenerations ? parseInt(storedGenerations, 10) : 3;
    handleGenerationChange(String(initialGenerations));
  }, []);

  const handleGenerationChange = (value: string) => {
    const gen = parseInt(value, 10);
    setGenerations(gen);
    localStorage.setItem('pokewordle-generations', String(gen));
    const newList = getPokemonList(gen);
    setPokemonList(newList);
    setCorrectPokemonName(getDailyPokemon('audio', gen));
  };

  const correctPokemon = pokemonList.find(p => p.name === correctPokemonName);

  return (
    <GameShell
      panelClassName="max-w-md"
      footer={<p>&copy; {new Date().getFullYear()} Pokewordle. ¡Vuelve mañana por un nuevo desafío!</p>}
    >
      <header className="space-y-3 py-4 text-center">
        <p className="font-headline text-sm font-semibold uppercase tracking-[0.22em] text-[hsl(var(--poke-red))]">
          Modo audio
        </p>
        <h1 className="poke-title text-4xl sm:text-5xl">
          ¿De quién es ese grito?
        </h1>
        <p className="text-base font-semibold text-[hsl(var(--poke-ink)/0.7)]">
          Escucha el grito y adivina el Pokémon. Puedes reproducirlo tantas veces como quieras.
        </p>
      </header>

      <main>
        {correctPokemon ? (
          <AudioGame
            key={correctPokemon.name}
            correctPokemon={correctPokemon}
            pokemonList={pokemonList}
          />
        ) : (
          <div className="py-8 text-center font-headline text-[hsl(var(--poke-ink)/0.6)]">Cargando Pokémon...</div>
        )}
      </main>

      <div className="mx-auto mt-8 w-full max-w-xs space-y-2">
        <Label htmlFor="generations-audio" className="font-headline text-[hsl(var(--poke-ink))]">Generaciones</Label>
        <Select onValueChange={handleGenerationChange} defaultValue={String(generations)}>
          <SelectTrigger id="generations-audio" className="h-11 rounded-xl border-2 border-[hsl(var(--poke-ink)/0.12)] bg-[hsl(var(--poke-soft))] font-semibold">
            <SelectValue placeholder="Seleccionar generaciones" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">Gen 1 (151 Pokémon)</SelectItem>
            <SelectItem value="2">Gen 1-2 (251 Pokémon)</SelectItem>
            <SelectItem value="3">Gen 1-3 (386 Pokémon)</SelectItem>
            <SelectItem value="4">Gen 1-4 (493 Pokémon)</SelectItem>
            <SelectItem value="5">Gen 1-5 (649 Pokémon)</SelectItem>
            <SelectItem value="6">Gen 1-6 (721 Pokémon)</SelectItem>
            <SelectItem value="7">Gen 1-7 (809 Pokémon)</SelectItem>
            <SelectItem value="8">Gen 1-8 (905 Pokémon)</SelectItem>
            <SelectItem value="9">Gen 1-9 (1025 Pokémon)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="mt-6 text-center">
        <Button asChild className="poke-btn-secondary h-11 rounded-xl px-5">
          <Link href="/">Volver al modo Clásico</Link>
        </Button>
      </div>
    </GameShell>
  );
}
