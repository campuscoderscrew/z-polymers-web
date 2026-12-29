import { expect, test, type Page } from '@playwright/test';

test.use({ baseURL: 'http://localhost:4398' });

async function fillAndSend(page: Page) {
  await page.goto('/contact');
  const form = page.getByRole('form', { name: 'Contact Z-Polymers' });
  await form.getByLabel(/^Name/).fill('Ana');
  await form.getByLabel(/^Job title/).fill('Engineer');
  await form.getByLabel(/^Email/).fill('ana@example.com');
  await form.getByLabel(/^Application or area/).fill('Gears');
  await form.getByRole('button', { name: 'Send message' }).click();
  return form;
}

test('a message is sent from the page and confirmed there', async ({ page }) => {
  let body: Record<string, unknown> = {};
  await page.route('**/test-form-service', (route) => {
    body = route.request().postDataJSON();
    return route.fulfill({ json: { ok: true } });
  });
  const form = await fillAndSend(page);
  await expect(form.getByText('Message sent.')).toBeVisible();
  await expect(form.getByLabel(/^Name/)).toHaveValue('');
  expect(body).toMatchObject({ name: 'Ana', email: 'ana@example.com', interest: 'Gears' });
});

test('a failed message keeps the answers and offers email instead', async ({ page }) => {
  await page.route('**/test-form-service', (route) => route.fulfill({ status: 500, json: {} }));
  const form = await fillAndSend(page);
  await expect(form.getByText("Your message didn't send.")).toBeVisible();
  await expect(form.getByLabel(/^Name/)).toHaveValue('Ana');
  await expect(form.locator('pre')).toContainText('Name: Ana');
});
