import {FlowioTileGridCard,FlowioTileGridEditor,normalizeTileGridConfig} from './tile-grid';
import {equipmentForced,forcedLabel} from './override-model';
const definitions=[
 ['schedule-control','Programmation modifiable',['schedule','time','input_datetime','select','number','sensor','button']],
 ['digital-inputs','Entrées numériques',['binary_sensor']],
 ['digital-outputs','Sorties numériques',['switch','light','fan','input_boolean']],
 ['setpoints','Consignes',['number','input_number','select','input_select','climate']],
 ['weather','Météo',['weather','sensor']],
 ['maintenance','Maintenance',['sensor','binary_sensor','calendar','todo','input_datetime','button']],
 ['water-meter','Compteur eau',['sensor']],
 ['energy-meter','Compteur énergie',['sensor']],
 ['consumption-statistics','Statistiques de consommation',['sensor']],
 ['updates','Mises à jour',['update','sensor','binary_sensor']]
] as const;
for(const [id,title,domains] of definitions){
 const tag='flowio-'+id+'-card';
 const allowed=(entity:string)=>(domains as readonly string[]).includes(entity.split('.')[0]);
 const normalize=(input:unknown)=>{
  const config=normalizeTileGridConfig(input,'custom:'+tag,title);
  if(config.entities.some(entity=>!allowed(entity)))throw new Error('Type d’entité incompatible.');
  if(id==='consumption-statistics'){
   const period=(input as Record<string,unknown>).period??'day';
   if(!['day','week','month','year','existing'].includes(String(period)))throw new Error('Période invalide');
   return {...config,period:String(period)};
  }
  return config;
 };
 class Card extends FlowioTileGridCard {
  protected normalizeConfig(input:unknown){return normalize(input);}
  protected tileVariantKey(){return id==='consumption-statistics'?String((this.config as {period?:string}|undefined)?.period??'day'):super.tileVariantKey();}
  protected nativeTileConfig(entity:string,config:Record<string,unknown>){
   const period=this.tileVariantKey();
   if(id!=='consumption-statistics'||period==='existing')return config;
   return {type:'statistic',entity,stat_type:'change',period:{calendar:{period}},...(config.name?{name:config.name}:{})};
  }
  protected tileIconAction(){return id==='digital-outputs'?'toggle':'more-info';}
  protected tileForcedLabel(entity:string){return id==='digital-outputs'&&equipmentForced(this.hass,entity)?forcedLabel(this.hass):undefined;}
  static getConfigElement(){return document.createElement(tag+'-editor');}
  static getStubConfig(){return normalize({});}
 }
 class Editor extends FlowioTileGridEditor {
  protected normalizeConfig(input:unknown){return normalize(input);}
  protected extraSchema(){return id==='consumption-statistics'?[{name:'period',selector:{select:{mode:'dropdown',options:[{value:'day',label:'Jour'},{value:'week',label:'Semaine'},{value:'month',label:'Mois'},{value:'year',label:'Année'},{value:'existing',label:'Capteurs de périodes existants'}]}}}]:super.extraSchema();}
  protected entityAllowed(entity:string,_stem:string){return allowed(entity);}
  protected editorHelp(){return id==='digital-outputs'?super.editorHelp():id==='updates'?'Versions et entités de mise à jour réellement disponibles dans Home Assistant ; aucune commande OTA Flow.io ajoutée.':id==='schedule-control'?'Sélectionner les horaires calculés, les paramètres horaires modifiables et le bouton de recalcul disponibles. Ouvrir les détails pour agir.':id==='water-meter'?'Sélectionner le total converti et le débit du compteur si disponibles, ou les impulsions brutes. Les unités de Home Assistant sont conservées.':id==='energy-meter'?'Sélectionner les capteurs de puissance, tension, courant ou énergie cumulée réellement disponibles. Aucune conversion automatique en kWh.':id==='consumption-statistics'?'Sélectionner les compteurs cumulés compatibles avec les statistiques HA, ou les capteurs de périodes existants. Home Assistant calcule les variations ; Flow.io ne recalcule rien.':'Tuiles natives : ouvrir les détails de l’entité pour consulter ou modifier les valeurs disponibles.';}
 }
 if(!customElements.get(tag))customElements.define(tag,Card);
 if(!customElements.get(tag+'-editor'))customElements.define(tag+'-editor',Editor);
 const registry=window as Window&{customCards?:Array<Record<string,unknown>>};
 registry.customCards??=[];
 if(!registry.customCards.some(card=>card.type===tag))registry.customCards.push({type:tag,name:'Flow.io '+title,description:'Tuiles natives Home Assistant.',preview:true});
}
