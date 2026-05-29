import { useEffect } from "react"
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

  // Aplica o tema sempre que a preferência muda.
  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  // Quando em "system", reage a mudanças do tema do SO em tempo real.
  useEffect(() => {
    if (theme !== "system") {
      return
    }

    const media = window.matchMedia(MEDIA_QUERY)
    const onChange = () => applyTheme("system")

    media.addEventListener("change", onChange)
    return () => media.removeEventListener("change", onChange)
  }, [theme])

  return { theme, setTheme }
}
