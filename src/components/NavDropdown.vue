<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const open = ref(false)
const route = useRoute()
let hoverAt = 0 // moment où le survol a ouvert le menu

// Le survol ne concerne que la souris ; au toucher et au clavier, on passe par le clic
const hoverOpen = (e) => {
  if (e.pointerType === 'mouse') {
    open.value = true
    hoverAt = Date.now()
  }
}
const hoverClose = (e) => {
  if (e.pointerType === 'mouse') open.value = false
}
// Un clic juste après l'ouverture au survol ne doit pas refermer le menu aussitôt
function toggle() {
  if (open.value && Date.now() - hoverAt < 600) return
  open.value = !open.value
}

watch(
  () => route.fullPath,
  () => (open.value = false),
)
</script>

<template>
  <li
    class="nav-dropdown"
    @pointerenter="hoverOpen"
    @pointerleave="hoverClose"
    @keydown.esc="open = false"
  >
    <button
      class="nav-dropdown__btn"
      type="button"
      aria-haspopup="true"
      aria-controls="services-menu"
      :aria-expanded="open"
      @click="toggle"
    >
      Services <span aria-hidden="true">▾</span>
    </button>
    <Transition name="fade">
      <ul v-if="open" id="services-menu" class="nav-dropdown__submenu">
        <li><RouterLink to="/catalogue">Rechercher un livre</RouterLink></li>
        <li><RouterLink to="/reservations">Mes réservations</RouterLink></li>
        <li><RouterLink to="/favoris">Mes favoris</RouterLink></li>
        <li><RouterLink to="/contact">Nous contacter</RouterLink></li>
      </ul>
    </Transition>
  </li>
</template>

<style scoped>
.nav-dropdown {
  position: relative;
}
.nav-dropdown__btn {
  min-height: 2.75rem;
  padding: var(--space-2) 0;
  border: 0;
  border-bottom: 2px solid transparent;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.nav-dropdown__btn:hover {
  border-bottom-color: currentColor;
}
/* Mobile : le sous-menu s'insère dans le menu, sans flotter */
.nav-dropdown__submenu {
  margin: 0;
  padding: 0 0 0 var(--space-4);
  list-style: none;
}
.nav-dropdown__submenu a {
  display: flex;
  align-items: center;
  min-height: 2.75rem;
  color: inherit;
  text-decoration: none;
}

/* Ordinateur : sous-menu flottant sous le bouton, aligné à droite */
@media (min-width: 64em) {
  .nav-dropdown__submenu {
    position: absolute;
    top: 100%;
    right: 0;
    z-index: 20;
    min-width: 13rem;
    padding: var(--space-2);
    background: var(--color-surface);
    border-radius: var(--radius);
    box-shadow: var(--shadow-lg);
  }
  .nav-dropdown__submenu a {
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-sm);
    color: var(--color-text);
  }
  .nav-dropdown__submenu a:hover {
    background: var(--color-primary-soft);
  }
  .nav-dropdown__submenu :focus-visible {
    outline-color: var(--color-focus);
  }
}
</style>
