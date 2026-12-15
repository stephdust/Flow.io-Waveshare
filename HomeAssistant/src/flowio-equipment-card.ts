import {html} from 'lit';
import {FlowioPoolCard} from './flowio-pool-card';
import {normalizeConfig,idFor,DISPLAY_OPTIONS,type PoolConfig,type Hass} from './model';
import {treatmentFromFirmware} from './modes-model';
import { FlowioTileGridCard, FlowioTileGridEditor, normalizeTileGridConfig, type TileGridConfig } from './tile-grid';
import { equipmentForced, forcedLabel } from './override-model';

export type EquipmentConfig=TileGridConfig & {presentation:'tiles'|'controls'};
export function normalizeEquipmentConfig(input: unknown,type='custom:flowio-equipment-card',title='Équipements'): EquipmentConfig {
  const base=normalizeTileGridConfig(input,type,title);
  const presentation=(input as Record<string,unknown>).presentation??'tiles';
  if(presentation!=='tiles'&&presentation!=='controls')throw new Error('Présentation invalide');
  return {...base,presentation};
}
class EquipmentControls extends FlowioPoolCard {
  protected renderCard(c:PoolConfig,_h:Hass){
    return html`<ha-card class=fio-card><div class=body>${this.error?html`<p class=warning role=alert>${this.error}</p>`:null}<section class=operations-pane><section class=equipment-pane>${this.heading('mdi:tune-variant',c.title)}<div class=equipment-grid>${c.display.equipment.map(role=>this.control(role))}</div></section></section></div></ha-card>`;
  }
}
customElements.define('flowio-equipment-controls-view',EquipmentControls);


export class FlowioEquipmentCard extends FlowioTileGridCard {
  protected normalizeConfig(input: unknown): TileGridConfig { return normalizeEquipmentConfig(input); }
  protected tileEntities(c:TileGridConfig):string[]{
    const pool=normalizeConfig({title:c.title,entity_prefix:c.entity_prefix});
    const pump=idFor(pool,'disinfection_pump'),swg=idFor(pool,'electrolyzer');
    const treatment=this.hass?treatmentFromFirmware(this.hass,c.entity_prefix):undefined;
    const target=treatment==='electrolyzer'?swg:treatment==='chlorine_bromine'||treatment==='oxygen'?pump:undefined;
    return [...new Set(c.entities.flatMap(id=>id===pump||id===swg?(target?[target]:[]):[id]))];
  }
  private controls?:EquipmentControls;
  private controlsConfigKey?:string;
  protected async syncTiles(){if((this.config as EquipmentConfig|undefined)?.presentation!=='controls')await super.syncTiles();}
  render(){
    const c=this.config as EquipmentConfig|undefined,h=this.hass;
    if(!c||!h||c.presentation==='tiles')return super.render();
    const pool=normalizeConfig({title:c.title,entity_prefix:c.entity_prefix});
    const treatment=treatmentFromFirmware(h,c.entity_prefix);
    const selected=(role:typeof DISPLAY_OPTIONS.equipment[number],entity:string)=>role==='disinfection_pump'?[idFor(pool,'disinfection_pump'),idFor(pool,'electrolyzer')].includes(entity):idFor(pool,role)===entity;
    const roles=[...new Set(c.entities.flatMap(entity=>DISPLAY_OPTIONS.equipment.filter(role=>selected(role,entity))))];
    if(!this.controls)this.controls=document.createElement('flowio-equipment-controls-view') as EquipmentControls;
    const key=JSON.stringify([c,roles,treatment]);
    if(this.controlsConfigKey!==key){
      this.controls.setConfig({...pool,display:{...pool.display,equipment:roles}});
      this.controlsConfigKey=key;
    }
    this.controls.hass=h;
    return html`${this.controls}${c.entities.some(id=>!roles.some(role=>selected(role,id)))?html`<p class=message>Les autres entités restent accessibles dans la présentation Tuiles natives.</p>`:null}`;
  }
  protected tileForcedLabel(entity: string): string | undefined {
    return equipmentForced(this.hass, entity) ? forcedLabel(this.hass) : undefined;
  }
  static getConfigElement() { return document.createElement('flowio-equipment-card-editor'); }
  static getStubConfig(): TileGridConfig { return normalizeEquipmentConfig({}); }
}

export class FlowioEquipmentCardEditor extends FlowioTileGridEditor {
  protected extraSchema(){return [{name:'presentation',label:'Présentation',selector:{select:{options:[{value:'tiles',label:'Tuiles natives'},{value:'controls',label:'Commandes et confirmations'}]}}}];}
  protected normalizeConfig(input: unknown): TileGridConfig { return normalizeEquipmentConfig(input); }
}

if (!customElements.get('flowio-equipment-card')) customElements.define('flowio-equipment-card', FlowioEquipmentCard);
if (!customElements.get('flowio-equipment-card-editor')) customElements.define('flowio-equipment-card-editor', FlowioEquipmentCardEditor);
const registry = window as Window & { customCards?: Array<Record<string, unknown>> };
registry.customCards ??= [];
if (!registry.customCards.some(card => card.type === 'flowio-equipment-card')) {
  registry.customCards.push({ type: 'flowio-equipment-card', name: 'Flow.io Équipements', description: 'Grille de tuiles pour les équipements.', preview: true });
}
