// src/stores/reservations.js — réservations de l'usager, persistées dans le navigateur
import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

const KEY = 'biblio:reservations'
export const MAX_RESERVATIONS = 3 // règle de la bibliothèque : 3 réservations en cours maximum

export const useReservationsStore = defineStore('reservations', () => {
  const items = ref(JSON.parse(localStorage.getItem(KEY) ?? '[]'))

  // Anciennes réservations (sans id) : on leur en donne un
  items.value.forEach((r, i) => (r.id ??= `${r.bookId}-${i}`))

  const count = computed(() => items.value.length)
  const bookIds = computed(() => items.value.map((r) => r.bookId))
  const isFull = computed(() => count.value >= MAX_RESERVATIONS)
  const isReserved = (bookId) => bookIds.value.includes(bookId)
  const findByBook = (bookId) => items.value.find((r) => r.bookId === bookId)

  /** Ajoute une réservation ; renvoie false si le livre est déjà réservé ou la limite atteinte */
  function add(reservation) {
    if (isReserved(reservation.bookId) || isFull.value) return false
    items.value = [
      ...items.value,
      { ...reservation, id: `${reservation.bookId}-${Date.now()}`, date: new Date().toISOString() },
    ]
    return true
  }

  function cancel(id) {
    items.value = items.value.filter((r) => r.id !== id)
  }

  watch(items, (v) => localStorage.setItem(KEY, JSON.stringify(v)), { deep: true })

  return { items, count, bookIds, isFull, isReserved, findByBook, add, cancel }
})
