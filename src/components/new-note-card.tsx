import * as Dialog from "@radix-ui/react-dialog"
import { X } from "lucide-react"
import { ChangeEvent, FormEvent, useState } from "react"
import { toast } from "sonner"

interface NewNoteCardProps {
  onNoteCreated: (content: string) => void
}

let speechRecognition: SpeechRecognition | null = null

export function NewNoteCard({ onNoteCreated }: NewNoteCardProps) {
  const [shouldShowOnboarding, setShouldShowOnboarding] = useState(true)
  const [isRecording, setIsRecording] = useState(false)
  const [content, setContent] = useState('')

  function handleStartEditor() {
    setShouldShowOnboarding(false)
  }

  function handleContentChanged(event: ChangeEvent<HTMLTextAreaElement>) {
    setContent(event.target.value)

    if (event.target.value === "") {
      setShouldShowOnboarding(true)
    }
  }

  function handleSaveNote(event: FormEvent) {
    event.preventDefault()

    if (content === '') {
      return
    }

    onNoteCreated(content)

    setContent('')
    setShouldShowOnboarding(true)

    toast.success("Nota Criada Com Sucesso!")
  }

  function handleStartRecordig() {
    const isSpeechRecognitionAPIAvailable = 'SpeechRecognition' in window
      || 'webkitSpeechRecognition' in window

    if (!isSpeechRecognitionAPIAvailable) {
      alert('Infelizmente seu navegador não suporta a API de gravação!')
      return
    }

    setIsRecording(true)
    setShouldShowOnboarding(false)

    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition

    speechRecognition = new SpeechRecognitionAPI()

    speechRecognition.lang = 'pt-BR'
    speechRecognition.continuous = true
    speechRecognition.maxAlternatives = 1
    speechRecognition.interimResults = true

    speechRecognition.onresult = (event) => {
      const transcription = Array.from(event.results).reduce((text, result) => {
        return text.concat(result[0].transcript)
      }, '')

      setContent(transcription)
    }

    speechRecognition.onerror = (event) => {
      console.log(event);

    }

    speechRecognition.start()
  }

  function handleStopRecording() {
    setIsRecording(false)

    if (speechRecognition !== null) {
      speechRecognition.stop()
    }
  }

  return (
    <Dialog.Root>
      <Dialog.Trigger className="flex h-[250px] flex-col gap-3 rounded-md bg-slate-200 p-5 text-left outline-none hover:ring-2 focus-visible:ring-2 focus-visible:ring-lime-400 dark:bg-slate-700 dark:hover:bg-slate-600">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
          Adicionar nota
        </span>
        <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
          Grave uma nota em áudio que será convertida para texto automaticamente.
        </p>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="inset-0 fixed z-50 bg-black/50 data-[state=closed]:animate-overlayHide data-[state=open]:animate-overlayShow" />
        <Dialog.Content className="fixed z-50 overflow-hidden inset-0 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:max-w-[640px] w-full md:h-[60vh] bg-white dark:bg-slate-700 md:rounded-md flex flex-col outline-none data-[state=closed]:animate-dialogHide data-[state=open]:animate-dialogShow">
          <Dialog.Title className="sr-only">Adicionar nota</Dialog.Title>
          <Dialog.Description className="sr-only">Crie uma nota em áudio ou texto</Dialog.Description>
          <Dialog.Close className="absolute right-3 top-3 z-10 rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-600 dark:hover:text-slate-100">
            <X className="size-5" />
          </Dialog.Close>

          <form className="flex-1 flex flex-col">
            <div className="flex flex-1 flex-col gap-3 p-5 overflow-y-auto">
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                Adicionar Nota
              </span>

              {shouldShowOnboarding ? (
                <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Comece <button type="button" onClick={handleStartRecordig} className="font-medium text-lime-600 hover:underline dark:text-lime-400">gravando uma nota</button> em áudio ou se preferir <button type="button" onClick={handleStartEditor} className="font-medium text-lime-600 hover:underline dark:text-lime-400">utilize apenas texto</button>.
                </p>
              ) : (
                <textarea
                  autoFocus
                  className="text-sm leading-6 text-slate-600 dark:text-slate-400 bg-transparent resize-none flex-1 outline-none"
                  onChange={handleContentChanged}
                  value={content}
                />
              )}
            </div>

            {isRecording ? (
              <button
                type="button"
                onClick={handleStopRecording}
                className="w-full flex items-center justify-center gap-2 bg-slate-300 dark:bg-slate-800 py-4 text-center text-sm text-slate-700 dark:text-slate-100 outline-none font-medium hover:opacity-90"
              >
                <div className="size-3 rounded-full bg-red-500 animate-pulse" />
                Gravando (Click p/ Interromper)
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSaveNote}
                className="w-full bg-lime-400 py-4 text-center text-sm text-lime-950 outline-none font-medium hover:bg-lime-500"
              >
                Salvar Nota
              </button>
            )}


          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
