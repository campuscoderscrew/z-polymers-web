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
  await expect(form.getByRole('status')).toBeFocused();
  await expect(form.getByLabel(/^Name/)).toHaveValue('');
  expect(body).toMatchObject({ name: 'Ana', email: 'ana@example.com', interest: 'Gears' });
});

const failures = {
  'the service is down': { status: 500, json: {} },
  'the service answers 200 but says it failed': { status: 200, json: { success: false } },
};

for (const [reason, reply] of Object.entries(failures)) {
  test(`when ${reason}, the form keeps the answers and offers email instead`, async ({ page }) => {
    await page.route('**/test-form-service', (route) => route.fulfill(reply));
    const form = await fillAndSend(page);
    await expect(form.getByText("Your message didn't send.")).toBeVisible();
    await expect(form.getByText('Message sent.')).toHaveCount(0);
    await expect(form.getByRole('status')).toBeFocused();
    await expect(form.getByLabel(/^Name/)).toHaveValue('Ana');
    await expect(form.locator('pre')).toContainText('Name: Ana');
  });
}
