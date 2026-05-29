import { Monitor, Moon, Sun } from "lucide-react"
import { ThemePref } from "../types"

interface ThemeToggleProps {
  theme: ThemePref
  onChange: (theme: ThemePref) => void
}

const OPTIONS: { value: ThemePref; label: string; Icon: typeof Sun }[] = [
  { value: "system", label: "Tema do sistema", Icon: Monitor },
  { value: "light", label: "Tema claro", Icon: Sun },
  { value: "dark", label: "Tema escuro", Icon: Moon },
]

export function ThemeToggle({ theme, onChange }: ThemeToggleProps) {
  return (
    <div className="flex items-center gap-1 rounded-md bg-slate-200 p-1 dark:bg-slate-800">
      {OPTIONS.map(({ value, label, Icon }) => {
        const active = theme === value

        return (
          <button
            key={value}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={active}
            onClick={() => onChange(value)}
            className={`rounded p-1.5 transition-colors ${
              active
                ? "bg-white text-lime-600 shadow-sm dark:bg-slate-600 dark:text-lime-400"
                : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            }`}
          >
            <Icon className="size-4" />
          </button>
        )
      })}
    </div>
  )
}
