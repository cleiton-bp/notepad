import { Menu } from "lucide-react"
import { ChangeEvent, useEffect, useState } from "react"
import { LanguageSwitcher } from "./components/language-switcher"
import { NewNoteCard } from "./components/new-note-card"
import { NoteCard } from "./components/note-card"
import { Sidebar } from "./components/sidebar"
import { SupportModal } from "./components/support-modal"
import { ThemeToggle } from "./components/theme-toggle"
import { useLocalStorage } from "./hooks/use-local-storage"
import { useSpeechSynthesis } from "./hooks/use-speech-synthesis"
import { useTheme } from "./hooks/use-theme"
import { useLanguage } from "./i18n/language-context"
import { curateVoices } from "./lib/voices"
import { ActiveFilter, Folder, Note } from "./types"

export function App() {
  const { resolved, toggleTheme } = useTheme()
  const { lang, t } = useLanguage()
  const speech = useSpeechSynthesis()

  const [search, setSearch] = useState("")
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>({ type: "all" })
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [voiceURI, setVoiceURI] = useLocalStorage<string>("voiceURI", "")

  const [notes, setNotes] = useLocalStorage<Note[]>("notes", [], (raw) =>
    (raw as any[]).map(
      (note): Note => ({
        id: note.id,
        content: note.content,
        date: new Date(note.date),
        folderId: note.folderId ?? null,
        favorite: note.favorite ?? false,
      }),
    ),
  )

  const [folders, setFolders] = useLocalStorage<Folder[]>("folders", [])

  // Mantém selecionada a melhor voz disponível para o idioma atual.
  useEffect(() => {
    const curated = curateVoices(speech.voices, lang)
    if (curated.length === 0) {
      return
    }
    if (!curated.some((voice) => voice.voiceURI === voiceURI)) {
      setVoiceURI(curated[0].voiceURI)
    }
  }, [lang, voiceURI, speech.voices, setVoiceURI])

  function onNoteCreated(content: string) {
    const folderId =
      activeFilter.type === "folder" ? activeFilter.folderId : null

    const newNote: Note = {
      id: crypto.randomUUID(),
      date: new Date(),
      content,
      folderId,
      favorite: false,
    }

    setNotes([newNote, ...notes])
  }

  function onNoteDeleted(id: string) {
    setNotes(notes.filter((note) => note.id !== id))
  }

  function onToggleFavorite(id: string) {
    setNotes(
      notes.map((note) =>
        note.id === id ? { ...note, favorite: !note.favorite } : note,
      ),
    )
  }

  function onMoveNote(id: string, folderId: string | null) {
    setNotes(
      notes.map((note) => (note.id === id ? { ...note, folderId } : note)),
    )
  }

  function createFolder(name: string) {
    const folder: Folder = { id: crypto.randomUUID(), name }
    setFolders([...folders, folder])
    return folder.id
  }

  function renameFolder(id: string, name: string) {
    setFolders(folders.map((f) => (f.id === id ? { ...f, name } : f)))
  }

  function deleteFolder(id: string) {
    setFolders(folders.filter((f) => f.id !== id))
    // Notas da pasta excluída voltam para "Todas".
    setNotes(
      notes.map((note) =>
        note.folderId === id ? { ...note, folderId: null } : note,
      ),
    )
    if (activeFilter.type === "folder" && activeFilter.folderId === id) {
      setActiveFilter({ type: "all" })
    }
  }

  function handleSearch(event: ChangeEvent<HTMLInputElement>) {
    setSearch(event.target.value)
  }

  function handleSelectFilter(filter: ActiveFilter) {
    setActiveFilter(filter)
    setSidebarOpen(false)
  }

  const byFilter = notes.filter((note) => {
    if (activeFilter.type === "favorites") {
      return note.favorite
    }
    if (activeFilter.type === "folder") {
      return note.folderId === activeFilter.folderId
    }
    return true
  })

  const filteredNotes =
    search !== ""
      ? byFilter.filter((note) =>
          note.content.toLocaleLowerCase().includes(search.toLocaleLowerCase()),
        )
      : byFilter

  const headingByFilter =
    activeFilter.type === "favorites"
      ? t("heading.favorites")
      : activeFilter.type === "folder"
        ? folders.find((f) => f.id === activeFilter.folderId)?.name ??
          t("heading.notesFallback")
        : t("heading.all")

  return (
    <div className="flex min-h-screen">
      <Sidebar
        folders={folders}
        notes={notes}
        activeFilter={activeFilter}
        onSelectFilter={handleSelectFilter}
        onCreateFolder={createFolder}
        onRenameFolder={renameFolder}
        onDeleteFolder={deleteFolder}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="flex-1 overflow-x-hidden">
        <div className="mx-auto max-w-6xl space-y-6 px-5 py-8">
          <header className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label={t("app.openMenu")}
              className="rounded-md p-2 text-slate-500 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800 md:hidden"
            >
              <Menu className="size-5" />
            </button>
            <h1 className="flex-1 text-xl font-bold tracking-tight">
              {headingByFilter}
            </h1>
            <LanguageSwitcher />
            <SupportModal />
            <ThemeToggle resolved={resolved} onToggle={toggleTheme} />
          </header>

          <form className="w-full">
            <input
              type="text"
              placeholder={t("app.search")}
              value={search}
              onChange={handleSearch}
              className="w-full bg-transparent text-3xl font-semibold tracking-tight outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
          </form>

          <div className="h-px bg-slate-200 dark:bg-slate-700" />

          <div className="grid auto-rows-[250px] grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <NewNoteCard onNoteCreated={onNoteCreated} />
            {filteredNotes.map((note, index) => (
              <NoteCard
                key={note.id}
                index={index}
                note={note}
                folders={folders}
                onNoteDeleted={onNoteDeleted}
                onToggleFavorite={onToggleFavorite}
                onMoveNote={onMoveNote}
                onCreateFolder={createFolder}
                speech={speech}
                voiceURI={voiceURI}
                onVoiceChange={setVoiceURI}
              />
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
