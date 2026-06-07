import { useLanguage } from "../i18n/language-context"
import { MoonIcon, SunIcon } from "./theme-icons"

interface ThemeToggleProps {
  resolved: "light" | "dark"
  onToggle: () => void
}

export function ThemeToggle({ resolved, onToggle }: ThemeToggleProps) {
  const { t } = useLanguage()
  const isDark = resolved === "dark"

  return (
    <button
      type="button"
      onClick={onToggle}
      title={isDark ? t("theme.light") : t("theme.dark")}
      aria-label={isDark ? t("theme.activateLight") : t("theme.activateDark")}
      className={`flex size-9 items-center justify-center rounded-full p-1.5 transition-all hover:scale-105 active:scale-90 ${
        isDark ? "bg-slate-200 text-slate-900" : "bg-slate-900 text-slate-100"
      }`}
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
    </button>
  )
}
