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
