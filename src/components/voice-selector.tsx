import { Volume2 } from "lucide-react"

interface VoiceSelectorProps {
  voices: SpeechSynthesisVoice[]
  value: string
  onChange: (voiceURI: string) => void
}

export function VoiceSelector({ voices, value, onChange }: VoiceSelectorProps) {
  if (voices.length === 0) {
    return null
  }

  // Vozes pt-BR primeiro, depois as demais.
  const sorted = [...voices].sort((a, b) => {
    const aPt = a.lang.toLowerCase().startsWith("pt") ? 0 : 1
    const bPt = b.lang.toLowerCase().startsWith("pt") ? 0 : 1
    return aPt - bPt
  })

  return (
    <label className="flex items-center gap-2 rounded-md bg-slate-200 px-2 py-1.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
      <Volume2 className="size-4 shrink-0" />
      <span className="sr-only">Voz da leitura</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        title="Voz usada para ouvir as notas"
        className="max-w-[10rem] bg-transparent text-sm outline-none"
      >
        {sorted.map((voice) => (
          <option key={voice.voiceURI} value={voice.voiceURI}>
            {voice.name} ({voice.lang})
          </option>
        ))}
      </select>
    </label>
  )
}
