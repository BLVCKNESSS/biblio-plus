import { useFavoritesStore } from '@/stores/favorites'
import { useToastsStore } from '@/stores/toasts'

// Ajoute/retire un favori et affiche une notification de confirmation
export function useFavoriteToggle() {
  const favorites = useFavoritesStore()
  const toasts = useToastsStore()
  return function toggleFavorite(id) {
    const added = !favorites.has(id)
    favorites.toggle(id)
    toasts.show(added ? 'Ajouté à vos favoris' : 'Retiré de vos favoris')
  }
}
