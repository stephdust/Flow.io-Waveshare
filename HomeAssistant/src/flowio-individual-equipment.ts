import {FlowioEquipmentCard,FlowioEquipmentCardEditor,normalizeEquipmentConfig} from './flowio-equipment-card';
import {normalizeConfig,idFor,type Hass} from './model';
import {html} from 'lit';
import {FlowioTileGridCard,normalizeTileGridConfig} from './tile-grid';
import {DEFINITIONS} from './entities';
const metrics={filtration:[['rpm_entity','Vitesse'],['flow_entity','Débit'],['pressure_entity','Pression']],heater:[['temperature_entity','Température']],robot:[],lighting:[],ph_pump:[['tank_entity','Cuve'],['volume_entity','Volume'],['quality_entity','Mesure pH']],filling:[['volume_entity','Volume']]} as const;
class EquipmentMeasurements extends FlowioTileGridCard {
 protected normalizeConfig(input:unknown){return normalizeTileGridConfig(input,'custom:flowio-equipment-measurements-view','Mesures');}
 protected tileIconAction(){return 'more-info';}
}
customElements.define('flowio-equipment-measurements-view',EquipmentMeasurements);
const equipment=[['filtration-pump','Pompe de filtration','filtration'],['heat-pump','Pompe à chaleur','heater'],['robot','Robot','robot'],['lighting','Éclairage','lighting'],['ph-pump','Pompe pH','ph_pump'],['filling','Remplissage','filling']] as const;
for(const [id,title,role] of equipment){
 const tag='flowio-'+id+'-card';
 const normalize=(input:unknown)=>{
  const config=normalizeEquipmentConfig(input,'custom:'+tag,title);
  if(config.entities.length>1)throw new Error('Choisir une seule entité.');
  const raw=input as Record<string,unknown>, extra:Record<string,string>={};
  for(const [key] of metrics[role]){
   const value=raw[key]??'';
   if(typeof value!=='string'||(value&&!/^sensor\.[a-z0-9_]+$/.test(value)))throw new Error('Capteur invalide : '+key);
   extra[key]=value;
  }
  if(role==='filtration'||role==='heater'){
   const value=raw.setpoint_entity??'';
   if(typeof value!=='string'||(value&&!/^(number|input_number)\.[a-z0-9_]+$/.test(value)))throw new Error('Entité de consigne invalide');
   extra.setpoint_entity=value;
  }
  const control=raw.control??true;
  if(typeof control!=='boolean')throw new Error('Autorisation de pilotage invalide');
  const command_entity=raw.command_entity??'';
  if(typeof command_entity!=='string'||(command_entity&&!/^(switch|light|fan|input_boolean)\.[a-z0-9_]+$/.test(command_entity)))throw new Error('Entité de commande invalide');
  return {...config,...extra,control,command_entity,columns:1};
 };
 class Card extends FlowioEquipmentCard {
  protected normalizeConfig(input:unknown){return normalize(input);}
  protected tileVariantKey(){const c=this.config as ReturnType<typeof normalize>|undefined;return JSON.stringify([c?.control,c?.command_entity]);}
  protected nativeTileConfig(entity:string,config:Record<string,unknown>){
   const c=this.config as ReturnType<typeof normalize>|undefined;
   const target=c?.command_entity||entity;
   return {...config,icon_tap_action:!c?.control?{action:'more-info'}:target===entity?{action:'toggle'}:{action:'perform-action',perform_action:'homeassistant.toggle',target:{entity_id:target}}};
  }
  private measures?:EquipmentMeasurements;
  private measuresKey='';
  render(){
   const base=super.render(),c=this.config as ReturnType<typeof normalize>|undefined;
   const entities=[...new Set(metrics[role].map(([key])=>(c as unknown as Record<string,string>|undefined)?.[key]).filter((id):id is string=>!!id))];
   const setpoint=(c as unknown as Record<string,string>|undefined)?.setpoint_entity;
   if(setpoint&&!entities.includes(setpoint))entities.push(setpoint);
   if(!entities.length)return base;
   if(!this.measures)this.measures=document.createElement('flowio-equipment-measurements-view') as EquipmentMeasurements;
   const key=JSON.stringify(entities);
   if(key!==this.measuresKey){this.measures.setConfig({entities,columns:1});this.measuresKey=key;}
   this.measures.hass=this.hass;
   return html`${base}${this.measures}`;
  }
  static getConfigElement(){return document.createElement(tag+'-editor');}
  static getStubConfig(hass?:Hass){
   const suffix=DEFINITIONS[role][1];
   const matches=Object.keys(hass?.states??{}).filter(entity=>entity===`switch.${suffix}`||(entity.startsWith('switch.')&&entity.endsWith(`_${suffix}`)));
   if(matches.length!==1)return normalize({});
   const entity=matches[0],prefix=entity.slice(7,-suffix.length).replace(/_$/,'');
   return normalize({entity_prefix:prefix,entities:[entity]});
  }
 }
 class Editor extends FlowioEquipmentCardEditor {
  protected editorHelp(){const target=idFor(normalizeConfig({entity_prefix:this.config?.entity_prefix}),role);return `Entité Flow.io correspondant à cette carte : ${target}. Une autre entité compatible peut être sélectionnée. ${super.editorHelp()}`;}
  protected extraSchema(){return [...super.extraSchema(),{name:'control',label:'Autoriser le pilotage (tuiles natives)',selector:{boolean:{}}},{name:'command_entity',label:'Entité de commande facultative (tuiles natives)',selector:{entity:{domain:['switch','light','fan','input_boolean']}}},...metrics[role].map(([name,label])=>({name,label,selector:{entity:{domain:'sensor'}}})),...((role==='filtration'||role==='heater')?[{name:'setpoint_entity',label:'Consigne facultative',selector:{entity:{domain:['number','input_number']}}}]:[])];}
  protected multipleEntities(){return false;}
  protected entityAllowed(id:string,_stem:string){return /^(switch|light|fan|input_boolean)\./.test(id);}
  protected normalizeConfig(input:unknown){return normalize(input);}
 }
 customElements.define(tag,Card);
 customElements.define(tag+'-editor',Editor);
 const registry=window as Window&{customCards?:Array<Record<string,unknown>>};
 (registry.customCards??=[]).push({type:tag,name:'Flow.io '+title,description:'Tuile native Home Assistant pour un équipement.',preview:true});
}
