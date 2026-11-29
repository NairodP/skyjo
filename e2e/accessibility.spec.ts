import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const STORAGE_KEY = 'skyjo.game.v1';
const PLAYERS = [
  { id: 'p1', name: 'Léa' },
  { id: 'p2', name: 'Tom' },
];
const PLAYING_GAME = {
  players: PLAYERS,
  rounds: [{ number: 1, endedBy: 'p1', scores: { p1: 20, p2: 35 } }],
};
const FINISHED_GAME = {
  players: PLAYERS,
  rounds: [{ number: 1, endedBy: 'p1', scores: { p1: 50, p2: 120 } }],
};
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

const PAGES = [
  { name: 'accueil', path: '/' },
  { name: 'règles', path: '/regles' },
  { name: 'joueurs', path: '/joueurs' },
  { name: 'partie', path: '/partie', game: PLAYING_GAME },
  { name: 'classement', path: '/classement', game: FINISHED_GAME },
];

async function openPage(page: Page, path: string, game?: unknown): Promise<void> {
  if (game) {
    await page.goto('/');
    await page.evaluate(
      ([key, value]) => localStorage.setItem(key, value),
      [STORAGE_KEY, JSON.stringify(game)],
    );
  }
  await page.goto(path);
  await expect(page.locator('h1')).toBeVisible();
}

async function expectNoAxeViolations(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(
    results.violations.map(
      (violation) => `${violation.id} (${violation.impact}): ${violation.help}`,
    ),
  ).toEqual([]);
}

test.describe('Accessibilité WCAG 2.2 AA', () => {
  for (const { name, path, game } of PAGES) {
    test(`page ${name} sans violation`, async ({ page }) => {
      await openPage(page, path, game);
      await expectNoAxeViolations(page);
    });
  }

  test('dialogue des manches sans violation', async ({ page }) => {
    await openPage(page, '/partie', PLAYING_GAME);
    await page.getByRole('button', { name: 'Voir les manches et les totaux' }).click();
    await expect(page.getByRole('dialog', { name: 'Manches et totaux' })).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('dialogue de retour à l’accueil sans violation', async ({ page }) => {
    await openPage(page, '/partie', PLAYING_GAME);
    await page.getByRole('button', { name: "Retour à l'accueil" }).click();
    await expect(page.getByRole('dialog', { name: "Retour à l'accueil ?" })).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('le lien d’évitement envoie le focus vers le contenu', async ({ page }) => {
    await openPage(page, '/');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Aller au contenu' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#contenu')).toBeFocused();
  });
});

test.describe('Réflow à 320 px (zoom 400 %)', () => {
  test.use({ viewport: { width: 320, height: 568 } });

  for (const { name, path, game } of PAGES) {
    test(`page ${name} sans défilement horizontal`, async ({ page }) => {
      await openPage(page, path, game);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
