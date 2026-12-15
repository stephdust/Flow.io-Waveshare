import {html,nothing} from 'lit';
import {FlowioPoolCard,FlowioPoolCardEditor} from './flowio-pool-card';
import {normalizeConfig,DISPLAY_OPTIONS,configuredOperations,inlineOperations,type PoolConfig,type Hass} from './model';
const sections=[
 {id:'water-quality',title:'Qualité de l’eau',measurements:['ph','orp'],injections:['ph_injected','disinfection_injected'],setpoints:['ph_setpoint','orp_setpoint']},
 {id:'pressure',title:'Pression',measurements:['pressure']},
 {id:'temperatures',title:'Températures',measurements:['water_temperature','air_temperature']},
 {id:'chemical-tanks',title:'Cuves de traitement',measurements:[],tanks:['ph_tank','ph_tank_percent','disinfection_tank','disinfection_tank_percent'],operations:['refill_ph','refill_disinfection']}
] as const;
for(const section of sections){
 const tag='flowio-'+section.id+'-card';
 const defaults=()=>({...Object.fromEntries(Object.keys(DISPLAY_OPTIONS).map(key=>[key,[]])),values_telemetry:false,measurements:[...section.measurements],...('injections' in section?{injections:[...section.injections],setpoints:[...section.setpoints]}:{}),...('tanks' in section?{tanks:[...section.tanks],operations:[...section.operations]}:{})});
 const config=(input:unknown)=>{const raw=input as Partial<PoolConfig>;const d=defaults();const supplied=raw.display??{};return {...normalizeConfig({...raw,display:{...d,...Object.fromEntries(Object.keys(d).filter(key=>Array.isArray((d as Record<string,unknown>)[key])&&((d as Record<string,unknown[]>)[key]).length).map(key=>[key,(supplied as Record<string,unknown>)[key]??(d as Record<string,unknown>)[key]]))}}),type:'custom:'+tag};};
 class Section extends FlowioPoolCard {
  static getConfigElement(){return document.createElement(tag+'-editor');}
  static getStubConfig():PoolConfig{return config({title:section.title});}
  setConfig(input:unknown){super.setConfig(config(input));}
  protected renderCard(c:PoolConfig,_h:Hass){
   const roles=c.display.measurements;
   if(section.id==='chemical-tanks'){
    const treatment=this.treatment(),operations=configuredOperations(c,treatment),inline=inlineOperations(c,treatment);
    const tanks=(['ph_tank_percent','disinfection_tank_percent'] as const).filter(role=>c.display.tanks.includes(role)||c.display.tanks.includes(role==='ph_tank_percent'?'ph_tank':'disinfection_tank'));
    return html`<ha-card class=fio-card><div class=body>${this.error?html`<p class=warning role=alert>${this.error}</p>`:nothing}<section class=tank-pane>${this.heading('mdi:beaker-outline','Cuves de traitement')}<div class=grid data-group=tanks>${tanks.map(role=>this.tankMeasure(role))}</div></section>${operations.length?html`<flowio-firmware-panel .hass=${_h} .prefix=${c.entity_prefix} .mqttTopic=${c.mqtt_topic??''} .deviceSlot=${c.device_slot} .operations=${operations} .inlineOperations=${inline}></flowio-firmware-panel>`:nothing}</div></ha-card>`;
   }
   return html`<ha-card class=fio-card><div class=body>${this.error?html`<p class=warning role=alert>${this.error}</p>`:nothing}<section class=measurement-section>${section.id==='water-quality'?html`${this.heading('mdi:water-check-outline','Qualité de l’eau')}<div class=measurement-group data-measurement-group=quality>${this.qualityMeasurements(roles)}</div>`:this.measuresGroup(roles)}</section></div></ha-card>`;
  }
 }
 class Editor extends FlowioPoolCardEditor {
  setConfig(input:unknown){super.setConfig(config(input));}
  dispatchEvent(event:Event){if(event.type==='config-changed'&&event instanceof CustomEvent&&event.detail?.config)return super.dispatchEvent(new CustomEvent(event.type,{detail:{config:config(event.detail.config)},bubbles:true,composed:true}));return super.dispatchEvent(event);}
 }
 customElements.define(tag,Section);customElements.define(tag+'-editor',Editor);
 const registry=window as Window&{customCards?:Array<Record<string,unknown>>};
 (registry.customCards??=[]).push({type:tag,name:'Flow.io '+section.title,description:'Rendu original de la carte Piscine.',preview:true});
}
