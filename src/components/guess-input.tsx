"use client"

import * as React from "react"
import Image from "next/image";
import { Check, ChevronsUpDown } from "lucide-react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import type { Pokemon } from "@/lib/pokemon";

interface GuessInputProps {
  pokemonList: Pokemon[];
  onSubmit: (guess: string) => boolean | void;
  disabled: boolean;
}

const FormSchema = z.object({
  pokemon: z.string({
    required_error: "Por favor, elige un Pokémon.",
  }),
})

export function GuessInput({ pokemonList, onSubmit, disabled }: GuessInputProps) {
  const [open, setOpen] = React.useState(false)
  const [isShaking, setIsShaking] = React.useState(false)

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
  })

  function handleSelect(currentValue: string) {
    const value = form.getValues("pokemon")
    const newValue = currentValue === value ? "" : currentValue
    
    if (newValue) {
      const result = onSubmit(newValue);
      if (result === false) {
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 400);
        return;
      }
    }
    
    // We don't reset the form here to allow the user to see what they selected
    // The parent component is responsible for the game flow.
    setOpen(false);
  }

  // We keep the form to handle the popover state and structure, but submit is manual
  return (
    <Form {...form}>
      <form onSubmit={(e) => e.preventDefault()} className={cn("flex w-full items-start space-x-2", isShaking && "animate-shake")}>
        <FormField
          control={form.control}
          name="pokemon"
          render={({ field }) => (
            <FormItem className="flex flex-col w-full">
              <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={open}
                      className={cn(
                        "h-14 w-full justify-between rounded-xl border-2 border-[hsl(var(--poke-ink)/0.12)] bg-white text-base font-semibold text-[hsl(var(--poke-ink))] transition-all hover:bg-[hsl(var(--poke-soft))] focus:ring-2 focus:ring-[hsl(var(--poke-yellow))]",
                        !field.value && "text-[hsl(var(--poke-ink)/0.45)]"
                      )}
                      disabled={disabled}
                    >
                      {disabled ? 'Adivinando...' : 'Escribe un nombre de Pokémon...'}
                      <ChevronsUpDown className="ml-2 h-5 w-5 shrink-0 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-[--radix-popover-trigger-width] overflow-hidden rounded-xl border-2 border-[hsl(var(--poke-ink)/0.1)] bg-white p-0 shadow-lg">
                  <Command className="bg-transparent">
                    <CommandInput placeholder="Buscar Pokémon..." />
                    <CommandEmpty>Pokémon no encontrado.</CommandEmpty>
                    <CommandList>
                      <CommandGroup>
                        {pokemonList.map((pokemon) => (
                          <CommandItem
                            value={pokemon.name}
                            key={pokemon.id}
                            onSelect={handleSelect}
                          >
                             <Image src={pokemon.spriteUrl} alt={pokemon.name} width={24} height={24} className="mr-2"/>
                            {pokemon.name}
                            <Check
                              className={cn(
                                "ml-auto h-4 w-4",
                                field.value && field.value.toLowerCase() === pokemon.name.toLowerCase() ? "opacity-100" : "opacity-0"
                              )}
                            />
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
      </form>
    </Form>
  )
}
