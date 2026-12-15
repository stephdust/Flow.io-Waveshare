import './flowio-header-card';
import './flowio-filtration-card';
import './flowio-treatment-card';
import './flowio-equipment-card';
import './flowio-modes-card';
import './flowio-probes-card';
import './flowio-probe-card';
import './flowio-alarms-card';
import './flowio-status-card';
import './flowio-override-card';
import './flowio-graph-card';
import './flowio-pool-card';
import './flowio-history-card';
import './flowio-state-history-card';
import './flowio-actuator-card';
import './flowio-alarm-detail-card';

import './flowio-anim-card';
import './flowio-sensor-card';
import './flowio-sensor-grid-card';
import './flowio-operating-modes-card';
import './flowio-alarm-summary-card';
import './flowio-alarm-management-card';
import './flowio-measurement-chart-card';
import './flowio-measurement-history-card';
import './flowio-equipment-history-card';
import './flowio-filtration-schedule-card';
import './flowio-timed-override-card';
import './flowio-controller-status-card';
import './flowio-runtime-card';
import './flowio-water-treatment-card';

// Keep the new public IDs when historical model normalizers emit their old type.
type CardConstructor = CustomElementConstructor & {getStubConfig?: (...args: unknown[]) => Record<string, unknown>};
function bindPublicType(tag:string) {
  const card=customElements.get(tag) as CardConstructor|undefined;
  const editor=customElements.get(tag+'-editor');
  if(card?.getStubConfig){
    const stub=card.getStubConfig;
    card.getStubConfig=function(...args:unknown[]){return {...stub.apply(this,args),type:'custom:'+tag};};
  }
  if(editor){
    const dispatch=editor.prototype.dispatchEvent;
    editor.prototype.dispatchEvent=function(event:Event){
      if(event.type==='config-changed'&&event instanceof CustomEvent&&event.detail?.config){
        return dispatch.call(this,new CustomEvent(event.type,{detail:{...event.detail,config:{...event.detail.config,type:'custom:'+tag}},bubbles:event.bubbles,composed:event.composed,cancelable:event.cancelable}));
      }
      return dispatch.call(this,event);
    };
  }
}
for(const name of ["sensor","sensor-grid","operating-modes","alarm-summary","alarm-management","measurement-chart","measurement-history","equipment-history","filtration-schedule","timed-override","controller-status","runtime","water-treatment"])bindPublicType('flowio-'+name+'-card');

// Dedicated meter cards reuse the original single-sensor rendering and editor.
const Sensor=customElements.get('flowio-sensor-card') as CardConstructor;
const SensorEditor=customElements.get('flowio-sensor-card-editor')!;
for(const [kind,label] of [['water-meter','Compteur d’eau'],['energy-meter','Énergie']]){
  const tag='flowio-'+kind+'-card';
  class Meter extends Sensor {
    static getConfigElement(){return document.createElement(tag+'-editor');}
    static getStubConfig(){return {...Sensor.getStubConfig?.(),type:'custom:'+tag};}
  }
  class MeterEditor extends SensorEditor {}
  customElements.define(tag,Meter);
  customElements.define(tag+'-editor',MeterEditor);
  bindPublicType(tag);
  const registry=window as Window & {customCards?:Array<Record<string,unknown>>};
  (registry.customCards??=[]).push({type:tag,name:'Flow.io '+label,description:'Mesure configurable, sélectionner le capteur correspondant.',preview:true});
}

import './flowio-specialized-tiles';

const GaugeGrid=customElements.get('flowio-sensor-grid-card') as CardConstructor;
const GaugeEditor=customElements.get('flowio-sensor-grid-card-editor')!;
for(const [kind,label,description] of [
 ['consumption-statistics','Statistiques','Compteurs et statistiques calculés par les entités HA sélectionnées.']
]){
 const tag='flowio-'+kind+'-card';
 class Grid extends GaugeGrid {
  static getConfigElement(){return document.createElement(tag+'-editor');}
  static getStubConfig(){return {...GaugeGrid.getStubConfig?.(),title:label,type:'custom:'+tag};}
 }
 class Editor extends GaugeEditor {}
 customElements.define(tag,Grid);
 customElements.define(tag+'-editor',Editor);
 bindPublicType(tag);
 const registry=window as Window & {customCards?:Array<Record<string,unknown>>};
 (registry.customCards??=[]).push({type:tag,name:'Flow.io '+label,description,preview:true});
}

import { normalizeConfig as normalizePoolConfig, DISPLAY_OPTIONS, type PoolConfig } from './model';
const Pool=customElements.get('flowio-pool-card') as CardConstructor;
const PoolEditor=customElements.get('flowio-pool-card-editor')!;
const originalSections: Array<{id:string;title:string;display:Partial<PoolConfig['display']>}>=[
 {id:'water-quality',title:'Qualité de l’eau',display:{measurements:['ph','orp'],injections:['ph_injected','disinfection_injected'],setpoints:['ph_setpoint','orp_setpoint']}},
 {id:'pressure',title:'Pression',display:{measurements:['pressure']}},
 {id:'temperatures',title:'Températures',display:{measurements:['water_temperature','air_temperature']}},
 {id:'chemical-tanks',title:'Cuves de produits',display:{tanks:['ph_tank','ph_tank_percent','disinfection_tank','disinfection_tank_percent'],operations:['refill_ph','refill_disinfection']}},
 {id:'original-equipment',title:'Commandes équipements',display:{equipment:[...DISPLAY_OPTIONS.equipment]}},
 {id:'original-modes',title:'Modes et stratégie',display:{modes:[...DISPLAY_OPTIONS.modes]}},
 {id:'original-timing',title:'Horaires et temps de marche',display:{timing:[...DISPLAY_OPTIONS.timing],operations:['reset_filtration','reset_ph','reset_disinfection','timed_override']}},
 {id:'original-telemetry',title:'Valeurs et télémétrie',display:{calculated_values:[...DISPLAY_OPTIONS.calculated_values],device_metrics:[...DISPLAY_OPTIONS.device_metrics],values_telemetry:true}},
 {id:'original-operations',title:'Actions Flow.io',display:{operations:[...DISPLAY_OPTIONS.operations]}},
 {id:'original-information',title:'Informations et diagnostic',display:{information:[...DISPLAY_OPTIONS.information]}}
];
for(const section of originalSections){
 const tag='flowio-'+section.id+'-card';
 class Section extends Pool {
  static getConfigElement(){return document.createElement(tag+'-editor');}
  static getStubConfig(){
   const display={...Object.fromEntries(Object.keys(DISPLAY_OPTIONS).map(key=>[key,[]])),values_telemetry:false,...section.display};
   return {...normalizePoolConfig({title:section.title,display}),type:'custom:'+tag};
  }
 }
 class Editor extends PoolEditor {}
 customElements.define(tag,Section);
 customElements.define(tag+'-editor',Editor);
 bindPublicType(tag);
 const registry=window as Window & {customCards?:Array<Record<string,unknown>>};
 (registry.customCards??=[]).push({type:tag,name:'Flow.io '+section.title,description:'Composant original de la carte Piscine, avec son rendu et son éditeur.',preview:true});
}
