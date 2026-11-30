// src/stores/toasts.js — petites notifications temporaires (« Ajouté aux favoris »…)
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useToastsStore = defineStore('toasts', () => {
  const list = ref([])
  let next = 1

  function show(message, type = 'success', duration = 3500) {
    const id = next++
    list.value = [...list.value, { id, message, type }]
    setTimeout(() => dismiss(id), duration)
  }
  function dismiss(id) {
    list.value = list.value.filter((t) => t.id !== id)
  }

  return { list, show, dismiss }
})
