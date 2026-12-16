import { test, expect } from '@playwright/test';

const ids = [
  'header','filtration','treatment','equipment','modes','probes','alarms','status',
  'override','graph','history','state-history','actuator','alarm-detail',
  'water-quality','pressure','temperatures','chemical-tanks','daily-timing','telemetry',
  'diagnostics','system-information','filtration-pump','heat-pump','robot','lighting',
  'ph-pump','filling','schedule-control','digital-inputs','digital-outputs','setpoints',
  'weather','maintenance','water-meter','energy-meter','consumption-statistics','updates'
].map(id => 'flowio-' + id + '-card');

test('catalogue exact : 38 cartes uniques et éditeurs enregistrés', async ({ page }) => {
  await page.goto('/demo/');
  await page.waitForFunction(() => !!customElements.get('flowio-updates-card'));
  const actual = await page.evaluate(() => {
    const cards = (window as Window & { customCards?: { type: string }[] }).customCards ?? [];
    return cards.filter(card => card.type.startsWith('flowio-')).map(card => ({
      type: card.type,
      card: !!customElements.get(card.type),
      editor: !!customElements.get(card.type + '-editor')
    }));
  });
  expect(actual.map(card => card.type).sort()).toEqual([...ids].sort());
  expect(actual.every(card => card.card && card.editor)).toBe(true);
  const obsolete = await page.evaluate(() => ['pool','probe','anim','equipment-controls','treatment-modes','disinfection-pump','electrolyzer','connectivity'].filter(id => customElements.get('flowio-' + id + '-card')));
  expect(obsolete).toEqual([]);
});
