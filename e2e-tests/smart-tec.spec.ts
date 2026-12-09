import { test, expect } from '@playwright/test';

// Mocka a API do Gemini para testar o parser de JSON sem gastar cota real.
// Cobre os casos que já quebraram o app:
// 1) JSON puro (ideal)
// 2) Texto antes/depois do JSON (erro "character after JSON at position 70")
// 3) Bloco ```json ... ```
// 4) Primeiro bloco inválido seguido de um válido
// 5) Campos com nomes alternativos (items/description/price) e valor com vírgula

const FAKE_KEY = 'AIzaSyFakeKeyForTestsOnly1234567890';

function geminiResponse(text: string) {
  return {
    candidates: [
      {
        content: { parts: [{ text }] },
        finishReason: 'STOP',
      },
    ],
  };
}

async function setupMock(page: any, aiText: string) {
  await page.route('**/v1beta/models?key=*', async (route: any) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        models: [
          {
            name: 'models/gemini-2.5-flash',
            supportedGenerationMethods: ['generateContent'],
          },
        ],
      }),
    });
  });

  await page.route('**/v1beta/models/gemini-2.5-flash:generateContent*', async (route: any) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(geminiResponse(aiText)),
    });
  });

  await page.goto('/');
  const frame = page.frameLocator('iframe[title*="Smart Tec"]');
  await expect(frame.getByText('Calcular Automatico com IA')).toBeVisible({ timeout: 15000 });

  // Salva a chave fake direto no localStorage do iframe
  await frame.evaluate((key: string) => {
    localStorage.setItem('st_config', JSON.stringify({ apiKey: key }));
  }, FAKE_KEY);

  await frame.getByPlaceholder(/Instalar 1 chuveiro/).fill('1 tomada simples');
  await frame.getByRole('button', { name: /Calcular com IA/ }).click();
  return frame;
}

test('JSON puro: calcula e soma o total', async ({ page }) => {
  const frame = await setupMock(
    page,
    '{"itens":[{"descricao":"Tomada simples","quantidade":1,"valor_unitario":60}]}'
  );
  await expect(frame.getByText('Calculado com sucesso!')).toBeVisible({ timeout: 10000 });
  await expect(frame.getByText('R$ 60,00')).toBeVisible();
});

test('texto antes e depois do JSON não quebra (erro da captura)', async ({ page }) => {
  const frame = await setupMock(
    page,
    'Claro! Aqui está o cálculo:\n{"itens":[{"descricao":"Tomada simples","quantidade":1,"valor_unitario":60}]}\nEspero ter ajudado!'
  );
  await expect(frame.getByText('Calculado com sucesso!')).toBeVisible({ timeout: 10000 });
  await expect(frame.getByText('R$ 60,00')).toBeVisible();
});

test('bloco ```json é aceito', async ({ page }) => {
  const frame = await setupMock(
    page,
    '```json\n{"itens":[{"descricao":"Tomada simples","quantidade":2,"valor_unitario":60}]}\n```'
  );
  await expect(frame.getByText('Calculado com sucesso!')).toBeVisible({ timeout: 10000 });
  await expect(frame.getByText('R$ 120,00')).toBeVisible();
});

test('primeiro bloco inválido, segundo válido: usa o válido', async ({ page }) => {
  const frame = await setupMock(
    page,
    '{isso nao e json} {"itens":[{"descricao":"Tomada simples","quantidade":1,"valor_unitario":60}]}'
  );
  await expect(frame.getByText('Calculado com sucesso!')).toBeVisible({ timeout: 10000 });
  await expect(frame.getByText('R$ 60,00')).toBeVisible();
});

test('campos alternativos e valor com vírgula são normalizados', async ({ page }) => {
  const frame = await setupMock(
    page,
    '{"items":[{"description":"Tomada simples","quantity":1,"price":"60,00"}]}'
  );
  await expect(frame.getByText('Calculado com sucesso!')).toBeVisible({ timeout: 10000 });
  await expect(frame.getByText('R$ 60,00')).toBeVisible();
});

test('segundo cálculo ACRESCENTA aos itens (não substitui)', async ({ page }) => {
  // Primeiro cálculo: 1 tomada simples (R$60)
  const frame = await setupMock(
    page,
    '{"itens":[{"descricao":"Tomada simples","quantidade":1,"valor_unitario":60}]}'
  );
  await expect(frame.getByText('Calculado com sucesso!')).toBeVisible({ timeout: 10000 });
  await expect(frame.getByText('R$ 60,00')).toBeVisible();

  // Segundo cálculo: instalar 1 chuveiro (R$120) — deve SOMAR, total R$180
  await page.route('**/v1beta/models/gemini-2.5-flash:generateContent*', async (route: any) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(
        geminiResponse('{"itens":[{"descricao":"Instalacao de chuveiro","quantidade":1,"valor_unitario":120}]}')
      ),
    });
  });
  await frame.getByPlaceholder(/Instalar 1 chuveiro/).fill('instalar 1 chuveiro');
  await frame.getByRole('button', { name: /Calcular com IA/ }).click();

  await expect(frame.getByText(/acrescentado/)).toBeVisible({ timeout: 10000 });
  await expect(frame.getByText('R$ 180,00')).toBeVisible();
  // Os dois itens continuam na lista
  await expect(frame.locator('input[value="Tomada simples"]')).toBeVisible();
  await expect(frame.locator('input[value="Instalacao de chuveiro"]')).toBeVisible();
});

test('nome e valor são corrigidos para os oficiais da tabela', async ({ page }) => {
  // IA inventa nome com erro e valor errado — o app deve corrigir para a tabela
  const frame = await setupMock(
    page,
    '{"itens":[{"descricao":"Instar chuveiro","quantidade":1,"valor_unitario":60}]}'
  );
  await expect(frame.getByText(/acrescentado/)).toBeVisible({ timeout: 10000 });
  // Nome oficial da tabela e valor oficial (R$ 120), não os da IA
  await expect(frame.locator('input[value="Instalacao de chuveiro"]')).toBeVisible();
  await expect(frame.getByText('R$ 120,00')).toBeVisible();
});

test('item fora da tabela é descartado', async ({ page }) => {
  const frame = await setupMock(
    page,
    '{"itens":[{"descricao":"Servico inexistente xyz","quantidade":1,"valor_unitario":999}]}'
  );
  await expect(frame.getByText(/Nenhum item da tabela/)).toBeVisible({ timeout: 10000 });
  await expect(frame.getByText('R$ 0,00')).toBeVisible();
});

test('aba Config mostra campo da chave Gemini e botão testar', async ({ page }) => {
  await page.goto('/');
  const frame = page.frameLocator('iframe[title*="Smart Tec"]');
  await expect(frame.getByText('Calcular Automatico com IA')).toBeVisible({ timeout: 15000 });

  await frame.getByRole('button', { name: /Config/ }).click();
  await expect(frame.getByText(/Chave API Gemini/)).toBeVisible();
  await expect(frame.getByRole('button', { name: /Testar conexão/ })).toBeVisible();
});