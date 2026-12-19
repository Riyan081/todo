import { Moon, Sun } from "lucide-react";
import type { ThemeMode } from "../types/todo";

interface ThemeToggleProps {
  theme: ThemeMode;
  onToggle: () => void;
}

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`Switch to ${theme === "light" ? "night" : "day"} mode`}
      className="inline-flex items-center justify-center w-10 h-10 rounded-[6px] border border-outline bg-surface-panel text-ink hover:border-ink-subtle cursor-pointer surface-transition"
    >
      {theme === "light" ? (
        <Moon className="w-4 h-4 text-ink-muted" />
      ) : (
        <Sun className="w-4 h-4 text-accent-tangerine" />
      )}
    </button>
  );
}
