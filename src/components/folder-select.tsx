import { Check, ChevronDown, Folder as FolderIcon, Plus } from "lucide-react"
import { FormEvent, useEffect, useRef, useState } from "react"
import { useLanguage } from "../i18n/language-context"
import { Folder } from "../types"

interface FolderSelectProps {
  value: string | null
  folders: Folder[]
  onChange: (folderId: string | null) => void
  onCreateFolder: (name: string) => string
}

export function FolderSelect({
  value,
  folders,
  onChange,
  onCreateFolder,
}: FolderSelectProps) {
  const { t } = useLanguage()
  const [open, setOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState("")
  const containerRef = useRef<HTMLDivElement>(null)

  const current = folders.find((folder) => folder.id === value)
  const label = current?.name ?? t("folder.noFolder")

  // Fecha ao clicar fora ou pressionar Esc.
  useEffect(() => {
    if (!open) {
      return
    }

    function handlePointer(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        close()
      }
    }

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close()
      }
    }

    document.addEventListener("mousedown", handlePointer)
    document.addEventListener("keydown", handleKey)
    return () => {
      document.removeEventListener("mousedown", handlePointer)
      document.removeEventListener("keydown", handleKey)
    }
  }, [open])

  function close() {
    setOpen(false)
    setCreating(false)
    setNewName("")
  }

  function selectFolder(folderId: string | null) {
    onChange(folderId)
    close()
  }

  function handleCreate(event: FormEvent) {
    event.preventDefault()
    const name = newName.trim()
    if (name === "") {
      return
    }
    const id = onCreateFolder(name)
    onChange(id)
    close()
  }

  const itemBase =
    "flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-xs transition-colors"
  const idleCls =
    "text-slate-600 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-600"

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title={t("folder.ofNote")}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-transparent px-2 py-1 text-xs text-slate-600 outline-none transition-colors hover:border-slate-400 dark:border-slate-600 dark:text-slate-200 dark:hover:border-slate-500"
      >
        <FolderIcon className="size-3.5 shrink-0 text-slate-400" />
        <span className="max-w-[8rem] truncate">{label}</span>
        <ChevronDown
          className={`size-3.5 shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-20 mt-1 w-48 origin-top-right animate-popIn overflow-hidden rounded-md border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-600 dark:bg-slate-700">
          <div className="max-h-52 overflow-y-auto">
            <button
              type="button"
              onClick={() => selectFolder(null)}
              className={`${itemBase} ${idleCls}`}
            >
              <span className="flex-1 truncate">{t("folder.noFolder")}</span>
              {value === null && (
                <Check className="size-3.5 shrink-0 text-lime-500" />
              )}
            </button>

            {folders.map((folder) => (
              <button
                key={folder.id}
                type="button"
                onClick={() => selectFolder(folder.id)}
                className={`${itemBase} ${idleCls}`}
              >
                <FolderIcon className="size-3.5 shrink-0 text-slate-400" />
                <span className="flex-1 truncate">{folder.name}</span>
                {value === folder.id && (
                  <Check className="size-3.5 shrink-0 text-lime-500" />
                )}
              </button>
            ))}
          </div>

          <div className="my-1 h-px bg-slate-200 dark:bg-slate-600" />

          {creating ? (
            <form onSubmit={handleCreate} className="px-1 py-0.5">
              <input
                autoFocus
                value={newName}
                onChange={(event) => setNewName(event.target.value)}
                onBlur={handleCreate}
                placeholder={t("folder.name")}
                className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs outline-none focus:border-lime-500 dark:border-slate-500 dark:bg-slate-600 dark:text-slate-100"
              />
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setCreating(true)}
              className={`${itemBase} font-medium text-lime-600 hover:bg-lime-50 dark:text-lime-400 dark:hover:bg-slate-600`}
            >
              <Plus className="size-3.5 shrink-0" />
              <span className="flex-1">{t("folder.new")}</span>
            </button>
          )}
        </div>
      )}
    </div>
  )
}
