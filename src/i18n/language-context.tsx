import { Locale } from "date-fns"
import {
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useMemo,
} from "react"
import { useLocalStorage } from "../hooks/use-local-storage"
import {
  dateLocales,
  defaultLanguage,
  languages,
  translations,
} from "./translations"

type TranslateParams = Record<string, string>

interface LanguageContextValue {
  lang: string
  setLang: (lang: string) => void
  t: (key: string, params?: TranslateParams) => string
  dateLocale: Locale
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: defaultLanguage,
  setLang: () => {},
  t: (key) => key,
  dateLocale: dateLocales[defaultLanguage],
})

const supported = languages.map((l) => l.code)

function detectInitialLanguage(): string {
  const browser = (navigator.language || "").slice(0, 2).toLowerCase()
  return supported.includes(browser) ? browser : defaultLanguage
}

// Substitui {placeholders} pelos valores informados.
function interpolate(template: string, params?: TranslateParams) {
  if (!params) {
    return template
  }
  return template.replace(/\{(\w+)\}/g, (match, key) =>
    key in params ? params[key] : match,
  )
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useLocalStorage<string>("lang", detectInitialLanguage())

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const value = useMemo<LanguageContextValue>(() => {
    const dict = translations[lang] ?? translations[defaultLanguage]
    const fallback = translations[defaultLanguage]

    const t = (key: string, params?: TranslateParams) => {
      const raw = dict[key] ?? fallback[key] ?? key
      return interpolate(raw, params)
    }

    return {
      lang,
      setLang,
      t,
      dateLocale: dateLocales[lang] ?? dateLocales[defaultLanguage],
    }
  }, [lang, setLang])

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
