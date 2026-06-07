import { useEffect, useState } from "react"
import { ThemePref } from "../types"
import { useLocalStorage } from "./use-local-storage"

const MEDIA_QUERY = "(prefers-color-scheme: dark)"

function resolveTheme(pref: ThemePref): "light" | "dark" {
  if (pref === "system") {
    return window.matchMedia(MEDIA_QUERY).matches ? "dark" : "light"
  }

  return pref
}

function applyTheme(pref: ThemePref) {
  const resolved = resolveTheme(pref)
  document.documentElement.classList.toggle("dark", resolved === "dark")
}

export function useTheme() {
  const [theme, setTheme] = useLocalStorage<ThemePref>("theme", "system")
  const [resolved, setResolved] = useState<"light" | "dark">(() =>
    resolveTheme(theme),
  )

  // Aplica o tema sempre que a preferência muda.
  useEffect(() => {
    applyTheme(theme)
    setResolved(resolveTheme(theme))
  }, [theme])

  // Quando em "system", reage a mudanças do tema do SO em tempo real.
  useEffect(() => {
    if (theme !== "system") {
      return
    }

    const media = window.matchMedia(MEDIA_QUERY)
    const onChange = () => {
      applyTheme("system")
      setResolved(resolveTheme("system"))
    }

    media.addEventListener("change", onChange)
    return () => media.removeEventListener("change", onChange)
  }, [theme])

  // Alterna entre claro/escuro explícitos, partindo do tema atualmente visível.
  const toggleTheme = () => setTheme(resolved === "dark" ? "light" : "dark")

  return { theme, setTheme, resolved, toggleTheme }
}
