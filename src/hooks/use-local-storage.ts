import { useEffect, useState } from "react"

/**
 * Estado persistido em localStorage.
 *
 * @param key chave no localStorage
 * @param initial valor inicial caso não haja nada salvo
 * @param reviver opcional: transforma o valor cru lido do JSON (ex.: reidratar datas)
 */
export function useLocalStorage<T>(
  key: string,
  initial: T,
  reviver?: (raw: any) => T,
) {
  const [value, setValue] = useState<T>(() => {
    const stored = localStorage.getItem(key)

    if (stored === null) {
      return initial
    }

    try {
      const parsed = JSON.parse(stored)
      return reviver ? reviver(parsed) : (parsed as T)
    } catch {
      return initial
    }
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue] as const
}
