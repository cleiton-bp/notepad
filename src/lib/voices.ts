// Seleciona "as melhores" vozes para o idioma atual: filtra pelo idioma,
// remove duplicadas e ordena dando prioridade às vozes de maior qualidade.

const QUALITY_MARKERS = [
  "natural",
  "neural",
  "enhanced",
  "premium",
  "google",
  "siri",
]

function qualityScore(voice: SpeechSynthesisVoice) {
  const name = voice.name.toLowerCase()
  let score = 0
  if (QUALITY_MARKERS.some((marker) => name.includes(marker))) {
    score += 2
  }
  if (voice.localService) {
    score += 1
  }
  return score
}

export function curateVoices(
  voices: SpeechSynthesisVoice[],
  lang: string,
): SpeechSynthesisVoice[] {
  const code = lang.toLowerCase()
  const matching = voices.filter((voice) =>
    voice.lang.toLowerCase().startsWith(code),
  )

  // Se não houver voz para o idioma atual, mostra todas (melhor que vazio).
  const pool = matching.length > 0 ? matching : voices

  // Remove duplicadas pelo nome.
  const seen = new Set<string>()
  const unique = pool.filter((voice) => {
    if (seen.has(voice.name)) {
      return false
    }
    seen.add(voice.name)
    return true
  })

  return unique.sort((a, b) => {
    const diff = qualityScore(b) - qualityScore(a)
    return diff !== 0 ? diff : a.name.localeCompare(b.name)
  })
}
