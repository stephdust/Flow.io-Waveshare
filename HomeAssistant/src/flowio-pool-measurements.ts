import {html,nothing} from 'lit';
import {FlowioPoolCard,FlowioPoolCardEditor} from './flowio-pool-card';
import {normalizeConfig,DISPLAY_OPTIONS,configuredOperations,inlineOperations,firmwareOperation,expectedBindings,entityStatus,available,type DisplayGroup,type PoolConfig,type Hass} from './model';
import {TIMING_ITEMS} from './timing-model';
import {visibleModes} from './modes-model';
const sections=[
 {id:'water-quality',title:'Qualité de l’eau',measurements:['ph','orp'],injections:['ph_injected','disinfection_injected'],setpoints:['ph_setpoint','orp_setpoint']},
 {id:'pressure',title:'Pression',measurements:['pressure']},
 {id:'temperatures',title:'Températures',measurements:['water_temperature','air_temperature']},
 {id:'chemical-tanks',title:'Cuves de traitement',measurements:[],tanks:['ph_tank','ph_tank_percent','disinfection_tank','disinfection_tank_percent'],operations:['refill_ph','refill_disinfection']}
 ,
 {id:'daily-timing',title:'Horaires et temps de marche',measurements:[],timing:[...DISPLAY_OPTIONS.timing],operations:['reset_filtration','reset_ph','reset_disinfection','timed_override']},
 {id:'telemetry',title:'Valeurs et télémétrie',measurements:[],calculated_values:[...DISPLAY_OPTIONS.calculated_values],device_metrics:[...DISPLAY_OPTIONS.device_metrics],values_telemetry:true}
 ,
 {id:'equipment-controls',title:'Commandes équipements',measurements:[],equipment:[...DISPLAY_OPTIONS.equipment]},
 {id:'treatment-modes',title:'Modes et stratégie',measurements:[],modes:[...DISPLAY_OPTIONS.modes]},
 {id:'diagnostics',title:'Diagnostic des entités',measurements:[],information:['diagnostics']},
 {id:'system-information',title:'Informations système',measurements:[],information:['treatment_type','alarm_active','alarm_count','network','system']}
] as const;
for(const section of sections){
 const tag='flowio-'+section.id+'-card';
 const defaults=()=>({...Object.fromEntries(Object.keys(DISPLAY_OPTIONS).map(key=>[key,[]])),values_telemetry:false,measurements:[...section.measurements],...('injections' in section?{injections:[...section.injections],setpoints:[...section.setpoints]}:{}),...('tanks' in section?{tanks:[...section.tanks],operations:[...section.operations]}:{}),...('timing' in section?{timing:[...section.timing],operations:[...section.operations]}:{}),...('calculated_values' in section?{calculated_values:[...section.calculated_values],device_metrics:[...section.device_metrics],values_telemetry:true}:{}),...('equipment' in section?{equipment:[...section.equipment]}:{}),...('modes' in section?{modes:[...section.modes]}:{}),...('information' in section?{information:[...section.information]}:{})});
 const config=(input:unknown)=>{const raw=input as Partial<PoolConfig>;const d=defaults();const supplied=raw.display??{};return {...normalizeConfig({...raw,display:{...d,...Object.fromEntries(Object.keys(d).filter(key=>Array.isArray((d as Record<string,unknown>)[key])&&((d as unknown as Record<string,unknown[]>)[key]).length).map(key=>[key,Array.isArray((supplied as Record<string,unknown>)[key])?(supplied as Record<string,unknown[]>)[key].filter(value=>((d as unknown as Record<string,unknown[]>)[key]).includes(value)):(d as Record<string,unknown>)[key]]))}}),type:'custom:'+tag};};
 class Section extends FlowioPoolCard {
  static getConfigElement(){return document.createElement(tag+'-editor');}
  static getStubConfig():PoolConfig{return config({title:section.title});}
  setConfig(input:unknown){super.setConfig(config(input));}
  protected renderCard(c:PoolConfig,_h:Hass){
   const roles=c.display.measurements;
   if(section.id==='equipment-controls')return html`<ha-card class=fio-card><div class=body>${this.error?html`<p class=warning role=alert>${this.error}</p>`:nothing}<section class=operations-pane><section class=equipment-pane>${this.heading('mdi:tune-variant','Équipements')}<div class=equipment-grid>${c.display.equipment.map(role=>this.control(role))}</div></section></section></div></ha-card>`;
   if(section.id==='treatment-modes')return html`<ha-card class=fio-card><div class=body><flowio-modes .hass=${_h} .prefix=${c.entity_prefix} .items=${visibleModes(c.display.modes,DISPLAY_OPTIONS.equipment,this.treatment())} .first=${true}></flowio-modes></div></ha-card>`;
   if(section.id==='system-information')return html`<ha-card class=fio-card><div class=body><flowio-header-status .hass=${_h} .prefix=${c.entity_prefix} .deviceSlot=${c.device_slot} .heading=${c.title} .information=${c.display.information}></flowio-header-status></div></ha-card>`;
   if(section.id==='diagnostics'){
    const bindings=expectedBindings({...c,display:{...c.display,equipment:[...DISPLAY_OPTIONS.equipment],modes:[...DISPLAY_OPTIONS.modes],measurements:[...DISPLAY_OPTIONS.measurements],tanks:[...DISPLAY_OPTIONS.tanks]}},_h).filter(binding=>!binding.id.endsWith('wifi_rssi')||available(_h.states[binding.id])),missing=bindings.filter(b=>!_h.states[b.id]).length;
    return html`<ha-card class=fio-card><div class=body>${missing?html`<details><summary>Configuration · ${missing} entité(s) absente(s)</summary>${bindings.map(b=>html`<div class=diagnostic><span>${b.label} · ${entityStatus(_h.states[b.id])} · ${_h.states[b.id]?.state??'—'}</span><code>${b.id}</code></div>`)}<p class=muted>Échelles graphiques uniquement. Horaires calculés et compteurs journaliers sont distincts. Les sécurités restent dans Flow.io.</p></details>`:nothing}</div></ha-card>`;
   }
   if(section.id==='telemetry')return html`<ha-card class=fio-card><div class=body><flowio-firmware-panel class=values-telemetry-panel .hass=${_h} .prefix=${c.entity_prefix} .calculatedValues=${c.display.calculated_values} .deviceMetrics=${c.display.device_metrics} .deviceSlot=${c.device_slot}></flowio-firmware-panel></div></ha-card>`;
   if(section.id==='daily-timing'){
    const d=c.display,treatment=this.treatment(),operations=configuredOperations(c,treatment),inline=inlineOperations(c,treatment),timingOperations=d.operations.filter(operation=>operation!=='reset_disinfection'||treatment!==undefined&&treatment!=='disabled');
    const pumpTimes=[...new Set([...d.timing,...d.operations.flatMap(operation=>operation==='reset_filtration'?['filtration_runtime']:operation==='reset_ph'?['ph_runtime']:operation==='reset_disinfection'?['disinfection_runtime']:[]),...(d.operations.includes('timed_override')?['filtration_schedule']:[])])] as typeof TIMING_ITEMS[number][];
    return html`<ha-card class=fio-card><div class=body>${this.error?html`<p class=warning role=alert>${this.error}</p>`:nothing}<section data-group=overview><flowio-timing .hass=${_h} .items=${pumpTimes} .prefix=${c.entity_prefix} .slots=${c.runtime_slots} .operations=${timingOperations} .showOverride=${d.operations.includes('timed_override')} .operationTargets=${{reset_disinfection:treatment&&treatment!=='disabled'?firmwareOperation(c,'reset_disinfection',treatment):undefined}} @flowio-operation=${(event:Event)=>this.runScheduledOperation(event)} @flowio-open-override=${()=>this.openTimedOverride()}></flowio-timing></section>${operations.length?html`<flowio-firmware-panel .hass=${_h} .prefix=${c.entity_prefix} .mqttTopic=${c.mqtt_topic??''} .deviceSlot=${c.device_slot} .operations=${operations} .inlineOperations=${inline}></flowio-firmware-panel>`:nothing}</div></ha-card>`;
   }
   if(section.id==='chemical-tanks'){
    const treatment=this.treatment(),operations=configuredOperations(c,treatment),inline=inlineOperations(c,treatment);
    const tanks=(['ph_tank_percent','disinfection_tank_percent'] as const).filter(role=>c.display.tanks.includes(role)||c.display.tanks.includes(role==='ph_tank_percent'?'ph_tank':'disinfection_tank'));
    return html`<ha-card class=fio-card><div class=body>${this.error?html`<p class=warning role=alert>${this.error}</p>`:nothing}<section class=tank-pane>${this.heading('mdi:beaker-outline','Cuves de traitement')}<div class=grid data-group=tanks>${tanks.map(role=>this.tankMeasure(role))}</div></section>${operations.length?html`<flowio-firmware-panel .hass=${_h} .prefix=${c.entity_prefix} .mqttTopic=${c.mqtt_topic??''} .deviceSlot=${c.device_slot} .operations=${operations} .inlineOperations=${inline}></flowio-firmware-panel>`:nothing}</div></ha-card>`;
   }
   return html`<ha-card class=fio-card><div class=body>${this.error?html`<p class=warning role=alert>${this.error}</p>`:nothing}<section class=measurement-section data-section=${section.id==='water-quality'?'quality':'measures'}>${section.id==='water-quality'?html`${this.heading('mdi:water-check-outline','Qualité de l’eau')}<div class=measurement-group data-measurement-group=quality>${this.qualityMeasurements(roles)}</div>`:this.measuresGroup(roles)}</section></div></ha-card>`;
  }
 }
 class Editor extends FlowioPoolCardEditor {
  protected displayGroups():DisplayGroup[]{const d=defaults() as Record<string,unknown>;return (Object.keys(DISPLAY_OPTIONS) as DisplayGroup[]).filter(key=>Array.isArray(d[key])&&(d[key] as unknown[]).length>0);}
  protected displayChoices(name:DisplayGroup):readonly string[]{return (defaults() as Record<string,unknown>)[name] as string[];}
  setConfig(input:unknown){super.setConfig(config(input));}
  dispatchEvent(event:Event){if(event.type==='config-changed'&&event instanceof CustomEvent&&event.detail?.config)return super.dispatchEvent(new CustomEvent(event.type,{detail:{config:config(event.detail.config)},bubbles:true,composed:true}));return super.dispatchEvent(event);}
 }
 customElements.define(tag,Section);customElements.define(tag+'-editor',Editor);
 const registry=window as Window&{customCards?:Array<Record<string,unknown>>};
 (registry.customCards??=[]).push({type:tag,name:'Flow.io '+section.title,description:'Rendu original de la carte Piscine.',preview:true});
}
