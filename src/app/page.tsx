'use client';

import { useState, useEffect } from 'react';
import { getDailyPokemon, getYesterdaysPokemon } from '@/lib/daily-pokemon';
import { POKEMON_LIST_ALL, getPokemonList, POKEMON_NAME_LIST_ALL, getPokemonNameList } from '@/lib/pokemon';
import { PokewordleGame } from '@/components/pokewordle-game';
import { GameShell } from '@/components/game-shell';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

function HomeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const vsParam = searchParams.get('vs');
  const [generations, setGenerations] = useState(3);
  const [pokemonList, setPokemonList] = useState(POKEMON_LIST_ALL);
  const [pokemonNameList, setPokemonNameList] = useState(POKEMON_NAME_LIST_ALL);
  const [correctPokemonName, setCorrectPokemonName] = useState('');
  const [yesterdaysPokemon, setYesterdaysPokemon] = useState('');
  const [isPractice, setIsPractice] = useState(false);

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
    const newNameList = getPokemonNameList(gen);
    setPokemonList(newList);
    setPokemonNameList(newNameList);
    if (vsParam) {
      try {
        const decoded = atob(vsParam);
        setCorrectPokemonName(decoded);
      } catch (e) {
        setCorrectPokemonName(getDailyPokemon('classic', gen));
      }
    } else {
      setCorrectPokemonName(getDailyPokemon('classic', gen));
    }
    setYesterdaysPokemon(getYesterdaysPokemon('classic', gen));
  };
  
  const handlePracticeMode = () => {
    setIsPractice(true);
    const randomIndex = Math.floor(Math.random() * pokemonList.length);
    setCorrectPokemonName(pokemonList[randomIndex].name);
    if (vsParam) {
        router.push('/');
    }
  };

  const handleExitPractice = () => {
    setIsPractice(false);
    if (vsParam) {
        router.push('/');
    }
    setCorrectPokemonName(getDailyPokemon('classic', generations));
  };

  const correctPokemon = pokemonList.find(p => p.name === correctPokemonName);

  return (
    <GameShell
      footer={
        <p>&copy; {new Date().getFullYear()} Pokewordle. ¡Vuelve mañana por un nuevo desafío!</p>
      }
    >
      <header className="space-y-4 pb-6 text-center">
        <p className="font-headline text-sm font-semibold uppercase tracking-[0.22em] text-[hsl(var(--poke-red))]">
          Atrapa la respuesta
        </p>
        <h1 className="poke-title animate-title-pop text-4xl sm:text-5xl md:text-6xl">
          {vsParam ? "¡Reto Multijugador!" : isPractice ? "Pokewordle Práctica" : "Pokewordle"}
        </h1>
        {!vsParam && !isPractice && (
          <p className="text-base font-semibold text-[hsl(var(--poke-ink)/0.75)] sm:text-lg">
            El Pokémon de ayer fue:{" "}
            <span className="font-extrabold text-[hsl(var(--poke-red))]">{yesterdaysPokemon}</span>
          </p>
        )}
        <div className="flex flex-wrap justify-center gap-3 pt-1">
          {!isPractice && !vsParam && (
            <Button onClick={handlePracticeMode} className="poke-btn-primary h-11 rounded-xl px-5">
              Modo Práctica
            </Button>
          )}
          {isPractice && (
            <>
              <Button onClick={handlePracticeMode} className="poke-btn-primary h-11 rounded-xl px-5">
                Siguiente Pokémon
              </Button>
              <Button onClick={handleExitPractice} className="poke-btn-secondary h-11 rounded-xl px-5">
                Volver al modo diario
              </Button>
            </>
          )}
          {vsParam && !isPractice && (
            <Button onClick={handleExitPractice} className="poke-btn-accent h-11 rounded-xl px-5">
              Salir del reto y jugar Diario
            </Button>
          )}
        </div>
      </header>

      <main>
        {correctPokemon ? (
          <PokewordleGame 
            key={correctPokemon.name}
            correctPokemon={correctPokemon} 
            pokemonList={pokemonList} 
            pokemonNameList={pokemonNameList} 
            isPractice={isPractice}
            isVs={!!vsParam}
          />
        ) : (
          <div className="py-10 text-center font-headline text-lg text-[hsl(var(--poke-ink)/0.6)]">
            Cargando Pokémon...
          </div>
        )}
      </main>
      
      <div className="mx-auto mt-8 w-full max-w-xs space-y-2">
        <Label htmlFor="generations" className="font-headline text-[hsl(var(--poke-ink))]">
          Generaciones
        </Label>
        <Select onValueChange={handleGenerationChange} defaultValue={String(generations)}>
          <SelectTrigger
            id="generations"
            className="h-11 rounded-xl border-2 border-[hsl(var(--poke-ink)/0.12)] bg-[hsl(var(--poke-soft))] font-semibold"
          >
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

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        <Button asChild className="poke-btn-secondary h-12 rounded-xl">
          <Link href="/silhouette">Modo Silueta</Link>
        </Button>
        <Button asChild className="poke-btn-secondary h-12 rounded-xl">
          <Link href="/audio">Modo Audio</Link>
        </Button>
        <Button asChild className="poke-btn-secondary h-12 rounded-xl">
          <Link href="/survival">Modo Supervivencia</Link>
        </Button>
      </div>
    </GameShell>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[hsl(199_70%_78%)] font-headline text-xl text-[hsl(var(--poke-ink))]">
          Cargando...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
