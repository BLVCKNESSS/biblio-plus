<script setup>
import { ref, watch, nextTick } from 'vue'

const props = defineProps({ open: Boolean, title: String })
const emit = defineEmits(['close'])

const dialog = ref(null)
let opener = null // élément qui avait le focus avant l'ouverture

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      opener = document.activeElement
      await nextTick()
      // Le focus va au premier champ (ou à la fenêtre) pour que Échap et Tab fonctionnent
      const first = dialog.value?.querySelector('input, select, textarea')
      ;(first ?? dialog.value)?.focus()
    } else {
      // À la fermeture, le focus revient au bouton qui a ouvert la modale
      await nextTick()
      opener?.focus?.()
    }
  },
)

// Piège à focus : Tab et Maj+Tab restent à l'intérieur de la fenêtre
function trap(e) {
  const items = [...dialog.value.querySelectorAll(FOCUSABLE)]
  if (!items.length) return
  const first = items[0]
  const last = items[items.length - 1]
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault()
    first.focus()
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="open"
        class="modal"
        @click.self="emit('close')"
        @keydown.esc="emit('close')"
        @keydown.tab="trap"
      >
        <div
          ref="dialog"
          class="modal__dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          tabindex="-1"
        >
          <h2 id="modal-title" class="modal__title">{{ title }}</h2>
          <slot />
          <button class="modal__close" type="button" @click="emit('close')">Fermer</button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<!-- Styles globaux : la transition "fade" est aussi utilisée par NavDropdown -->
<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

<style scoped>
.modal {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  padding: var(--space-4);
  background: rgb(20 63 49 / 0.55);
  backdrop-filter: blur(3px);
}
.modal__dialog {
  width: 100%;
  max-width: 30rem;
  max-height: 90vh;
  overflow-y: auto;
  padding: var(--space-8) var(--space-6) var(--space-6);
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
}
.modal__dialog:focus {
  outline: none; /* la fenêtre reçoit le focus par code, elle n'est pas interactive */
}
.modal__title {
  margin: 0 0 var(--space-4);
  font-size: var(--fs-600);
}
.modal__close {
  margin-top: var(--space-4);
  min-height: 2.75rem;
  padding: var(--space-2) var(--space-6);
  border: 2px solid var(--color-primary);
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-primary);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.modal__close:hover {
  background: var(--color-primary-soft);
}
</style>
