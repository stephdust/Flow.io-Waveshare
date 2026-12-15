import {FlowioEquipmentCard,FlowioEquipmentCardEditor} from './flowio-equipment-card';
import {normalizeTileGridConfig} from './tile-grid';
const equipment=[['filtration-pump','Pompe de filtration'],['heat-pump','Pompe à chaleur'],['robot','Robot'],['lighting','Éclairage'],['ph-pump','Pompe pH'],['disinfection-pump','Pompe désinfectant'],['electrolyzer','Électrolyseur'],['filling','Remplissage']] as const;
for(const [id,title] of equipment){
 const tag='flowio-'+id+'-card';
 const normalize=(input:unknown)=>{
  const config=normalizeTileGridConfig(input,'custom:'+tag,title);
  if(config.entities.length>1)throw new Error('Choisir une seule entité.');
  return {...config,columns:1};
 };
 class Card extends FlowioEquipmentCard {
  protected normalizeConfig(input:unknown){return normalize(input);}
  static getConfigElement(){return document.createElement(tag+'-editor');}
  static getStubConfig(){return normalize({});}
 }
 class Editor extends FlowioEquipmentCardEditor {
  protected multipleEntities(){return false;}
  protected entityAllowed(id:string,_stem:string){return /^(switch|light|fan|input_boolean)\./.test(id);}
  protected normalizeConfig(input:unknown){return normalize(input);}
 }
 customElements.define(tag,Card);
 customElements.define(tag+'-editor',Editor);
 const registry=window as Window&{customCards?:Array<Record<string,unknown>>};
 (registry.customCards??=[]).push({type:tag,name:'Flow.io '+title,description:'Tuile native Home Assistant pour un équipement.',preview:true});
}
