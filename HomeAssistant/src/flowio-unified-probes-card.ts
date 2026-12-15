import {LitElement,html,nothing} from 'lit';
import './flowio-probe-card';
import './flowio-probes-card';
import {normalizeUnifiedProbes,type UnifiedProbesConfig} from './unified-probes-model';
import type {Hass} from './model';
import {normalizeProbeConfig} from './probe-model';
import {normalizeProbesConfig} from './probes-model';
type Child=HTMLElement & {hass?:Hass;setConfig(input:unknown):void};
class UnifiedProbes extends LitElement {
 static properties={hass:{attribute:false},config:{state:true}};
 declare hass?:Hass;
 private config?:UnifiedProbesConfig;
 private child?:Child;
 private key='';
 static getConfigElement(){return document.createElement('flowio-probes-card-editor');}
 static getStubConfig(){return normalizeUnifiedProbes({});}
 setConfig(input:unknown){this.config=normalizeUnifiedProbes(input);}
 getCardSize(){return this.config?.presentation==='individual'?3:4;}
 render(){
  const c=this.config;if(!c)return nothing;
  const tag=c.presentation==='individual'?'flowio-probe-individual-view':'flowio-probes-collective-view';
  const config=c[c.presentation],key=JSON.stringify(config);
  if(this.child?.localName!==tag){this.child=document.createElement(tag) as Child;this.key='';}
  if(this.key!==key){this.child.setConfig(config);this.key=key;}
  this.child.hass=this.hass;
  return html`${this.child}`;
 }
}
class UnifiedProbesEditor extends LitElement {
 static properties={hass:{attribute:false},config:{state:true}};
 declare hass?:Hass;
 private config?:UnifiedProbesConfig;
 private child?:Child;
 private key='';
 setConfig(input:unknown){this.config=normalizeUnifiedProbes(input);}
 private commit(c:UnifiedProbesConfig){this.config=c;this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:c},bubbles:true,composed:true}));}
 private changed(event:Event){
  event.stopPropagation();
  const c=this.config;if(!c)return;
  const value=(event as CustomEvent).detail.config;
  const next=c.presentation==='individual'?{...c,individual:normalizeProbeConfig({...value,grid_options:c.individual.grid_options})}:{...c,collective:normalizeProbesConfig({...value,grid_options:c.collective.grid_options})};
  this.key=JSON.stringify(next[c.presentation]);
  this.commit(next);
 }
 render(){
  const c=this.config;if(!c||!this.hass)return nothing;
  const tag=c.presentation==='individual'?'flowio-probe-individual-editor':'flowio-probes-collective-editor';
  const config=c[c.presentation],key=JSON.stringify(config);
  if(this.child?.localName!==tag){this.child=document.createElement(tag) as Child;this.key='';}
  if(this.key!==key){this.child.setConfig(config);this.key=key;}
  this.child.hass=this.hass;
  return html`<ha-form .hass=${this.hass} .data=${{presentation:c.presentation}} .schema=${[{name:'presentation',selector:{select:{mode:'dropdown',options:[{value:'individual',label:'Individuelle'},{value:'collective',label:'Collective'}]}}}]} .computeLabel=${()=> 'Présentation'} @value-changed=${(e:CustomEvent)=>{e.stopPropagation();this.commit(normalizeUnifiedProbes({...c,presentation:e.detail.value.presentation}));}}></ha-form><div @config-changed=${this.changed}>${this.child}</div>`;
 }
}
customElements.define('flowio-probes-card',UnifiedProbes);
customElements.define('flowio-probes-card-editor',UnifiedProbesEditor);
const registry=window as Window & {customCards?:Array<Record<string,unknown>>};
registry.customCards??=[];
registry.customCards.push({type:'flowio-probes-card',name:'Flow.io Sondes',description:'Présentation individuelle ou collective, avec les réglages originaux.',preview:true});
