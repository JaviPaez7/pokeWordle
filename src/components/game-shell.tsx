import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface GameShellProps {
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  panelClassName?: string;
}

export function GameShell({
  children,
  footer,
  className,
  panelClassName,
}: GameShellProps) {
  return (
    <div
      className={cn(
        "relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-8 text-foreground selection:bg-[hsl(var(--poke-yellow)/0.35)]",
        className
      )}
    >
      <div className="pointer-events-none fixed inset-0 poke-world-bg" aria-hidden />
      <div className="pointer-events-none fixed inset-0 poke-world-pattern opacity-[0.07]" aria-hidden />
      <div className="pointer-events-none fixed -left-16 top-16 h-40 w-40 rounded-full bg-[hsl(var(--poke-yellow)/0.35)] blur-3xl animate-float" aria-hidden />
      <div className="pointer-events-none fixed -right-10 bottom-24 h-48 w-48 rounded-full bg-[hsl(var(--poke-sky)/0.45)] blur-3xl animate-float-delayed" aria-hidden />
      <div className="pointer-events-none fixed bottom-0 left-0 right-0 h-40 poke-meadow" aria-hidden />

      <div
        className={cn(
          "poke-panel relative z-10 w-full max-w-4xl overflow-hidden",
          panelClassName
        )}
      >
        <div className="poke-panel-stripe" aria-hidden />
        <div className="relative p-5 sm:p-8">{children}</div>
      </div>

      {footer ? (
        <footer className="relative z-10 mt-6 w-full px-4 text-center text-sm font-medium text-[hsl(var(--poke-ink)/0.7)]">
          {footer}
        </footer>
      ) : null}
    </div>
  );
}
