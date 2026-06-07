import * as Dialog from "@radix-ui/react-dialog"
import { formatDistanceToNow } from "date-fns"
import { Pause, Play, Square, Star, X } from "lucide-react"
import { useState } from "react"
import { useSpeechSynthesis } from "../hooks/use-speech-synthesis"
import { useLanguage } from "../i18n/language-context"
import { Folder, Note } from "../types"
import { FolderSelect } from "./folder-select"
import { VoiceSelector } from "./voice-selector"

interface NoteCardProps {
  note: Note
  index: number
  folders: Folder[]
  onNoteDeleted: (id: string) => void
  onToggleFavorite: (id: string) => void
  onMoveNote: (id: string, folderId: string | null) => void
  onCreateFolder: (name: string) => string
  speech: ReturnType<typeof useSpeechSynthesis>
  voiceURI: string
  onVoiceChange: (voiceURI: string) => void
}

export function NoteCard({
  note,
  index,
  folders,
  onNoteDeleted,
  onToggleFavorite,
  onMoveNote,
  onCreateFolder,
  speech,
  voiceURI,
  onVoiceChange,
}: NoteCardProps) {
  const { t, dateLocale } = useLanguage()
  const [open, setOpen] = useState(false)

  const isThisSpeaking = speech.speakingId === note.id
  const isPlaying = isThisSpeaking && !speech.paused

  function handlePlayPause() {
    if (!isThisSpeaking) {
      speech.speak(note.id, note.content, voiceURI)
    } else if (speech.paused) {
      speech.resume()
    } else {
      speech.pause()
    }
  }

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (!next && isThisSpeaking) {
      speech.stop()
    }
  }

  const dateLabel = formatDistanceToNow(note.date, {
    locale: dateLocale,
    addSuffix: true,
  })

  return (
    <div
      className="relative animate-fadeIn"
      style={{ animationDelay: `${Math.min(index, 10) * 45}ms` }}
    >
      <button
        type="button"
        onClick={() => onToggleFavorite(note.id)}
        aria-label={note.favorite ? t("note.unfavorite") : t("note.favorite")}
        aria-pressed={note.favorite}
        className="absolute right-2 top-2 z-10 rounded-full p-1.5 text-slate-400 transition-transform duration-150 hover:scale-110 hover:text-yellow-400 active:scale-90"
      >
        <Star
          className={`size-4 transition-colors ${note.favorite ? "animate-starPop fill-yellow-400 text-yellow-400" : ""}`}
        />
      </button>

      <Dialog.Root open={open} onOpenChange={handleOpenChange}>
        <Dialog.Trigger className="flex h-[250px] w-full flex-col gap-3 overflow-hidden rounded-md border border-slate-200 bg-white p-5 text-left shadow-sm outline-none ring-slate-300 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:ring-2 focus-visible:ring-2 focus-visible:ring-lime-400 dark:border-transparent dark:bg-slate-700 dark:shadow-none dark:ring-slate-500 dark:hover:bg-slate-600 dark:hover:shadow-lg dark:hover:shadow-black/30">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-300">
            {dateLabel}
          </span>
          <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-600 dark:text-slate-400">
            {note.content}
          </p>
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-white to-white/0 dark:from-slate-700 dark:to-slate-700/0" />
        </Dialog.Trigger>

        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=closed]:animate-overlayHide data-[state=open]:animate-overlayShow" />
          <Dialog.Content className="fixed inset-0 z-50 flex w-full flex-col overflow-hidden bg-white outline-none data-[state=closed]:animate-dialogHide data-[state=open]:animate-dialogShow dark:bg-slate-700 md:inset-auto md:left-1/2 md:top-1/2 md:h-[60vh] md:max-w-[640px] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-md">
            <Dialog.Title className="sr-only">{t("note.title")}</Dialog.Title>
            <Dialog.Description className="sr-only">
              {t("note.content")}
            </Dialog.Description>
            <Dialog.Close className="absolute right-3 top-3 z-10 rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-600 dark:hover:text-slate-100">
              <X className="size-5" />
            </Dialog.Close>

            <div className="flex flex-wrap items-center gap-3 px-5 pb-1 pr-12 pt-5">
                <span className="text-sm font-medium text-slate-500 dark:text-slate-300">
                  {dateLabel}
                </span>

                <div className="flex items-center gap-1">
                  {speech.isSupported && (
                    <>
                      <button
                        type="button"
                        onClick={handlePlayPause}
                        className="flex items-center gap-1.5 rounded-full bg-lime-400 px-3 py-1 text-xs font-medium text-lime-950 transition-all hover:bg-lime-500 active:scale-95"
                      >
                        {isPlaying ? (
                          <>
                            <Pause className="size-3.5" /> {t("note.pause")}
                          </>
                        ) : (
                          <>
                            <Play className="size-3.5" />
                            {isThisSpeaking ? t("note.resume") : t("note.listen")}
                          </>
                        )}
                      </button>
                      {isThisSpeaking && (
                        <button
                          type="button"
                          onClick={() => speech.stop()}
                          aria-label={t("note.stop")}
                          className="animate-popIn rounded-full bg-slate-200 p-1.5 text-slate-600 transition-colors hover:text-slate-900 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-slate-100"
                        >
                          <Square className="size-3.5" />
                        </button>
                      )}
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(note.id)}
                    aria-label={note.favorite ? t("note.unfavorite") : t("note.favorite")}
                    aria-pressed={note.favorite}
                    className="rounded-full p-1.5 text-slate-400 transition-transform duration-150 hover:scale-110 hover:text-yellow-400 active:scale-90"
                  >
                    <Star
                      className={`size-5 transition-colors ${note.favorite ? "fill-yellow-400 text-yellow-400" : ""}`}
                    />
                  </button>
                </div>

                {speech.isSupported && (
                  <VoiceSelector
                    voices={speech.voices}
                    value={voiceURI}
                    onChange={onVoiceChange}
                  />
                )}

                <FolderSelect
                  value={note.folderId}
                  folders={folders}
                  onChange={(folderId) => onMoveNote(note.id, folderId)}
                  onCreateFolder={onCreateFolder}
                />
            </div>

            <div className="flex-1 overflow-y-auto px-5 pb-5">
              <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-600 dark:text-slate-400">
                {note.content}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNoteDeleted(note.id)}
              className="group w-full bg-slate-200 py-4 text-center text-sm font-medium text-slate-600 outline-none transition-colors hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
            >
              {t("note.deleteQuestion")
                .split("{action}")
                .flatMap((part, index) =>
                  index === 0
                    ? [part]
                    : [
                        <span
                          key="action"
                          className="text-red-500 group-hover:underline"
                        >
                          {t("note.deleteAction")}
                        </span>,
                        part,
                      ],
                )}
            </button>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}
