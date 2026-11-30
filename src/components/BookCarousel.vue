<script setup>
import { ref, computed } from 'vue'
import BaseButton from '@/components/BaseButton.vue'
import { coverUrl, coverSrcset, fallbackCover } from '@/utils/images'

const props = defineProps({ items: { type: Array, required: true } })

const index = ref(0)
const current = computed(() => props.items[index.value])
const next = () => (index.value = (index.value + 1) % props.items.length)
const prev = () => (index.value = (index.value - 1 + props.items.length) % props.items.length)
</script>

<template>
  <!-- role="group" (et non une région) : pas de doublon avec le titre de la section -->
  <div
    class="carousel"
    role="group"
    aria-roledescription="carrousel"
    aria-label="Livres de la sélection"
    @keydown.left="prev"
    @keydown.right="next"
  >
    <Transition name="slide" mode="out-in">
      <article v-if="current" :key="current.id" class="carousel__slide">
        <img
          class="carousel__cover"
          :src="coverUrl(current.cover, 360)"
          :srcset="coverSrcset(current.cover, 360)"
          width="360"
          height="540"
          :alt="'Illustration du livre ' + current.title"
          fetchpriority="high"
          @error="fallbackCover($event, current)"
        />
        <div class="carousel__body">
          <p class="carousel__kicker">{{ current.category }} · {{ current.year }}</p>
          <h3 class="carousel__title">{{ current.title }}</h3>
          <p class="carousel__author">{{ current.author }}</p>
          <p class="carousel__summary">{{ current.summary }}</p>
          <BaseButton :to="{ name: 'book', params: { id: current.id } }">Voir le livre</BaseButton>
        </div>
      </article>
    </Transition>

    <div class="carousel__controls">
      <button class="carousel__btn" type="button" aria-label="Livre précédent" @click="prev">‹</button>
      <span class="carousel__dots" aria-hidden="true">
        <span
          v-for="(item, i) in items"
          :key="item.id"
          class="carousel__dot"
          :class="{ 'is-active': i === index }"
        ></span>
      </span>
      <button class="carousel__btn" type="button" aria-label="Livre suivant" @click="next">›</button>
    </div>
    <p class="sr-only" aria-live="polite">Livre {{ index + 1 }} sur {{ items.length }}</p>
  </div>
</template>

<style scoped>
.carousel {
  padding: var(--space-6);
  border-radius: var(--radius-lg);
  background: var(--color-bg-deep);
  color: #fff;
}
.carousel__slide {
  display: grid;
  gap: var(--space-6);
  grid-template-columns: 1fr;
  min-height: 34rem; /* hauteur stable entre deux livres */
}
.carousel__cover {
  width: 100%;
  max-width: 15rem;
  height: auto;
  aspect-ratio: 2 / 3;
  object-fit: cover;
  justify-self: center;
  border-radius: var(--radius);
  box-shadow: 0 18px 40px -12px rgb(0 0 0 / 0.6);
}
.carousel__body {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);
}
.carousel__kicker {
  margin: 0;
  color: var(--color-accent);
  font-size: var(--fs-200);
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.carousel__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.5rem, 2vw + 1rem, 2.25rem);
}
.carousel__author {
  margin: 0;
  color: #cfe6dc;
}
.carousel__summary {
  margin: 0 0 var(--space-4);
  max-width: 34rem;
  color: #e9f2ee;
}
.carousel :deep(.btn--primary) {
  background: #fff;
  border-color: #fff;
  color: var(--color-bg-deep);
}
.carousel :deep(.btn--primary:hover) {
  background: var(--color-primary-soft);
}
.carousel__controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  margin-top: var(--space-6);
}
.carousel__btn {
  min-width: 2.75rem;
  min-height: 2.75rem;
  border: 2px solid #fff;
  border-radius: var(--radius-pill);
  background: transparent;
  color: #fff;
  font-size: var(--fs-600);
  line-height: 1;
  cursor: pointer;
}
.carousel__btn:hover {
  background: rgb(255 255 255 / 0.15);
}
.carousel :focus-visible {
  outline-color: #fff;
}
.carousel__dots {
  display: flex;
  gap: var(--space-2);
}
.carousel__dot {
  width: 0.6rem;
  height: 0.6rem;
  border-radius: 50%;
  background: rgb(255 255 255 / 0.35);
  transition: background 0.2s;
}
.carousel__dot.is-active {
  background: var(--color-accent);
}
@media (min-width: 40em) {
  .carousel {
    padding: var(--space-8);
  }
  .carousel__slide {
    grid-template-columns: 15rem 1fr;
    align-items: center;
    min-height: 22.5rem;
  }
}

.slide-enter-active,
.slide-leave-active {
  transition:
    opacity 0.3s ease,
    transform 0.3s ease;
}
.slide-enter-from {
  opacity: 0;
  transform: translateX(30px);
}
.slide-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}
</style>
