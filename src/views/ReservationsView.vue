<script setup>
import { ref, computed } from 'vue'
import { useReservationsStore, MAX_RESERVATIONS } from '@/stores/reservations'
import { useToastsStore } from '@/stores/toasts'
import { coverUrl, fallbackCover } from '@/utils/images'
import { formatDate, isoDay } from '@/utils/dates'
import BaseButton from '@/components/BaseButton.vue'
import BaseModal from '@/components/BaseModal.vue'

const reservations = useReservationsStore()
const toasts = useToastsStore()
const today = isoDay(new Date())

// Les retraits les plus proches en premier
const list = computed(() => [...reservations.items].sort((a, b) => a.pickup.localeCompare(b.pickup)))

function daysLeft(pickup) {
  const [y, m, d] = pickup.split('-').map(Number)
  const [ty, tm, td] = today.split('-').map(Number)
  return Math.round((new Date(y, m - 1, d) - new Date(ty, tm - 1, td)) / 86400000)
}
function when(pickup) {
  const n = daysLeft(pickup)
  if (n < 0) return { label: 'Date de retrait dépassée', mod: 'late' }
  if (n === 0) return { label: "À retirer aujourd'hui", mod: 'soon' }
  if (n === 1) return { label: 'À retirer demain', mod: 'soon' }
  return { label: `Dans ${n} jours`, mod: 'ok' }
}

const toCancel = ref(null)
function cancel() {
  reservations.cancel(toCancel.value.id)
  toasts.show(`Réservation de « ${toCancel.value.title} » annulée`)
  toCancel.value = null
}
</script>

<template>
  <div class="container resa">
    <div class="resa__head">
      <h1 class="resa__title">Mes réservations</h1>
      <p class="resa__quota">
        <strong>{{ reservations.count }}</strong> / {{ MAX_RESERVATIONS }} réservations
        <span class="resa__bar" aria-hidden="true">
          <span :style="{ width: (reservations.count / MAX_RESERVATIONS) * 100 + '%' }"></span>
        </span>
      </p>
    </div>

    <div v-if="!list.length" class="resa__empty" role="status">
      <p class="resa__empty-icon" aria-hidden="true">📚</p>
      <p>Vous n'avez aucune réservation en cours.</p>
      <BaseButton to="/catalogue">Trouver un livre</BaseButton>
    </div>

    <ul v-else class="resa__list">
      <li v-for="r in list" :key="r.id" class="resa__item">
        <img
          v-if="r.cover"
          class="resa__cover"
          :src="coverUrl(r.cover, 160)"
          width="160"
          height="240"
          alt=""
          loading="lazy"
          @error="fallbackCover($event, r)"
        />
        <span v-else class="resa__cover resa__cover--empty" aria-hidden="true">📖</span>
        <div class="resa__body">
          <h2 class="resa__book">
            <RouterLink :to="{ name: 'book', params: { id: r.bookId } }">{{ r.title }}</RouterLink>
          </h2>
          <p v-if="r.author" class="resa__author">{{ r.author }}</p>
          <p class="resa__date">
            Retrait le <strong>{{ formatDate(r.pickup) }}</strong> · au nom de {{ r.name }}
          </p>
          <p class="resa__when" :class="'resa__when--' + when(r.pickup).mod">{{ when(r.pickup).label }}</p>
        </div>
        <button class="resa__cancel" type="button" @click="toCancel = r">
          Annuler<span class="sr-only"> la réservation de {{ r.title }}</span>
        </button>
      </li>
    </ul>

    <p class="resa__info">
      Les livres réservés sont gardés 3 jours à l'accueil après la date de retrait. Présentez-vous
      avec une pièce d'identité.
    </p>

    <BaseModal :open="!!toCancel" title="Annuler la réservation ?" @close="toCancel = null">
      <p v-if="toCancel">
        « {{ toCancel.title }} » redeviendra réservable par les autres lecteurs.
      </p>
      <button class="resa__cancel" type="button" @click="cancel">Oui, annuler</button>
    </BaseModal>
  </div>
</template>

<style scoped>
.resa {
  padding-top: var(--space-8);
}
.resa__head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}
.resa__title {
  margin: 0;
  font-size: var(--fs-800);
}
.resa__quota {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin: 0;
  color: var(--color-text-muted);
}
.resa__bar {
  width: 8rem;
  height: 0.5rem;
  border-radius: var(--radius-pill);
  background: var(--color-border);
  overflow: hidden;
}
.resa__bar span {
  display: block;
  height: 100%;
  background: var(--color-primary);
  transition: width 0.3s var(--ease);
}
.resa__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-12) var(--space-6);
  border: 2px dashed var(--color-border);
  border-radius: var(--radius-lg);
  text-align: center;
}
.resa__empty p {
  margin: 0;
}
.resa__empty-icon {
  font-size: 3rem;
}
.resa__list {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}
.resa__item {
  display: grid;
  grid-template-columns: 5rem 1fr;
  gap: var(--space-4);
  align-items: center;
  padding: var(--space-4);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
}
@media (min-width: 40em) {
  .resa__item {
    grid-template-columns: 6rem 1fr auto;
  }
}
.resa__cover {
  width: 100%;
  height: auto;
  aspect-ratio: 2 / 3;
  object-fit: cover;
  border-radius: var(--radius-sm);
}
.resa__cover--empty {
  display: grid;
  place-items: center;
  background: var(--color-primary-soft);
  font-size: 2rem;
}
.resa__body p {
  margin: var(--space-1) 0 0;
}
.resa__book {
  margin: 0;
  font-size: var(--fs-300);
}
.resa__book a {
  color: inherit;
}
.resa__author {
  color: var(--color-text-muted);
}
.resa__date {
  font-size: var(--fs-200);
}
.resa__when {
  display: inline-block;
  padding: 0.1rem var(--space-2);
  border-radius: var(--radius-pill);
  font-size: var(--fs-200);
  font-weight: 600;
}
.resa__when--ok {
  background: var(--color-primary-soft);
  color: var(--color-primary);
}
.resa__when--soon {
  background: var(--color-accent-soft);
  color: #7a4a00;
}
.resa__when--late {
  background: var(--color-danger-soft);
  color: var(--color-danger);
}
.resa__cancel {
  grid-column: 1 / -1;
  justify-self: start;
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
.resa__cancel:hover {
  background: var(--color-danger-soft);
}
@media (min-width: 40em) {
  .resa__item .resa__cancel {
    grid-column: auto;
  }
}
.resa__info {
  margin-top: var(--space-8);
  color: var(--color-text-muted);
  font-size: var(--fs-200);
}
</style>
