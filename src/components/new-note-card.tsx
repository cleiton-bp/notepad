import * as Dialog from "@radix-ui/react-dialog"
import { ArrowLeft, X } from "lucide-react"
import { ChangeEvent, FormEvent, useState } from "react"
import { toast } from "sonner"
import { useLanguage } from "../i18n/language-context"

interface NewNoteCardProps {
  onNoteCreated: (content: string) => void
}

let speechRecognition: SpeechRecognition | null = null

export function NewNoteCard({ onNoteCreated }: NewNoteCardProps) {
  const { t } = useLanguage()
  const [open, setOpen] = useState(false)
  const [shouldShowOnboarding, setShouldShowOnboarding] = useState(true)
  const [isRecording, setIsRecording] = useState(false)
  const [content, setContent] = useState('')

  function stopRecognition() {
    if (speechRecognition !== null) {
      speechRecognition.stop()
      speechRecognition = null
    }
  }

  // Volta para a tela inicial, descartando o rascunho e parando a gravação.
  function resetEditor() {
    stopRecognition()
    setIsRecording(false)
    setContent('')
    setShouldShowOnboarding(true)
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)

    // Ao fechar o diálogo, limpa o estado para começar do zero na próxima vez.
    if (!nextOpen) {
      resetEditor()
    }
  }

  function handleStartEditor() {
    setShouldShowOnboarding(false)
  }

  function handleContentChanged(event: ChangeEvent<HTMLTextAreaElement>) {
    setContent(event.target.value)
  }

  function handleSaveNote(event: FormEvent) {
    event.preventDefault()

    if (content === '') {
      return
    }

    onNoteCreated(content)

    setOpen(false)
    resetEditor()

    toast.success(t("newNote.created"))
  }

  function handleStartRecordig() {
    const isSpeechRecognitionAPIAvailable = 'SpeechRecognition' in window
      || 'webkitSpeechRecognition' in window

    if (!isSpeechRecognitionAPIAvailable) {
      alert(t("newNote.noSpeech"))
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
    stopRecognition()
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Trigger className="flex h-[250px] flex-col gap-3 rounded-md border-2 border-dashed border-slate-300 bg-white p-5 text-left shadow-sm outline-none transition-all duration-200 hover:-translate-y-1 hover:border-lime-400 hover:bg-lime-50/40 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-lime-400 dark:border-transparent dark:bg-slate-700 dark:shadow-none dark:hover:border-transparent dark:hover:bg-slate-600 dark:hover:shadow-lg dark:hover:shadow-black/30 dark:hover:ring-2">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
          {t("newNote.add")}
        </span>
        <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
          {t("newNote.triggerDesc")}
        </p>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="inset-0 fixed z-50 bg-black/50 data-[state=closed]:animate-overlayHide data-[state=open]:animate-overlayShow" />
        <Dialog.Content className="fixed z-50 overflow-hidden inset-0 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:max-w-[640px] w-full md:h-[60vh] bg-white dark:bg-slate-700 md:rounded-md flex flex-col outline-none data-[state=closed]:animate-dialogHide data-[state=open]:animate-dialogShow">
          <Dialog.Title className="sr-only">{t("newNote.add")}</Dialog.Title>
          <Dialog.Description className="sr-only">{t("newNote.triggerDesc")}</Dialog.Description>
          {!shouldShowOnboarding && (
            <button
              type="button"
              onClick={resetEditor}
              className="absolute left-3 top-3 z-10 flex items-center gap-1 rounded-full py-1.5 pl-1.5 pr-3 text-sm font-medium text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-600 dark:hover:text-slate-100"
            >
              <ArrowLeft className="size-5" />
              {t("newNote.back")}
            </button>
          )}

          <Dialog.Close className="absolute right-3 top-3 z-10 rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-600 dark:hover:text-slate-100">
            <X className="size-5" />
          </Dialog.Close>

          <form className="flex-1 flex flex-col">
            <div
              className={`flex flex-1 flex-col gap-3 overflow-y-auto p-5 ${
                shouldShowOnboarding ? "" : "pt-14"
              }`}
            >
              {shouldShowOnboarding && (
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  {t("newNote.add")}
                </span>
              )}

              {shouldShowOnboarding ? (
                <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
                  {t("newNote.onboarding")
                    .split(/(\{record\}|\{text\})/)
                    .map((part, index) => {
                      if (part === "{record}") {
                        return (
                          <button
                            key="record"
                            type="button"
                            onClick={handleStartRecordig}
                            className="font-medium text-lime-600 hover:underline dark:text-lime-400"
                          >
                            {t("newNote.onbRecord")}
                          </button>
                        )
                      }
                      if (part === "{text}") {
                        return (
                          <button
                            key="text"
                            type="button"
                            onClick={handleStartEditor}
                            className="font-medium text-lime-600 hover:underline dark:text-lime-400"
                          >
                            {t("newNote.onbText")}
                          </button>
                        )
                      }
                      return <span key={index}>{part}</span>
                    })}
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
                {t("newNote.recording")}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSaveNote}
                className="w-full bg-lime-400 py-4 text-center text-sm font-medium text-lime-950 outline-none transition-colors hover:bg-lime-500"
              >
                {t("newNote.save")}
              </button>
            )}


          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
