import { FlowioTileGridCard, FlowioTileGridEditor, normalizeTileGridConfig, type TileGridConfig } from './tile-grid';
import { equipmentForced, forcedLabel } from './override-model';
import type { Hass } from './model';

interface Definition { id:string; title:string; description:string; domains:string[]; control?:boolean; match?:RegExp }
const definitions:Definition[]=[
 {id:'schedule-control',title:'Programmation',description:'Horaires et programmations modifiables via les entités HA disponibles.',domains:['schedule','time','input_datetime','datetime','select','number'],control:true},
 {id:'digital-inputs',title:'Entrées numériques',description:'États des entrées binaires.',domains:['binary_sensor']},
 {id:'digital-outputs',title:'Sorties numériques',description:'Commande des sorties sélectionnées.',domains:['switch','light','fan','input_boolean'],control:true},
 {id:'setpoints',title:'Consignes',description:'Réglage des consignes exposées par HA.',domains:['number','input_number','select','input_select','climate'],control:true},
 {id:'weather',title:'Météo',description:'Conditions météo et capteurs extérieurs.',domains:['weather','sensor']},
 {id:'maintenance',title:'Maintenance',description:'Échéances, compteurs et rappels déjà configurés dans HA.',domains:['sensor','binary_sensor','calendar','todo','input_datetime']},
 {id:'connectivity',title:'Connectivité',description:'États réseau et communications exposés par HA.',domains:['sensor','binary_sensor','device_tracker']},
 {id:'updates',title:'Mises à jour',description:'Versions et entités de mise à jour disponibles.',domains:['update','sensor','binary_sensor']}
];
function allowed(d:Definition,id:string){return d.domains.includes(id.split('.')[0]);}
function normalize(d:Definition,input:unknown):TileGridConfig {
 const cfg=normalizeTileGridConfig(input,'custom:flowio-'+d.id+'-card',d.title);
 if(cfg.entities.some(id=>!allowed(d,id)))throw new Error('Domaine d’entité non pris en charge');
 return cfg;
}
const registry=window as Window & {customCards?:Array<Record<string,unknown>>};
registry.customCards??=[];
for(const d of definitions){
 const tag='flowio-'+d.id+'-card';
 class Card extends FlowioTileGridCard {
  protected normalizeConfig(input:unknown){return normalize(d,input);}
  static getConfigElement(){return document.createElement(tag+'-editor');}
  static getStubConfig(_hass?:Hass){return normalize(d,{});}
  protected tileForcedLabel(id:string){return d.id==='digital-outputs'&&equipmentForced(this.hass,id)?forcedLabel(this.hass):undefined;}
  protected tileOptions(id:string):Record<string,unknown>{
   const domain=id.split('.')[0];
   const toggle=d.control&&['switch','light','fan','input_boolean'].includes(domain);
   // All other commands are handled by HA's native more-info dialog, including validation and update confirmation.
   return {icon_tap_action:{action:toggle?'toggle':'more-info'},tap_action:{action:'more-info'}};
  }
 }
 class Editor extends FlowioTileGridEditor {
  protected normalizeConfig(input:unknown){return normalize(d,input);}
  protected entityAllowed(id:string,stem:string){return allowed(d,id)&&id.split('.')[1]?.startsWith(stem);}
 }
 if(!customElements.get(tag))customElements.define(tag,Card);
 if(!customElements.get(tag+'-editor'))customElements.define(tag+'-editor',Editor);
 if(!registry.customCards.some(card=>card.type===tag))registry.customCards.push({type:tag,name:'Flow.io '+d.title,description:d.description,preview:true});
}
