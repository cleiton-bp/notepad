import { useCallback, useEffect, useRef, useState } from "react"

const isSupported =
  typeof window !== "undefined" && "speechSynthesis" in window

/**
 * Leitura de texto em voz alta (text-to-speech) via Web Speech API.
 * Mantém o controle de qual "item" (ex.: id da nota) está tocando.
 */
export function useSpeechSynthesis() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [speakingId, setSpeakingId] = useState<string | null>(null)
  const [paused, setPaused] = useState(false)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  // Carrega as vozes disponíveis (chegam de forma assíncrona em alguns navegadores).
  useEffect(() => {
    if (!isSupported) {
      return
    }

    const load = () => setVoices(window.speechSynthesis.getVoices())

    load()
    window.speechSynthesis.addEventListener("voiceschanged", load)
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load)
      window.speechSynthesis.cancel()
    }
  }, [])

  const stop = useCallback(() => {
    if (!isSupported) {
      return
    }

    window.speechSynthesis.cancel()
    setSpeakingId(null)
    setPaused(false)
  }, [])

  const speak = useCallback(
    (id: string, text: string, voiceURI?: string) => {
      if (!isSupported || text.trim() === "") {
        return
      }

      window.speechSynthesis.cancel()

      const utterance = new SpeechSynthesisUtterance(text)
      const voice = voiceURI
        ? window.speechSynthesis
            .getVoices()
            .find((v) => v.voiceURI === voiceURI)
        : undefined

      if (voice) {
        utterance.voice = voice
        utterance.lang = voice.lang
      } else {
        utterance.lang = "pt-BR"
      }

      utterance.onend = () => {
        setSpeakingId(null)
        setPaused(false)
      }
      utterance.onerror = () => {
        setSpeakingId(null)
        setPaused(false)
      }

      utteranceRef.current = utterance
      setSpeakingId(id)
      setPaused(false)
      window.speechSynthesis.speak(utterance)
    },
    [],
  )

  const pause = useCallback(() => {
    if (!isSupported) {
      return
    }
    window.speechSynthesis.pause()
    setPaused(true)
  }, [])

  const resume = useCallback(() => {
    if (!isSupported) {
      return
    }
    window.speechSynthesis.resume()
    setPaused(false)
  }, [])

  return {
    isSupported,
    voices,
    speakingId,
    paused,
    speak,
    pause,
    resume,
    stop,
  }
}
