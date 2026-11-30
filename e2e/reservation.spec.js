import { test, expect } from '@playwright/test'

test('réserver un livre puis annuler depuis « Mes réservations »', async ({ page }) => {
  await page.goto('/livres/1')
  await expect(page.getByRole('heading', { level: 1, name: 'Le Petit Prince' })).toBeVisible()
  await page.getByRole('button', { name: 'Réserver' }).click()

  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Nom').fill('Tayouo Yan')
  await dialog.getByLabel('E-mail').fill('yan@iuc.cm')
  const d = new Date(Date.now() + 2 * 86400000)
  const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  await dialog.getByLabel(/Date de retrait/).fill(iso)
  await dialog.getByRole('button', { name: 'Confirmer la réservation' }).click()

  await expect(page.getByRole('status').filter({ hasText: 'est réservé' })).toBeVisible()
  await expect(page.getByText('Réservé par vous').first()).toBeVisible()

  await page.goto('/reservations')
  await expect(page.getByRole('heading', { level: 2, name: 'Le Petit Prince' })).toBeVisible()
  await page.getByRole('button', { name: /Annuler la réservation de Le Petit Prince/ }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Oui, annuler' }).click()
  await expect(page.getByText("Vous n'avez aucune réservation en cours.")).toBeVisible()
})

test('un livre emprunté ne peut pas être réservé', async ({ page }) => {
  await page.goto('/livres/2')
  await expect(page.getByRole('button', { name: 'Réserver' })).toBeDisabled()
})

test('filtre « Disponibles uniquement » du catalogue', async ({ page }) => {
  await page.goto('/catalogue')
  await expect(page.getByText('12 livres')).toBeVisible()
  await page.getByLabel('Disponibles uniquement').check()
  await expect(page.getByText('8 livres')).toBeVisible()
})
