"use client";

import { useState } from "react";
import { usePokedex } from "@/hooks/use-pokedex";
import { POKEMON_LIST_ALL } from "@/lib/pokemon";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import Image from "next/image";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export function PokedexModal() {
  const { capturedIds } = usePokedex();
  const [filter, setFilter] = useState<"all" | "captured" | "missing">("all");

  const filtered = POKEMON_LIST_ALL.filter(p => {
    if (filter === "captured") return capturedIds.includes(p.id);
    if (filter === "missing") return !capturedIds.includes(p.id);
    return true;
  });

  const percentage = Math.round((capturedIds.length / POKEMON_LIST_ALL.length) * 100);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Ver Pokédex"
          className="rounded-xl text-[hsl(var(--poke-ink))] hover:bg-[hsl(var(--poke-soft))]"
        >
          <BookOpen className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[85vh] max-w-2xl flex-col border-2 border-[hsl(var(--poke-ink)/0.1)] bg-white text-[hsl(var(--poke-ink))]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-headline text-2xl text-[hsl(var(--poke-ink))]">
            Mi Pokédex
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <div className="flex justify-between text-sm font-semibold text-[hsl(var(--poke-ink)/0.65)]">
            <span>{capturedIds.length} capturados de {POKEMON_LIST_ALL.length}</span>
            <span>{percentage}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-xl bg-[hsl(var(--poke-soft))]">
            <div
              className="h-full rounded-xl bg-[hsl(var(--poke-yellow))] transition-all duration-700"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>

        <div className="flex gap-2">
          {(["all", "captured", "missing"] as const).map(f => (
            <Button
              key={f}
              variant="ghost"
              onClick={() => setFilter(f)}
              className={cn(
                "flex-1 rounded-xl text-xs font-bold transition-all",
                filter === f
                  ? "bg-[hsl(var(--poke-yellow))] text-[hsl(var(--poke-ink))] hover:bg-[hsl(var(--poke-yellow))]"
                  : "bg-[hsl(var(--poke-soft))] text-[hsl(var(--poke-ink)/0.6)] hover:bg-[hsl(var(--poke-soft))]"
              )}
            >
              {f === "all" ? "Todos" : f === "captured" ? "Capturados" : "Sin capturar"}
            </Button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto pr-1">
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-8">
            {filtered.map(p => {
              const captured = capturedIds.includes(p.id);
              return (
                <div
                  key={p.id}
                  title={captured ? p.name : "???"}
                  className={cn(
                    "flex aspect-square items-center justify-center rounded-xl border-2 transition-transform duration-200",
                    captured
                      ? "border-[hsl(var(--poke-ink)/0.1)] bg-[hsl(var(--poke-soft))] hover:-translate-y-0.5"
                      : "border-[hsl(var(--poke-ink)/0.06)] bg-white opacity-45"
                  )}
                >
                  <Image
                    src={p.spriteUrl}
                    alt={captured ? p.name : "???"}
                    width={40}
                    height={40}
                    className={cn("h-full w-full object-contain p-1", !captured && "brightness-0")}
                  />
                </div>
              );
            })}
          </div>
          {filtered.length === 0 && (
            <p className="py-12 text-center text-sm font-semibold text-[hsl(var(--poke-ink)/0.45)]">
              {filter === "captured" ? "Aún no has capturado ningún Pokémon. ¡Sigue jugando!" : "¡Los has capturado todos!"}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
