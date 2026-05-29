export interface Note {
  id: string
  date: Date
  content: string
  folderId: string | null
  favorite: boolean
}

export interface Folder {
  id: string
  name: string
}

export type ThemePref = 'system' | 'light' | 'dark'

export type ActiveFilter =
  | { type: 'all' }
  | { type: 'favorites' }
  | { type: 'folder'; folderId: string }
