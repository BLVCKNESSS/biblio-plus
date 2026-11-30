<script setup>
defineProps({ count: { type: Number, default: 8 } })
</script>

<template>
  <!-- Emplacements réservés pendant le chargement : même grille et même hauteur
       que les vraies cartes, pour que la page ne « saute » pas à l'arrivée des livres -->
  <ul class="skeleton" aria-hidden="true">
    <li v-for="n in count" :key="n" class="skeleton__card">
      <div class="skeleton__media"></div>
      <div class="skeleton__body">
        <span class="skeleton__line" style="width: 75%"></span>
        <span class="skeleton__line" style="width: 50%"></span>
        <span class="skeleton__pill"></span>
        <span class="skeleton__btn"></span>
      </div>
    </li>
  </ul>
</template>

<style scoped>
.skeleton {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: var(--space-6);
  grid-template-columns: 1fr;
}
@media (min-width: 40em) {
  .skeleton {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (min-width: 64em) {
  .skeleton {
    grid-template-columns: repeat(4, 1fr);
  }
}
.skeleton__card {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  overflow: hidden;
}
.skeleton__media {
  aspect-ratio: 2 / 3;
  background: var(--color-primary-soft);
}
.skeleton__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  min-height: 11.5rem; /* = .book-card__body */
  padding: var(--space-4);
}
.skeleton__line,
.skeleton__pill,
.skeleton__btn {
  display: block;
  border-radius: var(--radius-pill);
  background: var(--color-border);
  opacity: 0.6;
  animation: pulse 1.4s ease-in-out infinite;
}
.skeleton__line {
  height: 1rem;
}
.skeleton__pill {
  width: 6rem;
  height: 1.6rem;
}
.skeleton__btn {
  height: 2.75rem;
  margin-top: auto;
}
@keyframes pulse {
  50% {
    opacity: 0.3;
  }
}
</style>
