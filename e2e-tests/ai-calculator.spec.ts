import { test, expect } from '@playwright/test';

test('user can enter a math expression in the AI calculator', async ({ page }) => {
  await page.goto('/');

  // The calculator heading should be visible
  await expect(page.getByRole('heading', { name: 'Calculador IA' })).toBeVisible();

  // Enter a math expression using the placeholder-targeted input
  await page.getByPlaceholder(/Ex: 15 \+ 23/).fill('10 + 5');

  // The value should be reflected in the input
  await expect(page.getByPlaceholder(/Ex: 15 \+ 23/)).toHaveValue('10 + 5');

  // The calculate button should be enabled when there is an expression
  await expect(page.getByRole('button', { name: /Calcular com IA/ })).toBeEnabled();

  // The API key warning should be visible
  await expect(page.getByText(/Chave de API não configurada/)).toBeVisible();
});