import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useReservationsStore, MAX_RESERVATIONS } from '../reservations'

const resa = (bookId) => ({ bookId, title: 'Livre ' + bookId, name: 'Yan', email: 'y@iuc.cm', pickup: '2026-12-05' })

describe('store des réservations', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('ajoute une réservation et la retrouve par livre', () => {
    const store = useReservationsStore()
    expect(store.add(resa(1))).toBe(true)
    expect(store.count).toBe(1)
    expect(store.isReserved(1)).toBe(true)
    expect(store.findByBook(1).title).toBe('Livre 1')
  })

  it('refuse de réserver deux fois le même livre', () => {
    const store = useReservationsStore()
    store.add(resa(1))
    expect(store.add(resa(1))).toBe(false)
    expect(store.count).toBe(1)
  })

  it(`limite à ${MAX_RESERVATIONS} réservations`, () => {
    const store = useReservationsStore()
    for (let i = 1; i <= MAX_RESERVATIONS; i++) store.add(resa(i))
    expect(store.isFull).toBe(true)
    expect(store.add(resa(99))).toBe(false)
  })

  it('annule une réservation', () => {
    const store = useReservationsStore()
    store.add(resa(1))
    store.cancel(store.items[0].id)
    expect(store.count).toBe(0)
    expect(store.isReserved(1)).toBe(false)
  })
})
