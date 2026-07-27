"use client";

import { useState, useEffect } from "react";
import type { Pokemon } from "@/lib/pokemon";
import { GuessInput } from "./guess-input";
import { Button } from "./ui/button";
import { useToast } from "@/hooks/use-toast";
import { RefreshCw, Heart, HeartCrack } from "lucide-react";
import Confetti from "react-confetti";
import { useWindowSize } from "react-use";
import { playPokemonCry } from "@/lib/audio";
import { usePokedex } from "@/hooks/use-pokedex";
import { POKEMON_DATA } from "@/lib/pokemon-data";
import { comparePokemon } from "@/lib/comparison";
import { GuessGrid } from "./guess-grid";
import type { ValidatePokemonGuessOutput } from "@/lib/types";
import { cn } from "@/lib/utils";
import Image from "next/image";

const MAX_LIVES = 3;

interface SurvivalGameProps {
  initialPokemon: Pokemon;
  pokemonList: Pokemon[];
}

type GameStatus = "playing" | "game_over";

function getRandomPokemon(list: Pokemon[], exclude?: string): Pokemon {
  const filtered = exclude ? list.filter(p => p.name !== exclude) : list;
  return filtered[Math.floor(Math.random() * filtered.length)];
}

export function SurvivalGame({ initialPokemon, pokemonList }: SurvivalGameProps) {
  const [currentPokemon, setCurrentPokemon] = useState<Pokemon>(initialPokemon);
  const [lives, setLives] = useState(MAX_LIVES);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [status, setStatus] = useState<GameStatus>("playing");
  const [guesses, setGuesses] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<(ValidatePokemonGuessOutput | null)[]>([]);
  const [showConfetti, setShowConfetti] = useState(false);
  const [justWon, setJustWon] = useState(false);
  const { toast } = useToast();
  const { width, height } = useWindowSize();
  const { capture } = usePokedex();

  useEffect(() => {
    const saved = localStorage.getItem("pokewordle-survival-best");
    if (saved) setBestStreak(parseInt(saved, 10));
  }, []);

  const handleGuess = (guess: string): boolean => {
    if (status !== "playing") return false;

    if (guesses.find(g => g.toLowerCase() === guess.toLowerCase())) {
      toast({ title: "Ya lo intentaste", description: `Ya has probado con "${guess}".`, variant: "destructive" });
      return false;
    }

    const guessedData = POKEMON_DATA.find(p => p.name.toLowerCase() === guess.toLowerCase());
    const correctData = POKEMON_DATA.find(p => p.name.toLowerCase() === currentPokemon.name.toLowerCase());

    if (!guessedData || !correctData) {
      toast({ title: "Error", description: "No se encontraron datos del Pokémon.", variant: "destructive" });
      return false;
    }

    const feedbackResult = comparePokemon(guessedData, correctData);
    const result: ValidatePokemonGuessOutput = {
      ...feedbackResult,
      guessedPokemon: {
        name: guessedData.name,
        photoUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${guessedData.id}.png`,
        type: guessedData.types[0],
        secondaryType: guessedData.types[1] || "N/A",
        habitat: guessedData.habitat,
        evolutionStage: `Stage ${guessedData.evolutionStage}`,
        height: `${guessedData.height}m`,
        weight: `${guessedData.weight}kg`,
      },
    };

    setGuesses(prev => [...prev, guess]);
    setFeedback(prev => [...prev, result]);

    if (guess.toLowerCase() === currentPokemon.name.toLowerCase()) {
      // Correct!
      playPokemonCry(correctData.id);
      capture(correctData.id);
      const newStreak = streak + 1;
      setStreak(newStreak);
      if (newStreak > bestStreak) {
        setBestStreak(newStreak);
        localStorage.setItem("pokewordle-survival-best", String(newStreak));
      }
      setShowConfetti(true);
      setJustWon(true);
      toast({ title: `¡Correcto! Racha: ${newStreak} 🔥`, description: "¡Sigue así!" });
      setTimeout(() => setShowConfetti(false), 3000);
    } else {
      // Wrong
      const newLives = lives - 1;
      setLives(newLives);
      if (newLives <= 0) {
        setStatus("game_over");
        toast({ title: "💀 ¡Game Over!", description: `El Pokémon era ${currentPokemon.name}. Racha final: ${streak}.`, variant: "destructive" });
      } else {
        toast({ title: `Incorrecto ❌ — ${newLives} ${newLives === 1 ? "vida" : "vidas"} restantes`, variant: "destructive" });
        return false;
      }
    }
    return true;
  };

  const handleNextPokemon = () => {
    const next = getRandomPokemon(pokemonList, currentPokemon.name);
    setCurrentPokemon(next);
    setGuesses([]);
    setFeedback([]);
    setJustWon(false);
  };

  const handleRestart = () => {
    const next = getRandomPokemon(pokemonList);
    setCurrentPokemon(next);
    setGuesses([]);
    setFeedback([]);
    setLives(MAX_LIVES);
    setStreak(0);
    setStatus("playing");
    setJustWon(false);
  };

  const livesArray = Array.from({ length: MAX_LIVES });

  return (
    <div className="w-full space-y-6">
      {showConfetti && <Confetti width={width} height={height} recycle={false} numberOfPieces={150} />}

      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-1.5">
          {livesArray.map((_, i) => (
            <div key={i} className={cn("transition-all duration-300", i < lives ? "scale-110 text-rose-500" : "text-[hsl(var(--poke-ink)/0.2)]")}>
              {i < lives ? <Heart className="h-6 w-6 fill-rose-500" /> : <HeartCrack className="h-6 w-6" />}
            </div>
          ))}
        </div>
        <div className="text-right">
          <div className="font-headline text-lg font-bold text-[hsl(var(--poke-ink))]">Racha {streak}</div>
          <div className="text-xs font-semibold text-[hsl(var(--poke-ink)/0.5)]">Mejor: {bestStreak}</div>
        </div>
      </div>

      <GuessGrid guesses={guesses} feedback={feedback} />

      {status === "playing" && !justWon && (
        <GuessInput pokemonList={pokemonList} onSubmit={handleGuess} disabled={false} />
      )}

      {justWon && status === "playing" && (
        <div className="flex flex-col items-center gap-4">
          <div className="w-full rounded-2xl border-2 border-emerald-500/25 bg-emerald-50 p-4 text-center">
            <p className="font-bold text-emerald-700">
              ¡Era <span className="font-extrabold text-[hsl(var(--poke-ink))]">{currentPokemon.name}</span>! Racha actual: {streak}
            </p>
          </div>
          <Button onClick={handleNextPokemon} className="poke-btn-primary h-12 rounded-xl px-8">
            Siguiente Pokémon
          </Button>
        </div>
      )}

      {status === "game_over" && (
        <div className="flex flex-col items-center gap-4">
          <div className="w-full space-y-2 rounded-2xl border-2 border-rose-500/25 bg-rose-50 p-5 text-center">
            <p className="font-headline text-xl font-bold text-rose-700">Game Over</p>
            <p className="text-sm font-semibold text-[hsl(var(--poke-ink)/0.7)]">
              El Pokémon era: <span className="font-extrabold text-[hsl(var(--poke-ink))]">{currentPokemon.name}</span>
            </p>
            <div className="flex justify-center gap-2 pt-1">
              <Image
                src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${currentPokemon.id}.png`}
                alt={currentPokemon.name}
                width={80}
                height={80}
              />
            </div>
            <p className="text-sm font-semibold text-[hsl(var(--poke-ink)/0.55)]">
              Racha final: <span className="font-headline text-lg font-bold text-[hsl(var(--poke-red))]">{streak}</span>
            </p>
            {streak >= bestStreak && streak > 0 && (
              <p className="text-xs font-bold text-[hsl(var(--poke-red))]">¡Nuevo récord personal!</p>
            )}
          </div>
          <Button onClick={handleRestart} className="poke-btn-accent h-12 rounded-xl px-8">
            <RefreshCw className="mr-2 h-4 w-4" />
            Intentar de nuevo
          </Button>
        </div>
      )}
    </div>
  );
}
