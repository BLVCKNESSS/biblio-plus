<script setup>
import { ref, computed, onMounted } from 'vue'
import SearchBar from '@/components/SearchBar.vue'
import BookList from '@/components/BookList.vue'
import BaseButton from '@/components/BaseButton.vue'
import BookListSkeleton from '@/components/BookListSkeleton.vue'
import BookCarousel from '@/components/BookCarousel.vue'
import { useBooks } from '@/composables/useBooks'
import { useFavoritesStore } from '@/stores/favorites'
import { useReservationsStore } from '@/stores/reservations'
import { useFavoriteToggle } from '@/composables/useFavoriteToggle'

const { books, loading, error, load } = useBooks()
const favorites = useFavoritesStore()
const reservations = useReservationsStore()
const toggleFavorite = useFavoriteToggle()
const query = ref('')

// Recherche sur le titre ou l'auteur, 8 livres maximum
const featured = computed(() => {
  const q = query.value.trim().toLowerCase()
  return books.value
    .filter((b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))
    .slice(0, 8)
})
const selection = computed(() => books.value.filter((b) => b.available).slice(0, 5))
const stats = computed(() => [
  { value: books.value.length || 12, label: 'livres au catalogue' },
  { value: books.value.filter((b) => b.available).length || 8, label: 'disponibles maintenant' },
  { value: 3, label: 'catégories' },
])

const steps = [
  { n: 1, title: 'Cherchez', text: 'Par titre, auteur ou catégorie, et voyez tout de suite si le livre est disponible.' },
  { n: 2, title: 'Réservez', text: 'En deux clics, choisissez votre date de retrait. Jusqu’à 3 réservations en même temps.' },
  { n: 3, title: 'Retirez', text: 'Votre livre vous attend à l’accueil. Annulez à tout moment depuis « Mes réservations ».' },
]

// Exemples d'événements de la bibliothèque
const events = [
  { id: 1, day: '06', month: 'déc.', title: 'Heure du conte pour les 4-7 ans', info: 'Samedi · 10h30 · Espace jeunesse' },
  { id: 2, day: '11', month: 'déc.', title: 'Club de lecture : romans classiques', info: 'Jeudi · 18h00 · Salle 1' },
  { id: 3, day: '17', month: 'déc.', title: 'Atelier numérique : réserver en ligne', info: 'Mercredi · 14h00 · Espace multimédia' },
]

onMounted(load)
</script>

<template>
  <section class="hero">
    <div class="hero__inner container">
      <p class="hero__kicker">Bibliothèque municipale</p>
      <h1 class="hero__title">Trouvez votre prochain livre, réservez-le en ligne</h1>
      <p class="hero__text">Recherchez un titre et vérifiez tout de suite s'il est disponible.</p>
      <SearchBar v-model="query" />
      <ul class="hero__stats">
        <li v-for="s in stats" :key="s.label">
          <strong>{{ s.value }}</strong> {{ s.label }}
        </li>
      </ul>
    </div>
  </section>

  <div class="container home">
    <section aria-labelledby="selection">
      <h2 id="selection" class="home__title">Sélection de la semaine</h2>
      <!-- Place réservée pendant le chargement : la page ne « saute » pas -->
      <div v-if="loading || !selection.length" class="home__carousel-placeholder" aria-hidden="true"></div>
      <BookCarousel v-else :items="selection" />
    </section>

    <section aria-labelledby="coeur">
      <div class="home__head">
        <h2 id="coeur" class="home__title">Coups de cœur</h2>
        <BaseButton to="/catalogue" variant="ghost">Tout le catalogue →</BaseButton>
      </div>
      <BookListSkeleton v-if="loading" />
      <div v-else-if="error" role="alert">
        <p>Impossible de charger les livres ({{ error }}).</p>
        <BaseButton type="button" @click="load">Réessayer</BaseButton>
      </div>
      <p v-else-if="!featured.length" role="status">Aucun livre ne correspond à « {{ query }} ».</p>
      <BookList
        v-else
        :books="featured"
        :favorites="favorites.ids"
        :reserved="reservations.bookIds"
        @toggle-favorite="toggleFavorite"
      />
    </section>

    <section aria-labelledby="comment" class="steps">
      <h2 id="comment" class="home__title">Comment ça marche ?</h2>
      <ol class="steps__list">
        <li v-for="s in steps" :key="s.n" class="steps__item">
          <span class="steps__n" aria-hidden="true">{{ s.n }}</span>
          <h3 class="steps__title">{{ s.title }}</h3>
          <p class="steps__text">{{ s.text }}</p>
        </li>
      </ol>
    </section>

    <section aria-labelledby="agenda">
      <h2 id="agenda" class="home__title">Événements à venir</h2>
      <ul class="events">
        <li v-for="event in events" :key="event.id" class="events__item">
          <p class="events__date">
            <span class="events__day">{{ event.day }}</span> {{ event.month }}
          </p>
          <div>
            <h3 class="events__title">{{ event.title }}</h3>
            <p class="events__info">{{ event.info }}</p>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.hero {
  position: relative;
  padding-block: var(--space-12) calc(var(--space-12) + var(--space-4));
  color: #fff;
  /* Photo Unsplash (bibliothèque) assombrie pour garder un bon contraste du texte */
  background:
    linear-gradient(rgb(20 63 49 / 0.88), rgb(20 63 49 / 0.78)),
    url('https://images.unsplash.com/photo-1463143296037-46790ff95a7e?w=1600&h=700&fit=crop&auto=format&q=60')
      center / cover,
    var(--color-bg-deep);
}
.hero__inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  text-align: center;
}
.hero__kicker {
  margin: 0;
  color: var(--color-accent);
  font-size: var(--fs-200);
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.hero__title {
  max-width: 40rem;
  margin: 0;
  font-size: var(--fs-800);
}
.hero__text {
  margin: 0;
  color: #e3efe9;
}
.hero :deep(.search__input) {
  min-height: 3.5rem;
  border: 0;
  border-radius: var(--radius-pill);
  padding-inline: var(--space-6);
  box-shadow: var(--shadow-lg);
}
.hero :focus-visible {
  outline-color: #fff;
}
.hero__stats {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-2) var(--space-8);
  margin: var(--space-2) 0 0;
  padding: 0;
  list-style: none;
  color: #e3efe9;
  font-size: var(--fs-200);
}
.hero__stats strong {
  display: block;
  color: #fff;
  font-family: var(--font-display);
  font-size: var(--fs-600);
}
.home {
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
  padding-top: var(--space-8);
}
.home__head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-4);
  margin-bottom: var(--space-4);
}
.home__head .home__title {
  margin: 0;
}
.home__title {
  margin: 0 0 var(--space-4);
  font-size: var(--fs-600);
}
.home__carousel-placeholder {
  min-height: calc(34rem + 7.25rem); /* = carrousel : diapositive + commandes */
  border-radius: var(--radius-lg);
  background: var(--color-bg-deep);
  opacity: 0.9;
}
@media (min-width: 40em) {
  .home__carousel-placeholder {
    min-height: calc(22.5rem + 8.25rem);
  }
}
.steps__list {
  display: grid;
  gap: var(--space-4);
  grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
  margin: 0;
  padding: 0;
  list-style: none;
}
.steps__item {
  padding: var(--space-6);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
}
.steps__n {
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  background: var(--color-primary);
  color: #fff;
  font-weight: 800;
}
.steps__title {
  margin: var(--space-3) 0 var(--space-1);
  font-family: var(--font-display);
  font-size: var(--fs-300);
}
.steps__text {
  margin: 0;
  color: var(--color-text-muted);
}
.events {
  display: grid;
  gap: var(--space-4);
  grid-template-columns: repeat(auto-fit, minmax(17rem, 1fr));
  list-style: none;
  margin: 0;
  padding: 0;
}
.events__item {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
}
.events__date {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 4rem;
  margin: 0;
  padding: var(--space-2);
  border-radius: var(--radius);
  background: var(--color-accent-soft);
  color: #7a4a00;
  font-size: var(--fs-200);
  font-weight: 600;
}
.events__day {
  font-family: var(--font-display);
  font-size: var(--fs-600);
  font-weight: 700;
  line-height: 1;
}
.events__title {
  margin: 0;
  font-size: var(--fs-400);
}
.events__info {
  margin: var(--space-1) 0 0;
  color: var(--color-text-muted);
  font-size: var(--fs-200);
}
</style>
