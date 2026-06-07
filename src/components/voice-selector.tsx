import { Check, ChevronDown, Volume2 } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useLanguage } from "../i18n/language-context"
import { curateVoices } from "../lib/voices"

interface VoiceSelectorProps {
  voices: SpeechSynthesisVoice[]
  value: string
  onChange: (voiceURI: string) => void
}

// Mostra o nome da voz sem o sufixo de idioma redundante entre parênteses.
function prettyName(voice: SpeechSynthesisVoice) {
  return voice.name.replace(/\s*\([^)]*\)\s*$/, "").trim() || voice.name
}

export function VoiceSelector({ voices, value, onChange }: VoiceSelectorProps) {
  const { lang, t } = useLanguage()
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const curated = curateVoices(voices, lang)
  const current =
    voices.find((voice) => voice.voiceURI === value) ?? curated[0]

  useEffect(() => {
    if (!open) {
      return
    }

    function handlePointer(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false)
      }
    }

    document.addEventListener("mousedown", handlePointer)
    document.addEventListener("keydown", handleKey)
    return () => {
      document.removeEventListener("mousedown", handlePointer)
      document.removeEventListener("keydown", handleKey)
    }
  }, [open])

  if (voices.length === 0) {
    return null
  }

  function choose(voiceURI: string) {
    onChange(voiceURI)
    setOpen(false)
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title={t("voice.title")}
        aria-label={t("voice.label")}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-md bg-slate-200 px-2.5 py-2 text-sm text-slate-600 transition-all hover:bg-slate-300 active:scale-95 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
      >
        <Volume2 className="size-4 shrink-0" />
        <span className="max-w-[8rem] truncate font-medium">
          {current ? prettyName(current) : t("voice.empty")}
        </span>
        <ChevronDown
          className={`size-3.5 shrink-0 text-slate-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <ul className="absolute right-0 z-50 mt-2 max-h-72 w-56 origin-top-right animate-popIn overflow-auto rounded-md border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-600 dark:bg-slate-700">
          {curated.map((voice) => {
            const active = voice.voiceURI === value

            return (
              <li key={voice.voiceURI}>
                <button
                  type="button"
                  onClick={() => choose(voice.voiceURI)}
                  className={`flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm transition-colors ${
                    active
                      ? "font-semibold text-lime-600 dark:text-lime-400"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-600"
                  }`}
                >
                  <span className="flex-1 truncate">{prettyName(voice)}</span>
                  <span className="shrink-0 text-xs uppercase text-slate-400">
                    {voice.lang}
                  </span>
                  {active && (
                    <Check className="size-3.5 shrink-0 text-lime-500" />
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
