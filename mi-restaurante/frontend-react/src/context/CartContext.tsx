import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { ItemCarrito, Plato } from '../types'

interface CartContextValue {
  items: ItemCarrito[]
  totalItems: number
  totalPrice: number
  agregar: (plato: Plato) => void
  eliminar: (id: number) => void
  cambiarCantidad: (id: number, cantidad: number) => void
  actualizarNota: (id: number, nota: string) => void
  vaciar: () => void
}

const CartContext = createContext<CartContextValue | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ItemCarrito[]>([])

  const agregar = useCallback((plato: Plato) => {
    setItems(prev => {
      const existe = prev.some(i => i.id === plato.id)
      if (existe) {
        return prev.map(i => (i.id === plato.id ? { ...i, cantidad: i.cantidad + 1 } : i))
      }
      return [...prev, { ...plato, cantidad: 1, nota: '' }]
    })
  }, [])

  const eliminar = useCallback((id: number) => {
    setItems(prev => prev.filter(i => i.id !== id))
  }, [])

  const cambiarCantidad = useCallback((id: number, cantidad: number) => {
    setItems(prev =>
      cantidad < 1
        ? prev.filter(i => i.id !== id)
        : prev.map(i => (i.id === id ? { ...i, cantidad } : i)),
    )
  }, [])

  const actualizarNota = useCallback((id: number, nota: string) => {
    setItems(prev => prev.map(i => (i.id === id ? { ...i, nota } : i)))
  }, [])

  const vaciar = useCallback(() => setItems([]), [])

  const totalItems = useMemo(() => items.reduce((acc, i) => acc + i.cantidad, 0), [items])
  const totalPrice = useMemo(() => items.reduce((acc, i) => acc + i.precio * i.cantidad, 0), [items])

  const value = useMemo<CartContextValue>(
    () => ({ items, totalItems, totalPrice, agregar, eliminar, cambiarCantidad, actualizarNota, vaciar }),
    [items, totalItems, totalPrice, agregar, eliminar, cambiarCantidad, actualizarNota, vaciar],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// El hook vive junto al provider a propósito: comparten el mismo contexto.
// oxlint-disable-next-line react/only-export-components
export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart debe usarse dentro de <CartProvider>')
  return ctx
}
