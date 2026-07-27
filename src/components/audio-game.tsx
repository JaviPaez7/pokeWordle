"use client";

import { useState, useEffect, useRef } from "react";
import type { Pokemon } from "@/lib/pokemon";
import { GuessInput } from "./guess-input";
import { Button } from "./ui/button";
import { useToast } from "@/hooks/use-toast";
import { Play, Volume2, VolumeX, RotateCcw, Check, X } from "lucide-react";
import Confetti from "react-confetti";
import { useWindowSize } from "react-use";
import { playPokemonCry } from "@/lib/audio";
import { cn } from "@/lib/utils";
import Image from "next/image";

interface AudioGameProps {
  correctPokemon: Pokemon;
  pokemonList: Pokemon[];
}

type GameStatus = "playing" | "won" | "given_up";

export function AudioGame({ correctPokemon, pokemonList }: AudioGameProps) {
  const [status, setStatus] = useState<GameStatus>("playing");
  const [attempts, setAttempts] = useState<string[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [playCount, setPlayCount] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();
  const { width, height } = useWindowSize();

  const storageKey = `pokewordle-audio-${correctPokemon.name}`;
  const CRY_URL = `https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/${correctPokemon.id}.ogg`;

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.status) setStatus(parsed.status);
        if (parsed.attempts) setAttempts(parsed.attempts);
        if (parsed.status === "won") setShowConfetti(true);
      } catch (_) {}
    }
  }, [correctPokemon]);

  useEffect(() => {
    if (status !== "playing") {
      localStorage.setItem(storageKey, JSON.stringify({ status, attempts }));
    }
  }, [status, attempts]);

  const handlePlay = () => {
    if (isPlaying) return;
    
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    const audio = new Audio(CRY_URL);
    audio.volume = 0.5;
    audioRef.current = audio;
    setIsPlaying(true);
    setPlayCount(c => c + 1);

    audio.play().catch(() => toast({ title: "Error de audio", description: "No se pudo reproducir el sonido.", variant: "destructive" }));
    audio.onended = () => setIsPlaying(false);
  };

  const handleGuess = (guess: string): boolean => {
    if (status !== "playing") return false;

    if (attempts.find(a => a.toLowerCase() === guess.toLowerCase())) {
      toast({ title: "Ya lo intentaste", description: `Ya has probado con "${guess}".`, variant: "destructive" });
      return false;
    }

    const newAttempts = [...attempts, guess];
    setAttempts(newAttempts);

    if (guess.toLowerCase() === correctPokemon.name.toLowerCase()) {
      setStatus("won");
      setShowConfetti(true);
      playPokemonCry(correctPokemon.id);
      toast({ title: "¡Correcto! 🎉", description: `¡Era ${correctPokemon.name}!` });
    } else {
      toast({ title: "Incorrecto ❌", description: "Ese no es. ¡Sigue intentándolo!", variant: "destructive" });
      return false;
    }
    return true;
  };

  const handleGiveUp = () => {
    setStatus("given_up");
    localStorage.setItem(storageKey, JSON.stringify({ status: "given_up", attempts }));
  };

  const isFinished = status !== "playing";

  return (
    <div className="w-full space-y-8 flex flex-col items-center">
      {showConfetti && <Confetti width={width} height={height} recycle={false} />}

      {/* Pokémon Reveal or Mystery */}
      <div className="relative w-40 h-40 flex items-center justify-center">
        {isFinished ? (
          <div className="flex flex-col items-center gap-3 animate-in fade-in-50">
            <Image
              src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${correctPokemon.id}.png`}
              alt={correctPokemon.name}
              width={160}
              height={160}
              className="drop-shadow-2xl"
            />
            <span className="font-headline text-2xl font-bold capitalize text-[hsl(var(--poke-ink))]">{correctPokemon.name}</span>
          </div>
        ) : (
          <div className="flex h-36 w-36 items-center justify-center rounded-2xl border-2 border-[hsl(var(--poke-ink)/0.1)] bg-[hsl(var(--poke-soft))]">
            <Volume2 className="h-16 w-16 text-[hsl(var(--poke-ink)/0.25)]" />
          </div>
        )}
      </div>

      <div className="relative flex items-center justify-center">
        {isPlaying && (
          <>
            <div className="absolute h-32 w-32 animate-ping rounded-2xl border-2 border-[hsl(var(--poke-yellow)/0.5)]" />
            <div className="absolute h-24 w-24 animate-ping rounded-2xl border-2 border-[hsl(var(--poke-yellow)/0.7)] [animation-delay:150ms]" />
          </>
        )}
        <Button
          onClick={handlePlay}
          disabled={isPlaying}
          className={cn(
            "h-20 w-20 rounded-2xl font-bold text-[hsl(var(--poke-ink))] transition-transform duration-200",
            isPlaying
              ? "scale-105 bg-[hsl(var(--poke-yellow))]"
              : "poke-btn-primary hover:scale-105 active:scale-95"
          )}
          aria-label="Reproducir grito del Pokémon"
        >
          <Play className="h-8 w-8 fill-[hsl(var(--poke-ink))]" />
        </Button>
      </div>

      {playCount > 0 && (
        <p className="text-xs font-semibold text-[hsl(var(--poke-ink)/0.5)]">
          Reproducido {playCount} {playCount === 1 ? "vez" : "veces"}
        </p>
      )}

      {attempts.length > 0 && (
        <div className="w-full max-w-xs space-y-2">
          <p className="text-center font-headline text-xs uppercase tracking-wider text-[hsl(var(--poke-ink)/0.5)]">Intentos</p>
          <div className="space-y-1">
            {attempts.map((a, i) => {
              const isCorrect = a.toLowerCase() === correctPokemon.name.toLowerCase();
              return (
                <div
                  key={i}
                  className={cn(
                    "flex items-center justify-between rounded-xl px-4 py-2 text-sm font-semibold",
                    isCorrect
                      ? "border-2 border-emerald-500/30 bg-emerald-50 text-emerald-700"
                      : "border-2 border-rose-500/20 bg-rose-50 text-rose-700"
                  )}
                >
                  <span className="capitalize">{a}</span>
                  {isCorrect ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {status === "playing" && (
        <div className="w-full space-y-3">
          <GuessInput pokemonList={pokemonList} onSubmit={handleGuess} disabled={false} />
          {attempts.length >= 3 && (
            <div className="text-center">
              <Button
                variant="ghost"
                onClick={handleGiveUp}
                className="text-xs text-[hsl(var(--poke-ink)/0.5)] hover:text-[hsl(var(--poke-ink))]"
              >
                <RotateCcw className="mr-1 h-3 w-3" /> Rendirse y ver la respuesta
              </Button>
            </div>
          )}
        </div>
      )}

      {status === "won" && (
        <div className="w-full space-y-1 rounded-2xl border-2 border-emerald-500/25 bg-emerald-50 p-4 text-center">
          <p className="font-headline text-lg font-bold text-emerald-700">
            ¡Lo adivinaste en {attempts.length} {attempts.length === 1 ? "intento" : "intentos"}!
          </p>
          <p className="text-sm font-semibold text-[hsl(var(--poke-ink)/0.65)]">Vuelve mañana por un nuevo reto.</p>
        </div>
      )}

      {status === "given_up" && (
        <div className="w-full space-y-1 rounded-2xl border-2 border-rose-500/25 bg-rose-50 p-4 text-center">
          <p className="font-headline text-lg font-bold text-rose-700">Te has rendido</p>
          <p className="text-sm font-semibold text-[hsl(var(--poke-ink)/0.65)]">
            Era <span className="font-extrabold text-[hsl(var(--poke-ink))]">{correctPokemon.name}</span>. Vuelve mañana.
          </p>
        </div>
      )}
    </div>
  );
}
