import {html} from 'lit';
import './flowio-modes';
import {MODE_ITEMS,modeId,visibleModes,treatmentFromFirmware} from './modes-model';
import { FlowioTileGridCard, FlowioTileGridEditor, normalizeTileGridConfig, type TileGridConfig } from './tile-grid';

export function normalizeModesConfig(input: unknown): TileGridConfig {
  return normalizeTileGridConfig(input, 'custom:flowio-modes-card', 'Modes');
}

class FlowioModesCard extends FlowioTileGridCard {
  protected normalizeConfig(input: unknown): TileGridConfig { return normalizeModesConfig(input); }
  protected tileIconAction(entity:string){return MODE_ITEMS.some(mode=>modeId(this.config?.entity_prefix??'',mode)===entity)?'more-info':'toggle';}
  render(){const c=this.config;return html`${super.render()}${c&&this.hass?html`<ha-card><div class=body><flowio-modes .hass=${this.hass} .prefix=${c.entity_prefix} .items=${visibleModes(MODE_ITEMS.filter(mode=>c.entities.includes(modeId(c.entity_prefix,mode))),['filtration','ph_pump','disinfection_pump','heater'],treatmentFromFirmware(this.hass,c.entity_prefix))} .first=${true}></flowio-modes></div></ha-card>`:null}`;}
  static getConfigElement() { return document.createElement('flowio-modes-card-editor'); }
  static getStubConfig(): TileGridConfig { return normalizeModesConfig({entities:MODE_ITEMS.map(mode=>modeId('fio',mode))}); }
}

class FlowioModesCardEditor extends FlowioTileGridEditor {
  protected entityAllowed(id:string,stem:string){return id.startsWith(`switch.${stem}`)||id.startsWith(`select.${stem}`);}
  protected editorHelp(){return 'Choisir les modes Flow.io et les entités complémentaires. Les modes Flow.io utilisent les commandes sécurisées dédiées.';}
  protected normalizeConfig(input: unknown): TileGridConfig { return normalizeModesConfig(input); }
}

if (!customElements.get('flowio-modes-card')) customElements.define('flowio-modes-card', FlowioModesCard);
if (!customElements.get('flowio-modes-card-editor')) customElements.define('flowio-modes-card-editor', FlowioModesCardEditor);
const registry = window as Window & { customCards?: Array<Record<string, unknown>> };
registry.customCards ??= [];
if (!registry.customCards.some(card => card.type === 'flowio-modes-card')) {
  registry.customCards.push({ type: 'flowio-modes-card', name: 'Flow.io Modes', description: 'Grille de tuiles pour les modes.', preview: true });
}
