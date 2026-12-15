import {html,nothing} from 'lit';
import './flowio-modes';
import {MODE_ITEMS,modeId,visibleModes,treatmentFromFirmware} from './modes-model';
import { FlowioTileGridCard, FlowioTileGridEditor, normalizeTileGridConfig, type TileGridConfig } from './tile-grid';

type ModesConfig=TileGridConfig & {presentation:'tiles'|'strategy'};
export function normalizeModesConfig(input: unknown): ModesConfig {
  const base=normalizeTileGridConfig(input, 'custom:flowio-modes-card', 'Modes');
  const presentation=(input as Record<string,unknown>).presentation??'tiles';
  if(presentation!=='tiles'&&presentation!=='strategy')throw new Error('Présentation invalide');
  return {...base,presentation};
}

class FlowioModesCard extends FlowioTileGridCard {
  protected normalizeConfig(input: unknown): TileGridConfig { return normalizeModesConfig(input); }
  protected tileIconAction(entity:string){return entity.startsWith('switch.')?'toggle':'more-info';}
  protected async syncTiles(){if((this.config as ModesConfig|undefined)?.presentation!=='strategy')await super.syncTiles();}
  render(){
    const c=this.config as ModesConfig|undefined;
    if(!c||!this.hass||c.presentation==='tiles')return super.render();
    const items=visibleModes(MODE_ITEMS.filter(mode=>c.entities.includes(modeId(c.entity_prefix,mode))),['filtration','ph_pump','disinfection_pump','heater'],treatmentFromFirmware(this.hass,c.entity_prefix));
    return html`<ha-card><div class=body><h3 class=title>${c.title}</h3>${items.length?html`<flowio-modes .hass=${this.hass} .prefix=${c.entity_prefix} .items=${items} .first=${true}></flowio-modes>`:html`<p class=message>Choisir les modes Flow.io dans l’éditeur.</p>`}${c.entities.some(id=>!MODE_ITEMS.some(mode=>modeId(c.entity_prefix,mode)===id))?html`<p class=message>Les entités complémentaires restent disponibles dans la présentation Tuiles natives.</p>`:nothing}</div></ha-card>`;
  }
  static getConfigElement() { return document.createElement('flowio-modes-card-editor'); }
  static getStubConfig(): TileGridConfig { return normalizeModesConfig({}); }
}

class FlowioModesCardEditor extends FlowioTileGridEditor {
  protected entityAllowed(id:string,stem:string){return id.startsWith(`switch.${stem}`)||id.startsWith(`select.${stem}`);}
  protected extraSchema(){return [{name:'presentation',label:'Présentation',selector:{select:{options:[{value:'tiles',label:'Tuiles natives'},{value:'strategy',label:'Commandes et confirmations'}]}}}];}
  protected editorHelp(){return 'Choisir les modes Flow.io et les entités complémentaires. Choisir la présentation : tuiles natives ou commandes originales avec confirmations.';}
  protected normalizeConfig(input: unknown): TileGridConfig { return normalizeModesConfig(input); }
}

if (!customElements.get('flowio-modes-card')) customElements.define('flowio-modes-card', FlowioModesCard);
if (!customElements.get('flowio-modes-card-editor')) customElements.define('flowio-modes-card-editor', FlowioModesCardEditor);
const registry = window as Window & { customCards?: Array<Record<string, unknown>> };
registry.customCards ??= [];
if (!registry.customCards.some(card => card.type === 'flowio-modes-card')) {
  registry.customCards.push({ type: 'flowio-modes-card', name: 'Flow.io Modes', description: 'Grille de tuiles pour les modes.', preview: true });
}
