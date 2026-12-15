// context/OpenContext.tsx
'use client'
import { createContext, useContext, useState } from 'react'

type OpenContextType = {
    open: boolean
    setOpen: React.Dispatch<React.SetStateAction<boolean>>
}

const DeleteContext = createContext<OpenContextType | null>(null)

export function OpenDeleteProvider({ children }: { children: React.ReactNode }) {
    const [open, setOpen] = useState(false)

    return (
        <DeleteContext.Provider value={{ open, setOpen }}>
            {children}
        </DeleteContext.Provider>
    )
}

export function useConfirmDelete() {
    const context = useContext(DeleteContext)
    if (!context) throw new Error('useOpen must be used within an OpenProvider')
    return context
}