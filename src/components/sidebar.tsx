import { Check, Folder as FolderIcon, FolderPlus, Pencil, Star, StickyNote, Trash2, X } from "lucide-react"
import { FormEvent, useState } from "react"
import { useLanguage } from "../i18n/language-context"
import { ActiveFilter, Folder, Note } from "../types"

interface SidebarProps {
  folders: Folder[]
  notes: Note[]
  activeFilter: ActiveFilter
  onSelectFilter: (filter: ActiveFilter) => void
  onCreateFolder: (name: string) => void
  onRenameFolder: (id: string, name: string) => void
  onDeleteFolder: (id: string) => void
  open: boolean
  onClose: () => void
}

export function Sidebar({
  folders,
  notes,
  activeFilter,
  onSelectFilter,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  open,
  onClose,
}: SidebarProps) {
  const { t } = useLanguage()
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState("")

  const favoritesCount = notes.filter((note) => note.favorite).length

  function countOf(folderId: string) {
    return notes.filter((note) => note.folderId === folderId).length
  }

  function handleCreate(event: FormEvent) {
    event.preventDefault()
    const name = newName.trim()
    if (name !== "") {
      onCreateFolder(name)
    }
    setNewName("")
    setCreating(false)
  }

  function startEditing(id: string, name: string) {
    setEditingId(id)
    setEditingName(name)
  }

  function handleRename(event: FormEvent) {
    event.preventDefault()
    const name = editingName.trim()
    if (editingId && name !== "") {
      onRenameFolder(editingId, name)
    }
    setEditingId(null)
  }

  function isActive(filter: ActiveFilter) {
    if (filter.type === "folder" && activeFilter.type === "folder") {
      return filter.folderId === activeFilter.folderId
    }
    return filter.type === activeFilter.type
  }

  const itemBase =
    "flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors"
  const activeCls = "bg-lime-400/20 text-lime-700 dark:text-lime-300"
  const idleCls =
    "text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-700/60"

  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          aria-hidden
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[80vw] transform flex-col gap-4 overflow-y-auto border-r border-slate-200 bg-white p-4 transition-transform duration-200 dark:border-slate-700 dark:bg-slate-800 md:static md:z-auto md:w-64 md:max-w-none md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between md:hidden">
          <span className="text-sm font-semibold">{t("sidebar.notes")}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("sidebar.closeMenu")}
            className="rounded p-1 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => onSelectFilter({ type: "all" })}
            className={`${itemBase} ${isActive({ type: "all" }) ? activeCls : idleCls}`}
          >
            <StickyNote className="size-4 shrink-0" />
            <span className="flex-1">{t("sidebar.allNotes")}</span>
            <span className="text-xs text-slate-400">{notes.length}</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectFilter({ type: "favorites" })}
            className={`${itemBase} ${isActive({ type: "favorites" }) ? activeCls : idleCls}`}
          >
            <Star className="size-4 shrink-0" />
            <span className="flex-1">{t("sidebar.favorites")}</span>
            <span className="text-xs text-slate-400">{favoritesCount}</span>
          </button>
        </nav>

        <div className="h-px bg-slate-200 dark:bg-slate-700" />

        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            {t("sidebar.folders")}
          </span>
          <button
            type="button"
            onClick={() => setCreating(true)}
            aria-label={t("sidebar.newFolder")}
            title={t("sidebar.newFolder")}
            className="rounded p-1 text-slate-500 hover:text-lime-600 dark:hover:text-lime-400"
          >
            <FolderPlus className="size-4" />
          </button>
        </div>

        <nav className="flex flex-col gap-1">
          {creating && (
            <form onSubmit={handleCreate} className="px-1">
              <input
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onBlur={handleCreate}
                placeholder={t("sidebar.folderName")}
                className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-lime-500 dark:border-slate-600 dark:bg-slate-700"
              />
            </form>
          )}

          {folders.map((folder) => {
            if (editingId === folder.id) {
              return (
                <form key={folder.id} onSubmit={handleRename} className="flex items-center gap-1 px-1">
                  <input
                    autoFocus
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    onBlur={handleRename}
                    className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-lime-500 dark:border-slate-600 dark:bg-slate-700"
                  />
                  <button type="submit" aria-label={t("sidebar.save")} className="rounded p-1 text-lime-600 dark:text-lime-400">
                    <Check className="size-4" />
                  </button>
                </form>
              )
            }

            return (
              <div key={folder.id} className="group flex items-center">
                <button
                  type="button"
                  onClick={() => onSelectFilter({ type: "folder", folderId: folder.id })}
                  className={`${itemBase} ${
                    isActive({ type: "folder", folderId: folder.id }) ? activeCls : idleCls
                  }`}
                >
                  <FolderIcon className="size-4 shrink-0" />
                  <span className="flex-1 truncate">{folder.name}</span>
                  <span className="text-xs text-slate-400">{countOf(folder.id)}</span>
                </button>
                <div className="flex opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    type="button"
                    onClick={() => startEditing(folder.id, folder.name)}
                    aria-label={`${t("sidebar.rename")} ${folder.name}`}
                    className="rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    <Pencil className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteFolder(folder.id)}
                    aria-label={`${t("sidebar.delete")} ${folder.name}`}
                    className="rounded p-1 text-slate-400 hover:text-red-500"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            )
          })}

          {folders.length === 0 && !creating && (
            <p className="px-3 py-1 text-xs text-slate-400">{t("sidebar.noFolders")}</p>
          )}
        </nav>
      </aside>
    </>
  )
}
