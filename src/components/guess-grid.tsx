"use client";

import type { ValidatePokemonGuessOutput } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Shield, ShieldPlus, Ruler, Scale, Mountain, Shell, ArrowUp, ArrowDown, Image as ImageIcon, Loader } from "lucide-react";
import Image from "next/image";
import { formatValue } from "@/lib/translations";

interface GuessGridProps {
  guesses: string[];
  feedback: (ValidatePokemonGuessOutput | null)[];
}

const headers = [
    { label: "", icon: ImageIcon },
    { label: "Pokémon", icon: null },
    { label: "Tipo 1", icon: Shield },
    { label: "Tipo 2", icon: ShieldPlus },
    { label: "Hábitat", icon: Mountain },
    { label: "Etapa", icon: Shell },
    { label: "Altura", icon: Ruler },
    { label: "Peso", icon: Scale },
];

const feedbackKeys: (keyof Omit<ValidatePokemonGuessOutput, 'guessedPokemon' | 'heightDirection' | 'weightDirection'>)[] = [
    'typeFeedback',
    'secondaryTypeFeedback',
    'habitatFeedback',
    'evolutionStageFeedback',
    'heightFeedback',
    'weightFeedback'
];

const statKeys: (keyof Omit<ValidatePokemonGuessOutput['guessedPokemon'], 'name' | 'photoUrl'>)[] = ['type', 'secondaryType', 'habitat', 'evolutionStage', 'height', 'weight'];

export function GuessGrid({ guesses, feedback }: GuessGridProps) {
  const showEmptyState = guesses.length === 0;

  return (
    <div className="w-full">
      <div className="overflow-x-auto rounded-2xl border-2 border-[hsl(var(--poke-ink)/0.08)] bg-[hsl(var(--poke-soft))] p-3">
        <div id="guess-grid-capture" className="min-w-[700px] bg-transparent">
          <div className="grid grid-cols-[auto_1.5fr_repeat(6,_1fr)] gap-2 border-b-2 border-[hsl(var(--poke-ink)/0.08)] px-2 pb-3">
            {headers.map((header, i) => (
              <div
                key={i}
                className="flex items-center justify-center gap-1.5 font-headline text-[11px] font-bold uppercase tracking-wider text-[hsl(var(--poke-ink)/0.55)]"
              >
                {header.icon && <header.icon className="h-3.5 w-3.5" />}
                <span>{header.label}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2.5 pt-3">
            {guesses.map((guess, index) => {
              const currentFeedback = feedback[index];
              const guessedPokemonStats = currentFeedback?.guessedPokemon;
              const isLoading = !currentFeedback;

              return (
                <div key={index} className="grid grid-cols-[auto_1.5fr_repeat(6,_1fr)] gap-2 animate-in fade-in-50 px-2">
                  <div className="flex h-14 items-center justify-center rounded-xl border-2 border-[hsl(var(--poke-ink)/0.08)] bg-white p-1">
                    {guessedPokemonStats?.photoUrl ? (
                      <Image src={guessedPokemonStats.photoUrl} alt={guess} width={48} height={48} className="shrink-0" />
                    ) : (
                       <ImageIcon className="h-6 w-6 text-[hsl(var(--poke-ink)/0.25)]" />
                    )}
                  </div>
                  <div className="flex h-14 items-center justify-center rounded-xl border-2 border-[hsl(var(--poke-ink)/0.08)] bg-white p-1 text-center text-sm font-extrabold tracking-wide text-[hsl(var(--poke-ink))]">
                      {guess}
                  </div>
                  {isLoading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="flex h-14 w-full items-center justify-center rounded-xl border-2 border-[hsl(var(--poke-ink)/0.06)] bg-white/70">
                            <Loader className="h-5 w-5 animate-spin text-[hsl(var(--poke-ink)/0.35)]" />
                        </div>
                    ))
                  ) : (
                    statKeys.map((key, i) => {
                      const feedbackKey = feedbackKeys[i];
                      const status = currentFeedback ? currentFeedback[feedbackKey] : "empty";
                      
                      let colorClass = "border-2 border-[hsl(var(--poke-ink)/0.06)] bg-white/80 text-[hsl(var(--poke-ink)/0.45)]";
                      if (status === "green") colorClass = "poke-tile-ok border-0";
                      else if (status === "yellow") colorClass = "poke-tile-close border-0";
                      else if (status === "red") colorClass = "poke-tile-miss border-0";

                      const delay = i * 150;

                      return (
                        <div
                          key={i}
                          className={cn(
                            "flex h-14 w-full animate-flip-in flex-col items-center justify-center rounded-xl p-1 text-center text-xs font-bold sm:text-sm",
                            colorClass
                          )}
                          style={{ animationDelay: `${delay}ms` }}
                        >
                          {guessedPokemonStats && (
                            <div className="flex items-center gap-1">
                              <span className="capitalize">{formatValue(key, guessedPokemonStats[key])}</span>
                              {feedbackKey === 'heightFeedback' && currentFeedback.heightDirection === 'up' && <ArrowUp className="h-4 w-4" />}
                              {feedbackKey === 'heightFeedback' && currentFeedback.heightDirection === 'down' && <ArrowDown className="h-4 w-4" />}
                              {feedbackKey === 'weightFeedback' && currentFeedback.weightDirection === 'up' && <ArrowUp className="h-4 w-4" />}
                              {feedbackKey === 'weightFeedback' && currentFeedback.weightDirection === 'down' && <ArrowDown className="h-4 w-4" />}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )
            })}

            {showEmptyState && (
              <div className="grid grid-cols-[auto_1.5fr_repeat(6,_1fr)] gap-2 px-2">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-14 w-full rounded-xl border-2 border-dashed border-[hsl(var(--poke-ink)/0.15)] bg-white/40"
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
