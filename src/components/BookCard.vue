<script setup>
import { computed } from 'vue'
import { coverUrl, coverSrcset, fallbackCover } from '@/utils/images'

const props = defineProps({
  book: { type: Object, required: true },
  favorite: { type: Boolean, default: false },
  reserved: { type: Boolean, default: false }, // réservé par l'usager
  priority: { type: Boolean, default: false }, // image visible dès l'arrivée : pas de lazy
})
const emit = defineEmits(['toggle-favorite'])

// Statut affiché : réservé par vous > emprunté > disponible
const status = computed(() => {
  if (props.reserved) return { label: 'Réservé par vous', mod: 'mine' }
  return props.book.available ? { label: 'Disponible', mod: 'on' } : { label: 'Emprunté', mod: 'off' }
})
</script>

<template>
  <article class="book-card">
    <div class="book-card__media">
      <img
        class="book-card__cover"
        :src="coverUrl(book.cover, 400)"
        :srcset="coverSrcset(book.cover, 400)"
        width="400"
        height="600"
        :alt="'Illustration du livre ' + book.title"
        :loading="priority ? 'eager' : 'lazy'"
        :fetchpriority="priority ? 'high' : 'auto'"
        decoding="async"
        @error="fallbackCover($event, book)"
      />
      <span class="book-card__category">{{ book.category }}</span>
    </div>
    <div class="book-card__body">
      <h3 class="book-card__title">
        <RouterLink class="book-card__link" :to="{ name: 'book', params: { id: book.id } }">
          {{ book.title }}
        </RouterLink>
      </h3>
      <p class="book-card__author">{{ book.author }} · {{ book.year }}</p>
      <p class="book-card__status" :class="'book-card__status--' + status.mod">
        {{ status.label }}
      </p>
      <button
        class="book-card__fav"
        type="button"
        :aria-pressed="favorite"
        @click="emit('toggle-favorite', book.id)"
      >
        <span aria-hidden="true">{{ favorite ? '★' : '☆' }}</span>
        {{ favorite ? 'Retirer des favoris' : 'Ajouter aux favoris' }}
      </button>
      <slot name="actions" />
    </div>
  </article>
</template>

<style scoped>
.book-card {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
  overflow: hidden;
  transition:
    transform 0.25s var(--ease),
    box-shadow 0.25s var(--ease);
}
.book-card:hover,
.book-card:focus-within {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}
.book-card__media {
  position: relative;
  aspect-ratio: 2 / 3;
  background: var(--color-primary-soft);
  overflow: hidden;
}
.book-card__cover {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s var(--ease);
}
.book-card:hover .book-card__cover {
  transform: scale(1.04);
}
/* Dégradé pour que l'étiquette reste lisible sur n'importe quelle photo */
.book-card__media::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom, rgb(0 0 0 / 0.45), transparent 35%);
  pointer-events: none;
}
.book-card__category {
  position: absolute;
  top: var(--space-3);
  left: var(--space-3);
  z-index: 1;
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-pill);
  background: rgb(255 255 255 / 0.92);
  color: var(--color-bg-deep);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.book-card__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  flex: 1;
  min-height: 11.5rem; /* hauteur stable : le squelette de chargement a la même */
  padding: var(--space-4);
}
.book-card__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: var(--fs-300);
}
.book-card__link {
  color: inherit;
  text-decoration: none;
}
/* Toute la carte est cliquable, sans dupliquer le lien */
.book-card__link::before {
  content: '';
  position: absolute;
  inset: 0;
}
.book-card__link:hover {
  text-decoration: underline;
}
.book-card__author {
  margin: 0;
  color: var(--color-text-muted);
  font-size: var(--fs-200);
}
.book-card__status {
  align-self: flex-start;
  margin: 0;
  padding: var(--space-1) var(--space-3);
  border: 1px solid currentColor;
  border-radius: var(--radius-pill);
  font-size: var(--fs-200);
  font-weight: 600;
}
.book-card__status--on {
  background: var(--color-primary-soft);
  color: var(--color-primary);
}
.book-card__status--off {
  background: var(--color-danger-soft);
  color: var(--color-danger);
}
.book-card__status--mine {
  background: var(--color-accent-soft);
  color: #7a4a00;
}
.book-card__fav {
  position: relative; /* au-dessus du lien qui couvre la carte */
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  margin-top: auto;
  min-height: 2.75rem;
  padding: var(--space-2) var(--space-3);
  border: 2px solid var(--color-primary);
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--color-primary);
  font: inherit;
  font-size: var(--fs-200);
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}
.book-card__fav:hover,
.book-card__fav[aria-pressed='true'] {
  background: var(--color-primary-soft);
}
</style>
