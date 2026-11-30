// src/utils/images.js — URL d'une photo Unsplash à la bonne taille
// Les photos viennent d'Unsplash (licence gratuite). Le CDN images.unsplash.com
// recadre et compresse l'image à la volée : on ne télécharge que la taille utile.

export function coverUrl(cover, width = 400) {
  if (!cover?.startsWith('https://images.unsplash.com/')) return cover
  const height = Math.round(width * 1.5) // format portrait 2:3
  return `${cover}?w=${width}&h=${height}&fit=crop&auto=format&q=70`
}

// srcset pour laisser le navigateur choisir 1x / 2x
export function coverSrcset(cover, width = 400) {
  if (!cover?.startsWith('https://images.unsplash.com/')) return undefined
  return `${coverUrl(cover, width)} 1x, ${coverUrl(cover, width * 2)} 2x`
}

// Si Unsplash ne répond pas (hors ligne…), on bascule sur la couverture locale
export function fallbackCover(event, book) {
  const img = event.target
  if (book.coverLocal && !img.dataset.fallback) {
    img.dataset.fallback = '1'
    img.removeAttribute('srcset')
    img.src = book.coverLocal
  }
}
