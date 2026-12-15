import { FlowioTileGridCard, FlowioTileGridEditor, normalizeTileGridConfig, type TileGridConfig } from './tile-grid';

export function normalizeModesConfig(input: unknown): TileGridConfig {
  return normalizeTileGridConfig(input, 'custom:flowio-operating-modes-card', 'Modes');
}

class FlowioModesCard extends FlowioTileGridCard {
  protected normalizeConfig(input: unknown): TileGridConfig { return normalizeModesConfig(input); }
  static getConfigElement() { return document.createElement('flowio-operating-modes-card-editor'); }
  static getStubConfig(): TileGridConfig { return normalizeModesConfig({}); }
}

class FlowioModesCardEditor extends FlowioTileGridEditor {
  protected normalizeConfig(input: unknown): TileGridConfig { return normalizeModesConfig(input); }
}

if (!customElements.get('flowio-operating-modes-card')) customElements.define('flowio-operating-modes-card', FlowioModesCard);
if (!customElements.get('flowio-operating-modes-card-editor')) customElements.define('flowio-operating-modes-card-editor', FlowioModesCardEditor);
// Normalize the public card type without changing the historical model contract.
const registry = window as Window & { customCards?: Array<Record<string, unknown>> };
registry.customCards ??= [];
if (!registry.customCards.some(card => card.type === 'flowio-operating-modes-card')) {
  registry.customCards.push({ type: 'flowio-operating-modes-card', name: 'Flow.io Modes de fonctionnement', description: 'Grille de tuiles pour les modes.', preview: true });
}
