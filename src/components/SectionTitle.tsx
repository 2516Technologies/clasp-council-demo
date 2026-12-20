import { createContext, useCallback, useContext, useEffect, useState } from 'react'

type Ctx = { title: string; set: (t: string) => void }
const C = createContext<Ctx>({ title: '', set: () => {} })

export function SectionTitleProvider({ children }: { children: React.ReactNode }) {
  const [title, setTitle] = useState('')
  const set = useCallback((t: string) => setTitle(t), [])
  return <C.Provider value={{ title, set }}>{children}</C.Provider>
}

/* Views call this with their current section label; '' clears it */
export function useSetSectionTitle(title: string) {
  const { set } = useContext(C)
  useEffect(() => {
    set(title)
    return () => set('')
  }, [title, set])
}

export function useSectionTitleValue(): string {
  return useContext(C).title
}
