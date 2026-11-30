<script setup>
import BookCard from './BookCard.vue'
defineProps({
  books: { type: Array, required: true },
  favorites: { type: Array, default: () => [] }, // ids des livres favoris
  reserved: { type: Array, default: () => [] }, // ids des livres réservés par l'usager
  priorityCount: { type: Number, default: 0 }, // premières images chargées tout de suite
})
defineEmits(['toggle-favorite'])
</script>

<template>
  <ul class="book-list">
    <li v-for="(book, i) in books" :key="book.id">
      <BookCard
        :book="book"
        :favorite="favorites.includes(book.id)"
        :reserved="reserved.includes(book.id)"
        :priority="i < priorityCount"
        @toggle-favorite="$emit('toggle-favorite', $event)"
      />
    </li>
  </ul>
</template>

<style scoped>
/* Mobile-first : le style de base vise le plus petit écran */
.book-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: var(--space-6);
  grid-template-columns: 1fr;
}
@media (min-width: 40em) {
  /* ≈ 640 px : tablette portrait */
  .book-list {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (min-width: 64em) {
  /* ≈ 1024 px : ordinateur */
  .book-list {
    grid-template-columns: repeat(4, 1fr);
  }
}
</style>
