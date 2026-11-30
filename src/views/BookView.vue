<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useBooks } from '@/composables/useBooks'
import { useFavoritesStore } from '@/stores/favorites'
import { useReservationsStore, MAX_RESERVATIONS } from '@/stores/reservations'
import { useToastsStore } from '@/stores/toasts'
import { useFavoriteToggle } from '@/composables/useFavoriteToggle'
import { coverUrl, coverSrcset, fallbackCover } from '@/utils/images'
import { formatDate, isoDay } from '@/utils/dates'
import BaseButton from '@/components/BaseButton.vue'
import BaseModal from '@/components/BaseModal.vue'
import BookCard from '@/components/BookCard.vue'

const props = defineProps({ id: { type: String, required: true } })
const router = useRouter()
const { books, loading, error, load } = useBooks()
const favorites = useFavoritesStore()
const reservations = useReservationsStore()
const toasts = useToastsStore()
const toggleFavorite = useFavoriteToggle()

const book = computed(() => books.value.find((b) => b.id === Number(props.id)))
const myReservation = computed(() => book.value && reservations.findByBook(book.value.id))
// Livres de la même catégorie, pour continuer la visite
const similar = computed(() =>
  books.value.filter((b) => b.category === book.value?.category && b.id !== book.value?.id).slice(0, 4),
)

onMounted(async () => {
  await load()
  if (error.value) return
  if (!book.value) {
    router.replace({ name: 'not-found', params: { pathMatch: ['livres', props.id] } })
    return
  }
  document.title = `${book.value.title} · Biblio+`
})

// --- Réservation (modale + formulaire validé) ---
// Règles : livre disponible, pas déjà réservé, 3 réservations maximum,
// retrait entre aujourd'hui et dans 14 jours.
const open = ref(false)
const today = isoDay(new Date())
const maxDay = isoDay(new Date(Date.now() + 14 * 86400000))

const form = reactive({ name: '', email: '', pickup: '' })
const touched = reactive({ name: false, email: false, pickup: false })

const errors = computed(() => ({
  name: form.name.trim().length < 2 ? 'Votre nom est requis.' : '',
  email: /^\S+@\S+\.\S+$/.test(form.email) ? '' : 'Adresse e-mail invalide.',
  pickup: !form.pickup
    ? 'Choisissez une date de retrait.'
    : form.pickup < today
      ? 'La date ne peut pas être dans le passé.'
      : form.pickup > maxDay
        ? 'Le retrait doit avoir lieu dans les 14 jours.'
        : '',
}))
const isValid = computed(() => Object.values(errors.value).every((e) => !e))

// Pourquoi le bouton « Réserver » est indisponible (null = on peut réserver)
const blocked = computed(() => {
  if (!book.value || myReservation.value) return null
  if (!book.value.available) return 'Ce livre est déjà emprunté. Ajoutez-le à vos favoris pour le retrouver plus tard.'
  if (reservations.isFull)
    return `Vous avez atteint la limite de ${MAX_RESERVATIONS} réservations. Annulez-en une pour réserver ce livre.`
  return null
})

function openModal() {
  // Pré-remplit avec les coordonnées de la dernière réservation
  const last = reservations.items.at(-1)
  if (last && !form.name) {
    form.name = last.name
    form.email = last.email
  }
  open.value = true
}

function submit() {
  Object.keys(touched).forEach((k) => (touched[k] = true))
  if (!isValid.value) return
  const ok = reservations.add({
    bookId: book.value.id,
    title: book.value.title,
    author: book.value.author,
    cover: book.value.cover,
    coverLocal: book.value.coverLocal,
    name: form.name.trim(),
    email: form.email.trim(),
    pickup: form.pickup,
  })
  open.value = false
  if (!ok) {
    toasts.show('Réservation impossible : limite atteinte ou livre déjà réservé.', 'error')
    return
  }
  toasts.show(`« ${book.value.title} » est réservé pour le ${formatDate(form.pickup)}`)
  form.pickup = ''
  Object.keys(touched).forEach((k) => (touched[k] = false))
}

// --- Annulation ---
const confirmCancel = ref(false)
function cancel() {
  reservations.cancel(myReservation.value.id)
  confirmCancel.value = false
  toasts.show('Réservation annulée')
}
</script>

<template>
  <div class="container detail">
    <nav class="detail__crumbs" aria-label="Fil d'Ariane">
      <RouterLink to="/">Accueil</RouterLink> ›
      <RouterLink to="/catalogue">Catalogue</RouterLink>
      <template v-if="book"> › <span aria-current="page">{{ book.title }}</span></template>
    </nav>

    <div v-if="loading" class="detail__book detail__book--loading" role="status">
      <span class="sr-only">Chargement…</span>
    </div>
    <div v-else-if="error" role="alert">
      <p>Impossible de charger ce livre ({{ error }}).</p>
      <BaseButton type="button" @click="load">Réessayer</BaseButton>
    </div>
    <template v-else-if="book">
      <article class="detail__book">
        <img
          class="detail__cover"
          :src="coverUrl(book.cover, 480)"
          :srcset="coverSrcset(book.cover, 480)"
          width="480"
          height="720"
          :alt="'Illustration du livre ' + book.title"
          fetchpriority="high"
          @error="fallbackCover($event, book)"
        />
        <div class="detail__body">
          <p class="detail__kicker">{{ book.category }}</p>
          <h1 class="detail__title">{{ book.title }}</h1>
          <p class="detail__meta">{{ book.author }} · {{ book.year }}</p>

          <p v-if="myReservation" class="detail__status detail__status--mine">Réservé par vous</p>
          <p v-else class="detail__status" :class="{ 'detail__status--off': !book.available }">
            {{ book.available ? 'Disponible' : 'Emprunté' }}
          </p>

          <p class="detail__summary">{{ book.summary }}</p>

          <!-- Déjà réservé : on affiche la réservation et on permet de l'annuler -->
          <div v-if="myReservation" class="detail__panel">
            <p class="detail__panel-title">Votre réservation</p>
            <p>
              Retrait prévu le <strong>{{ formatDate(myReservation.pickup) }}</strong> à l'accueil,
              au nom de {{ myReservation.name }}.
            </p>
            <div class="detail__actions">
              <BaseButton to="/reservations" variant="ghost">Voir mes réservations</BaseButton>
              <button class="detail__cancel" type="button" @click="confirmCancel = true">
                Annuler la réservation
              </button>
            </div>
          </div>

          <template v-else>
            <p v-if="blocked" class="detail__note" role="note">{{ blocked }}</p>
            <div class="detail__actions">
              <BaseButton type="button" :disabled="!!blocked" @click="openModal">Réserver</BaseButton>
              <BaseButton
                type="button"
                variant="ghost"
                :aria-pressed="favorites.has(book.id)"
                @click="toggleFavorite(book.id)"
              >
                {{ favorites.has(book.id) ? '★ Dans vos favoris' : '☆ Ajouter aux favoris' }}
              </BaseButton>
            </div>
            <p class="detail__hint">
              {{ reservations.count }} / {{ MAX_RESERVATIONS }} réservations utilisées
            </p>
          </template>
        </div>
      </article>

      <section v-if="similar.length" class="detail__similar" aria-labelledby="similar">
        <h2 id="similar">Dans la même catégorie</h2>
        <ul class="detail__similar-list">
          <li v-for="b in similar" :key="b.id">
            <BookCard
              :book="b"
              :favorite="favorites.has(b.id)"
              :reserved="reservations.isReserved(b.id)"
              @toggle-favorite="toggleFavorite"
            />
          </li>
        </ul>
      </section>
    </template>

    <BaseModal :open="open" title="Réserver ce livre" @close="open = false">
      <p v-if="book" class="reserve__book">
        <strong>{{ book.title }}</strong> — {{ book.author }}
      </p>
      <form novalidate @submit.prevent="submit">
        <div class="field">
          <label for="res-name">Nom</label>
          <input
            id="res-name"
            v-model="form.name"
            autocomplete="name"
            :aria-invalid="touched.name && !!errors.name"
            aria-describedby="res-name-err"
            @blur="touched.name = true"
          />
          <p v-if="touched.name && errors.name" id="res-name-err" class="field__error">
            {{ errors.name }}
          </p>
        </div>

        <div class="field">
          <label for="res-email">E-mail</label>
          <input
            id="res-email"
            v-model="form.email"
            type="email"
            autocomplete="email"
            :aria-invalid="touched.email && !!errors.email"
            aria-describedby="res-email-err"
            @blur="touched.email = true"
          />
          <p v-if="touched.email && errors.email" id="res-email-err" class="field__error">
            {{ errors.email }}
          </p>
        </div>

        <div class="field">
          <label for="res-pickup">Date de retrait (dans les 14 jours)</label>
          <input
            id="res-pickup"
            v-model="form.pickup"
            type="date"
            :min="today"
            :max="maxDay"
            :aria-invalid="touched.pickup && !!errors.pickup"
            aria-describedby="res-pickup-err"
            @blur="touched.pickup = true"
          />
          <p v-if="touched.pickup && errors.pickup" id="res-pickup-err" class="field__error">
            {{ errors.pickup }}
          </p>
        </div>

        <BaseButton type="submit">Confirmer la réservation</BaseButton>
      </form>
    </BaseModal>

    <BaseModal :open="confirmCancel" title="Annuler la réservation ?" @close="confirmCancel = false">
      <p>Le livre redeviendra réservable par les autres lecteurs.</p>
      <button class="detail__cancel" type="button" @click="cancel">Oui, annuler</button>
    </BaseModal>
  </div>
</template>

<style scoped>
.detail {
  padding-top: var(--space-6);
}
.detail__crumbs {
  margin-bottom: var(--space-4);
  color: var(--color-text-muted);
  font-size: var(--fs-200);
}
.detail__crumbs a {
  color: var(--color-primary);
}
.detail__book {
  display: grid;
  gap: var(--space-8);
  grid-template-columns: 1fr;
  padding: var(--space-6);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
}
.detail__book--loading {
  min-height: 36rem;
}
@media (min-width: 48em) {
  .detail__book {
    grid-template-columns: 18rem 1fr;
    padding: var(--space-8);
  }
}
.detail__cover {
  width: 100%;
  max-width: 18rem;
  height: auto;
  aspect-ratio: 2 / 3;
  object-fit: cover;
  justify-self: center;
  border-radius: var(--radius);
  box-shadow: var(--shadow-lg);
}
.detail__body {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-3);
}
.detail__kicker {
  margin: 0;
  color: var(--color-primary);
  font-size: var(--fs-200);
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.detail__title {
  margin: 0;
  font-size: var(--fs-800);
}
.detail__meta {
  margin: 0;
  color: var(--color-text-muted);
}
.detail__status {
  margin: 0;
  padding: var(--space-1) var(--space-3);
  border: 1px solid currentColor;
  border-radius: var(--radius-pill);
  background: var(--color-primary-soft);
  color: var(--color-primary);
  font-weight: 600;
}
.detail__status--off {
  background: var(--color-danger-soft);
  color: var(--color-danger);
}
.detail__status--mine {
  background: var(--color-accent-soft);
  color: #7a4a00;
}
.detail__summary {
  margin: var(--space-2) 0;
  max-width: 40rem;
  font-size: 1.0625rem;
  line-height: 1.7;
}
.detail__panel {
  width: 100%;
  max-width: 34rem;
  padding: var(--space-4);
  border-left: 4px solid var(--color-accent);
  border-radius: var(--radius-sm);
  background: var(--color-accent-soft);
}
.detail__panel p {
  margin: 0 0 var(--space-3);
}
.detail__panel-title {
  font-weight: 700;
}
.detail__note {
  margin: 0;
  max-width: 34rem;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-sm);
  background: var(--color-danger-soft);
  color: var(--color-danger);
}
.detail__hint {
  margin: 0;
  color: var(--color-text-muted);
  font-size: var(--fs-200);
}
.detail__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}
.detail__cancel {
  min-height: 2.75rem;
  padding: var(--space-2) var(--space-6);
  border: 2px solid var(--color-danger);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  color: var(--color-danger);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.detail__cancel:hover {
  background: var(--color-danger-soft);
}
.detail__similar {
  margin-top: var(--space-12);
}
.detail__similar h2 {
  margin: 0 0 var(--space-4);
  font-size: var(--fs-600);
}
.detail__similar-list {
  display: grid;
  gap: var(--space-6);
  grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
  margin: 0;
  padding: 0;
  list-style: none;
}

/* Formulaire de la modale (le contenu du slot reçoit les styles de cette vue) */
.reserve__book {
  margin: 0 0 var(--space-4);
  color: var(--color-text-muted);
}
.field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  margin-bottom: var(--space-4);
  font-weight: 600;
}
.field input {
  min-height: 2.75rem;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-text-muted);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  color: var(--color-text);
  font: inherit;
  font-weight: 400;
}
.field input[aria-invalid='true'] {
  border-color: var(--color-danger);
}
.field__error {
  margin: 0;
  color: var(--color-danger);
  font-size: var(--fs-200);
  font-weight: 400;
}
</style>
