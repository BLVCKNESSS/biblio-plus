<script setup>
import { useToastsStore } from '@/stores/toasts'
const toasts = useToastsStore()
</script>

<template>
  <!-- Zone annoncée aux lecteurs d'écran : chaque message est lu sans déplacer le focus -->
  <div class="toasts" role="status" aria-live="polite">
    <TransitionGroup name="toast">
      <p v-for="t in toasts.list" :key="t.id" class="toast" :class="'toast--' + t.type">
        <span aria-hidden="true">{{ t.type === 'error' ? '⚠' : '✓' }}</span>
        {{ t.message }}
        <button class="toast__close" type="button" aria-label="Fermer la notification" @click="toasts.dismiss(t.id)">×</button>
      </p>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed;
  right: var(--space-4);
  bottom: var(--space-4);
  z-index: 200;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  max-width: min(24rem, calc(100% - 2 * var(--space-4)));
}
.toast {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin: 0;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius);
  background: var(--color-bg-deep);
  color: #fff;
  box-shadow: var(--shadow-lg);
  font-weight: 600;
}
.toast--error {
  background: var(--color-danger);
}
.toast__close {
  margin-left: auto;
  min-width: 2rem;
  min-height: 2rem;
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: inherit;
  font-size: 1.25rem;
  cursor: pointer;
}
.toast__close:focus-visible {
  outline-color: #fff;
}
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s var(--ease);
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(12px);
}
</style>
