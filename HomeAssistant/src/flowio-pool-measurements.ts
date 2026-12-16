import {html,nothing} from 'lit';
import {FlowioPoolCard,FlowioPoolCardEditor} from './flowio-pool-card';
import {normalizeConfig,DISPLAY_OPTIONS,configuredOperations,inlineOperations,firmwareOperation,expectedBindings,entityStatus,available,type DisplayGroup,type PoolConfig,type Hass} from './model';
import {TIMING_ITEMS} from './timing-model';
const sections=[
 {id:'water-quality',title:'Qualité de l’eau',measurements:['ph','orp'],injections:['ph_injected','disinfection_injected'],setpoints:['ph_setpoint','orp_setpoint']},
 {id:'pressure',title:'Pression',measurements:['pressure']},
 {id:'temperatures',title:'Températures',measurements:['water_temperature','air_temperature']},
 {id:'chemical-tanks',title:'Cuves de traitement',measurements:[],tanks:['ph_tank','ph_tank_percent','disinfection_tank','disinfection_tank_percent'],operations:['refill_ph','refill_disinfection']}
 ,
 {id:'daily-timing',title:'Horaires et temps de marche',measurements:[],timing:[...DISPLAY_OPTIONS.timing],operations:['reset_filtration','reset_ph','reset_disinfection','timed_override']},
 {id:'telemetry',title:'Valeurs et télémétrie',measurements:[],calculated_values:[...DISPLAY_OPTIONS.calculated_values],device_metrics:[...DISPLAY_OPTIONS.device_metrics],values_telemetry:true}
 ,
 {id:'diagnostics',title:'Diagnostic des entités',measurements:[],information:['diagnostics']},
 {id:'system-information',title:'Informations système',measurements:[],information:['treatment_type','alarm_active','alarm_count','network','system']}
] as const;
for(const section of sections){
 const tag='flowio-'+section.id+'-card';
 const defaults=()=>({...Object.fromEntries(Object.keys(DISPLAY_OPTIONS).map(key=>[key,[]])),values_telemetry:false,measurements:[...section.measurements],...('injections' in section?{injections:[...section.injections],setpoints:[...section.setpoints]}:{}),...('tanks' in section?{tanks:[...section.tanks],operations:[...section.operations]}:{}),...('timing' in section?{timing:[...section.timing],operations:[...section.operations]}:{}),...('calculated_values' in section?{calculated_values:[...section.calculated_values],device_metrics:[...section.device_metrics],values_telemetry:true}:{}),...('information' in section?{information:[...section.information]}:{})});
 const config=(input:unknown)=>{const raw=input as Partial<PoolConfig>;const d=section.id==='diagnostics'?normalizeConfig({}).display:defaults();const supplied:Partial<PoolConfig['display']>=raw.display??{};return {...normalizeConfig({...raw,title:raw.title??section.title,display:{...d,...('calculated_values' in section||section.id==='diagnostics'?{values_telemetry:supplied.values_telemetry??true}:{}),...Object.fromEntries(Object.keys(d).filter(key=>Array.isArray((d as Record<string,unknown>)[key])&&((d as unknown as Record<string,unknown[]>)[key]).length).map(key=>[key,Array.isArray((supplied as Record<string,unknown>)[key])?(supplied as Record<string,unknown[]>)[key].filter(value=>((d as unknown as Record<string,unknown[]>)[key]).includes(value)):(d as Record<string,unknown>)[key]]))}}),type:'custom:'+tag};};
 class Section extends FlowioPoolCard {
  static getConfigElement(){return document.createElement(tag+'-editor');}
  static getStubConfig():PoolConfig{return config({title:section.title,grid_options:{columns:'full'}});}
  setConfig(input:unknown){super.setConfig(config(input));}
  protected renderCard(c:PoolConfig,_h:Hass){
   const roles=section.measurements.filter(role=>c.display.measurements.includes(role as typeof c.display.measurements[number])) as typeof c.display.measurements;
   if(section.measurements.length&&!roles.length&&!c.display.injections.length)return nothing;

   if(section.id==='system-information')return html`<ha-card class=fio-card><div class=body><flowio-header-status .hass=${_h} .prefix=${c.entity_prefix} .deviceSlot=${c.device_slot} .heading=${c.title} .information=${c.display.information}></flowio-header-status></div></ha-card>`;
   if(section.id==='diagnostics'){
    const bindings=expectedBindings(c,_h).filter(binding=>!binding.id.endsWith('wifi_rssi')||available(_h.states[binding.id])),missing=bindings.filter(b=>!_h.states[b.id]).length;
    return html`<ha-card class=fio-card><div class=body>${missing?html`<details><summary>${c.title} · ${missing} entité(s) absente(s)</summary>${bindings.map(b=>html`<div class=diagnostic><span>${b.label} · ${entityStatus(_h.states[b.id])} · ${_h.states[b.id]?.state??'—'}</span><code>${b.id}</code></div>`)}<p class=muted>Échelles graphiques uniquement. Horaires calculés et compteurs journaliers sont distincts. Les sécurités restent dans Flow.io.</p></details>`:nothing}</div></ha-card>`;
   }
   if(section.id==='telemetry')return html`<ha-card class=fio-card><div class=body>${c.display.values_telemetry&&(c.display.calculated_values.length||c.display.device_metrics.length)?html`<flowio-firmware-panel class=values-telemetry-panel .heading=${c.title} .hass=${_h} .prefix=${c.entity_prefix} .calculatedValues=${c.display.calculated_values} .deviceMetrics=${c.display.device_metrics} .deviceSlot=${c.device_slot}></flowio-firmware-panel>`:nothing}</div></ha-card>`;
   if(section.id==='daily-timing'){
    const d=c.display,treatment=this.treatment(),operations=configuredOperations(c,treatment),inline=inlineOperations(c,treatment),timingOperations=d.operations.filter(operation=>operation!=='reset_disinfection'||treatment!==undefined&&treatment!=='disabled');
    const pumpTimes=[...new Set([...d.timing,...d.operations.flatMap(operation=>operation==='reset_filtration'?['filtration_runtime']:operation==='reset_ph'?['ph_runtime']:operation==='reset_disinfection'?['disinfection_runtime']:[]),...(d.operations.includes('timed_override')?['filtration_schedule']:[])])] as typeof TIMING_ITEMS[number][];
    if(!pumpTimes.length&&!operations.length&&!this.error)return nothing;
    return html`<ha-card class=fio-card><div class=body>${this.error?html`<p class=warning role=alert>${this.error}</p>`:nothing}<section data-group=overview><flowio-timing .heading=${c.title} .hass=${_h} .items=${pumpTimes} .prefix=${c.entity_prefix} .slots=${c.runtime_slots} .operations=${timingOperations} .showOverride=${d.operations.includes('timed_override')} .operationTargets=${{reset_disinfection:treatment&&treatment!=='disabled'?firmwareOperation(c,'reset_disinfection',treatment):undefined}} @flowio-operation=${(event:Event)=>this.runScheduledOperation(event)} @flowio-open-override=${()=>this.openTimedOverride()}></flowio-timing></section>${operations.length?html`<flowio-firmware-panel .hass=${_h} .prefix=${c.entity_prefix} .mqttTopic=${c.mqtt_topic??''} .deviceSlot=${c.device_slot} .operations=${operations} .inlineOperations=${inline}></flowio-firmware-panel>`:nothing}</div></ha-card>`;
   }
   if(section.id==='chemical-tanks'){
    const treatment=this.treatment(),operations=configuredOperations(c,treatment),inline=inlineOperations(c,treatment);
    const tanks=(['ph_tank_percent','disinfection_tank_percent'] as const).filter(role=>c.display.tanks.includes(role)||c.display.tanks.includes(role==='ph_tank_percent'?'ph_tank':'disinfection_tank'));
    if(!tanks.length&&!operations.length&&!this.error)return nothing;
    return html`<ha-card class=fio-card><div class=body>${this.error?html`<p class=warning role=alert>${this.error}</p>`:nothing}<section class=tank-pane>${this.heading('mdi:beaker-outline',c.title)}<div class=grid data-group=tanks>${tanks.map(role=>this.tankMeasure(role))}</div></section>${operations.length?html`<flowio-firmware-panel .hass=${_h} .prefix=${c.entity_prefix} .mqttTopic=${c.mqtt_topic??''} .deviceSlot=${c.device_slot} .operations=${operations} .inlineOperations=${inline}></flowio-firmware-panel>`:nothing}</div></ha-card>`;
   }
   return html`<ha-card class=fio-card><div class=body>${this.error?html`<p class=warning role=alert>${this.error}</p>`:nothing}<section class=measurement-section data-section=${section.id==='water-quality'?'quality':'measures'}>${section.id==='water-quality'?html`${this.heading('mdi:water-check-outline',c.title)}<div class=measurement-group data-measurement-group=quality>${this.qualityMeasurements(roles)}</div>`:this.measuresGroup(roles,c.title)}</section></div></ha-card>`;
  }
 }
 class Editor extends FlowioPoolCardEditor {
  protected diagnosticSlots(){return section.id==='diagnostics';}
  protected displayGroups():DisplayGroup[]{const d=(section.id==='diagnostics'?normalizeConfig({}).display:defaults()) as Record<string,unknown>;return (Object.keys(DISPLAY_OPTIONS) as DisplayGroup[]).filter(key=>Array.isArray(d[key])&&(d[key] as unknown[]).length>0);}
  protected displayChoices(name:DisplayGroup):readonly string[]{return ((section.id==='diagnostics'?normalizeConfig({}).display:defaults()) as Record<string,unknown>)[name] as string[];}
  setConfig(input:unknown){super.setConfig(config(input));}
  dispatchEvent(event:Event){if(event.type==='config-changed'&&event instanceof CustomEvent&&event.detail?.config)return super.dispatchEvent(new CustomEvent(event.type,{detail:{config:config(event.detail.config)},bubbles:true,composed:true}));return super.dispatchEvent(event);}
 }
 customElements.define(tag,Section);customElements.define(tag+'-editor',Editor);
 const registry=window as Window&{customCards?:Array<Record<string,unknown>>};
 (registry.customCards??=[]).push({type:tag,name:'Flow.io '+section.title,description:'Rendu original de la carte Piscine.',preview:true});
}
