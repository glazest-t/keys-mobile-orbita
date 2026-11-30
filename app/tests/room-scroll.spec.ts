import { expect, test } from '@playwright/test';

test('wheel scroll moves the room list vertically and the rate carousel horizontally', async ({ page }) => {
  await page.goto('/?catalogue=booking-rooms&variant=november&text=edited#booking-flow');
  const list = page.locator('[data-flow-current="true"] .rooms-filtered-scroll > .mobile-scroll');
  const photos = list.getByRole('region', { name: /^Фотографии:/ }).first();
  const rates = list.getByRole('region', { name: /^Тарифы:/ }).first();
  const listOffset = () => list.evaluate(element => element.scrollTop);
  const rateOffset = () => rates.evaluate(element => element.scrollLeft);

  await photos.hover();
  const beforePhotos = await listOffset();
  await page.mouse.wheel(0, 200);
  await expect.poll(listOffset).toBeGreaterThan(beforePhotos);

  await rates.hover();
  const beforeRates = await listOffset();
  await page.mouse.wheel(160, 0);
  await expect.poll(rateOffset).toBeGreaterThan(0);
  expect(await listOffset()).toBe(beforeRates);

  await page.mouse.wheel(0, 200);
  await expect.poll(listOffset).toBeGreaterThan(beforeRates);
});
