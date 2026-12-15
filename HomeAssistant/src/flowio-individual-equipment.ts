import {FlowioEquipmentCard,FlowioEquipmentCardEditor,normalizeEquipmentConfig} from './flowio-equipment-card';
import {normalizeConfig,idFor,type Hass} from './model';
import {DEFINITIONS} from './entities';
const equipment=[['filtration-pump','Pompe de filtration','filtration'],['heat-pump','Pompe à chaleur','heater'],['robot','Robot','robot'],['lighting','Éclairage','lighting'],['ph-pump','Pompe pH','ph_pump'],['filling','Remplissage','filling']] as const;
for(const [id,title,role] of equipment){
 const tag='flowio-'+id+'-card';
 const normalize=(input:unknown)=>{
  const config=normalizeEquipmentConfig(input,'custom:'+tag,title);
  if(config.entities.length>1)throw new Error('Choisir une seule entité.');
  return {...config,columns:1};
 };
 class Card extends FlowioEquipmentCard {
  protected normalizeConfig(input:unknown){return normalize(input);}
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
  protected multipleEntities(){return false;}
  protected entityAllowed(id:string,_stem:string){return /^(switch|light|fan|input_boolean)\./.test(id);}
  protected normalizeConfig(input:unknown){return normalize(input);}
 }
 customElements.define(tag,Card);
 customElements.define(tag+'-editor',Editor);
 const registry=window as Window&{customCards?:Array<Record<string,unknown>>};
 (registry.customCards??=[]).push({type:tag,name:'Flow.io '+title,description:'Tuile native Home Assistant pour un équipement.',preview:true});
}
