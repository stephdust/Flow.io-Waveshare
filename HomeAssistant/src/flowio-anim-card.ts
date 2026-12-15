import { LitElement, html, css, nothing } from 'lit';
import type { Hass } from './model';
import { normalizeAnimated, discoverEquipment, MODULE_TITLES, moduleState, measurement, commandTarget, setpointTarget, type AnimatedConfig, type ModuleConfig, type ModuleKind } from './animated/core/model';
import { createNativeTile, type NativeCard } from './tile-grid';
import { equipmentGraphic } from './animated/graphics/equipment';
import { filtrationGraphic } from './animated/graphics/filtration';

class FlowioAnimCard extends LitElement {
  static properties = {hass:{attribute:false}, config:{state:true}, pending:{state:true}, error:{state:true}};
  declare hass?: Hass;
  private config?: AnimatedConfig;
  protected static fixedKind?: ModuleKind;
  static getConfigElement(){return document.createElement(this.fixedKind?`flowio-${this.fixedKind}-anim-card-editor`:'flowio-anim-card-editor');}
  static getStubConfig(hass?:Hass){const kind=this.fixedKind??'filtration';const modules=discoverEquipment(hass).filter(m=>m.kind===kind);return {...normalizeAnimated({modules:this.fixedKind?[modules[0]??{kind}]:modules.length?modules:[{kind}]}),type:this.fixedKind?`custom:flowio-${kind}-anim-card`:'custom:flowio-anim-card'};}
  setConfig(input:unknown){const kind=(this.constructor as typeof FlowioAnimCard).fixedKind;const config=normalizeAnimated(input);this.config=kind?{...config,modules:[config.modules.find(m=>m.kind===kind)??normalizeAnimated({modules:[{kind}]}).modules[0]]}:config;}
  getCardSize(){return (this.constructor as typeof FlowioAnimCard).fixedKind?2:3;}
  getGridOptions(){return {columns:6,min_columns:4,rows:'auto'};}
  private moreInfo(id:string){if(id)this.dispatchEvent(new CustomEvent('hass-more-info',{detail:{entityId:id},bubbles:true,composed:true}));}
  private toggle(m:ModuleConfig){const t=commandTarget(this.hass,m);if(t){const state=moduleState(this.hass,t.id);if(state!=='unknown')void this.send(t.domain,state==='on'?'turn_off':'turn_on',{entity_id:t.id});}}
  private nativeTiles=new Map<string,NativeCard>();
  private nativeLoading=new Set<string>();
  private nativeFailed=new Set<string>();
  private tileKey(m:ModuleConfig){return JSON.stringify([m.state_entity,m.title,m.control,m.command_entity]);}
  protected updated(){
    const modules=this.config?.modules??[];
    const keys=new Set(modules.map(m=>this.tileKey(m)));
    for(const key of this.nativeTiles.keys())if(!keys.has(key))this.nativeTiles.delete(key);
    for(const m of modules){
      if(!m.state_entity||!this.hass)continue;
      const key=this.tileKey(m),tile=this.nativeTiles.get(key);
      if(tile){tile.hass=this.hass;continue;}
      if(this.nativeLoading.has(key)||this.nativeFailed.has(key))continue;
      this.nativeLoading.add(key);
      const target=m.command_entity||m.state_entity;
      void createNativeTile({entity:m.state_entity,name:m.title,hide_state:false,
        tap_action:{action:'more-info'},icon_tap_action:m.control&&['switch','light','fan','input_boolean'].includes(target.split('.')[0])?
          {action:'perform-action',perform_action:'homeassistant.toggle',target:{entity_id:target}}:{action:'more-info'},
        hold_action:{action:'more-info'},icon_hold_action:{action:'more-info'}})
        .then(tile=>{tile.hass=this.hass;this.nativeTiles.set(key,tile);this.requestUpdate();})
        .catch(()=>{this.nativeFailed.add(key);this.requestUpdate();})
        .finally(()=>this.nativeLoading.delete(key));
    }
  }
  private pending=false;
  private error='';
  private async send(domain:string,service:string,data:Record<string,unknown>){if(this.pending||!this.hass)return;this.pending=true;this.error='';try{await this.hass.callService(domain,service,data);}catch{this.error='Commande refusée ou indisponible';}finally{this.pending=false;}}
  private controls(m:ModuleConfig){if(!m.control)return nothing;const target=commandTarget(this.hass,m),sp=setpointTarget(this.hass,m);return html`<div class="controls">${target?nothing:html`<small>Commande indisponible</small>`}${sp?html`<label>Consigne <input type="number" .value=${String(sp.value)} min=${sp.min} max=${sp.max} step=${sp.step} ?disabled=${this.pending} @change=${(e:Event)=>{const input=e.target as HTMLInputElement;const t=setpointTarget(this.hass,m);if(t&&input.checkValidity()&&Number.isFinite(input.valueAsNumber)&&input.valueAsNumber>=t.min&&input.valueAsNumber<=t.max)void this.send(t.domain,'set_value',{entity_id:t.id,value:input.valueAsNumber});}}></label>`:nothing}</div>`;}
  private module(m:ModuleConfig){
    const state=moduleState(this.hass,m.state_entity);
    const tile=this.nativeTiles.get(this.tileKey(m));
    return html`<section class=${state==='on'?'active':''} style=${'--equipment-color:'+m.color}>${tile?html`<div class="native-tile">${tile}</div>`:html`<div class="tile-main"><button class=${m.animate?'graphic':'graphic still'} aria-label=${m.control?`Basculer ${m.title}`:`Informations ${m.title}`} ?disabled=${this.pending|| (m.control?!commandTarget(this.hass,m):!m.state_entity)} @click=${()=>m.control?this.toggle(m):this.moreInfo(m.state_entity)}>${m.kind==='filtration'?filtrationGraphic(state==='on',m.color):equipmentGraphic(m.kind,state==='on',m.color)}</button><button class="tile-info" @click=${()=>this.moreInfo(m.state_entity)}><strong>${m.title}</strong><span>${state==='on'?'En marche':state==='off'?'Arrêtée':'État indisponible'}</span></button></div>`}${tile&&m.animate?html`<div class="native-animation" aria-hidden="true">${m.kind==='filtration'?filtrationGraphic(state==='on',m.color):equipmentGraphic(m.kind,state==='on',m.color)}</div>`:nothing}${this.controls(m)}<div class="metrics">${([['Vitesse',m.rpm_entity],['Débit',m.flow_entity],['Pression',m.pressure_entity],['Température',m.temperature_entity],['Cuve',m.tank_entity],['Volume',m.volume_entity],['Mesure',m.quality_entity]] as const).filter(([,id])=>id).map(([label,id])=>html`<button @click=${()=>this.dispatchEvent(new CustomEvent('hass-more-info',{detail:{entityId:id},bubbles:true,composed:true}))}><small>${label}</small><strong>${measurement(this.hass,id)}</strong></button>`)}</div></section>`;
  }
  render(){return this.config?html`<ha-card class=${(this.constructor as typeof FlowioAnimCard).fixedKind?"single":""}><div class="body">${this.config.title?html`<h3>${this.config.title}</h3>`:nothing}${this.error?html`<p role="alert">${this.error}</p>`:nothing}<div class="modules">${this.config.modules.map(m=>this.module(m))}</div></div></ha-card>`:nothing;}
  static styles=css`
    :host{display:block;color:var(--primary-text-color);font-family:var(--ha-font-family-body,inherit)}
    .body{padding:12px}.modules{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px}
    section{min-width:0;border:1px solid var(--divider-color);border-radius:12px;padding:12px}header{display:flex;justify-content:space-between;gap:8px}header span{color:var(--secondary-text-color);font-size:.85em}
     .single .body{padding:8px}.single section{border:0;padding:4px}.single .modules{display:block}.graphic{display:block;width:100%;border:0;background:transparent;padding:0;cursor:pointer;color:inherit}.graphic:disabled{cursor:default}.graphic:focus-visible{outline:2px solid var(--primary-color)}svg{width:100%;display:block;max-height:150px}.rotor{transform-origin:125px 120px}.rotor.moving{animation:spin 1.6s linear infinite}.water.moving{stroke-dasharray:12 5;animation:water .7s linear infinite}
    .dose{transform-origin:170px 95px}.dose.moving{animation:spin 1.8s linear infinite}.bubbles.moving{animation:bubble 1s linear infinite}@keyframes bubble{to{transform:translateY(-18px);opacity:0}}.fan{transform-origin:137px 92px}.fan.moving{animation:spin 1.4s linear infinite}.robot.moving{animation:travel 2s ease-in-out infinite alternate}.glow.moving{animation:shine 2s ease-in-out infinite alternate}@keyframes travel{to{transform:translateX(24px)}}@keyframes shine{to{opacity:.6}}@keyframes spin{to{transform:rotate(360deg)}}@keyframes water{to{stroke-dashoffset:-17}}
    .still .moving{animation:none}@media(prefers-reduced-motion:reduce){.moving{animation:none!important}}
    .native-tile{min-width:0}.native-animation{width:64px;height:40px;margin:4px auto}.native-animation svg{width:100%;height:100%}.tile-main{display:flex;align-items:center;gap:12px;min-height:56px}.tile-main .graphic{flex:0 0 64px;width:64px;height:56px;border-radius:12px;background:var(--secondary-background-color)}.tile-main .graphic svg{width:100%;height:100%}.active .graphic{background:color-mix(in srgb,var(--equipment-color) 20%,transparent)}.tile-info{min-width:0;flex:1;text-align:left;background:none;border:0;color:var(--primary-text-color);padding:4px 0;cursor:pointer;font:inherit}.tile-info strong,.tile-info span{display:block;overflow-wrap:anywhere}.tile-info strong{font-size:var(--ha-font-size-m,1rem);font-weight:500}.tile-info span{font-size:var(--ha-font-size-s,.875rem);color:var(--secondary-text-color);margin-top:3px}.active .tile-info span{color:var(--equipment-color)}.single .body{padding:10px}.metrics:empty,.controls:empty{display:none}.metrics{margin-top:6px}.metrics button{background:transparent!important;text-align:left}.metrics strong{font-size:var(--ha-font-size-m,1rem)}
    .controls{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.controls button,.controls input{padding:8px;color:var(--primary-text-color);background:var(--secondary-background-color);border:1px solid var(--divider-color);border-radius:8px}.controls input{width:85px}.metrics{display:flex;flex-wrap:wrap;gap:8px}.metrics button{flex:1;min-width:70px;border:0;border-radius:8px;background:var(--secondary-background-color);color:var(--primary-text-color);padding:8px;cursor:pointer}.metrics small,.metrics strong{display:block}
  `;
}
class FlowioAnimEditor extends LitElement {
  protected static fixedKind?: ModuleKind;
  private get fixedKind(){return (this.constructor as typeof FlowioAnimEditor).fixedKind;}
  static properties={hass:{attribute:false},config:{state:true}};
  declare hass?:Hass;
  private config?:AnimatedConfig;
  setConfig(input:unknown){const config=normalizeAnimated(input);this.config=this.fixedKind?{...config,modules:[config.modules.find(m=>m.kind===this.fixedKind)??normalizeAnimated({modules:[{kind:this.fixedKind}]}).modules[0]]}:config;}
  private commit(patch:Partial<AnimatedConfig>){this.config=normalizeAnimated({...this.config,...patch});this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:{...this.config,type:this.fixedKind?`custom:flowio-${this.fixedKind}-anim-card`:this.config.type}},bubbles:true,composed:true}));}
  private patch(i:number,patch:Partial<ModuleConfig>){this.commit({modules:this.config!.modules.map((m,n)=>n===i?{...m,...patch}:m)});}
  render(){if(!this.config)return nothing;return html`<div class="discovery"><strong>Équipements Flow.io</strong>${discoverEquipment(this.hass).filter(m=>!this.fixedKind||m.kind===this.fixedKind).map(found=>html`<label><input type="checkbox" .checked=${this.config!.modules.some(m=>m.state_entity===found.state_entity)} @change=${(e:Event)=>{const checked=(e.target as HTMLInputElement).checked;const modules=[...this.config!.modules];if(this.fixedKind){this.commit({modules:[checked?found:normalizeAnimated({modules:[{kind:this.fixedKind}]}).modules[0]]});return;}if(!checked){this.commit({modules:modules.filter(m=>m.state_entity!==found.state_entity)});return;}if(modules.some(m=>m.state_entity===found.state_entity))return;const blank=modules.findIndex(m=>!m.state_entity&&!m.rpm_entity&&!m.flow_entity&&!m.pressure_entity&&!m.temperature_entity&&m.kind===found.kind);if(blank>=0)modules[blank]={...modules[blank],state_entity:found.state_entity,pressure_entity:found.pressure_entity,temperature_entity:found.temperature_entity,quality_entity:found.quality_entity};else modules.push(found);this.commit({modules});}}>${found.title}</label>`)}</div><label>Titre <input .value=${this.config.title} @change=${(e:Event)=>this.commit({title:(e.target as HTMLInputElement).value})}></label>
    ${this.config.modules.map((m,i)=>html`<fieldset><legend>${MODULE_TITLES[m.kind]} ${i+1}</legend>
      <label>Nom <input .value=${m.title} @change=${(e:Event)=>this.patch(i,{title:(e.target as HTMLInputElement).value})}></label>
      ${([['État','state_entity'],['Vitesse','rpm_entity'],['Débit','flow_entity'],['Pression','pressure_entity'],['Température','temperature_entity'],['Cuve','tank_entity'],['Volume','volume_entity'],['Mesure','quality_entity']] as const).filter(([,key])=>key==='state_entity'||(m.kind==='filtration'&&['rpm_entity','flow_entity','pressure_entity'].includes(key))||(m.kind==='heater'&&key==='temperature_entity')||(['ph_pump','disinfection_pump'].includes(m.kind)&&['tank_entity','volume_entity','quality_entity'].includes(key))||(m.kind==='electrolyzer'&&key==='quality_entity')||(m.kind==='filling'&&key==='volume_entity')).map(([label,key])=>html`<label><ha-entity-picker .hass=${this.hass} .value=${m[key]} .label=${label} .allowCustomEntity=${true} @value-changed=${(e:CustomEvent)=>this.patch(i,{[key]:e.detail.value??''})}></ha-entity-picker></label>`)}
      <label><input type="checkbox" .checked=${m.control} @change=${(e:Event)=>this.patch(i,{control:(e.target as HTMLInputElement).checked})}>Autoriser le pilotage</label>
      ${m.control?html`<ha-entity-picker .hass=${this.hass} .value=${m.command_entity} .label=${"Entité de commande (état par défaut)"} .includeDomains=${["switch","light","fan","input_boolean"]} @value-changed=${(e:CustomEvent)=>this.patch(i,{command_entity:e.detail.value??""})}></ha-entity-picker>${["filtration","heater"].includes(m.kind)?html`<ha-entity-picker .hass=${this.hass} .value=${m.setpoint_entity} .label=${"Entité de consigne facultative"} .includeDomains=${["number","input_number"]} @value-changed=${(e:CustomEvent)=>this.patch(i,{setpoint_entity:e.detail.value??""})}></ha-entity-picker>`:nothing}`:nothing}
      <label>Couleur <input type="color" .value=${m.color} @change=${(e:Event)=>this.patch(i,{color:(e.target as HTMLInputElement).value})}></label>
      <label><input type="checkbox" .checked=${m.animate} @change=${(e:Event)=>this.patch(i,{animate:(e.target as HTMLInputElement).checked})}>Animations</label>
      ${this.fixedKind?nothing:html`<button @click=${()=>this.commit({modules:this.config!.modules.filter((_,n)=>n!==i)})}>Supprimer</button>`}</fieldset>`)}
    ${(this.fixedKind?[]:Object.keys(MODULE_TITLES) as ModuleConfig["kind"][]).map(kind=>html`<button @click=${()=>this.commit({modules:[...this.config!.modules,...normalizeAnimated({modules:[{kind}]}).modules]})}>Ajouter ${MODULE_TITLES[kind]}</button>`)}`;}
  static styles=css`label{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}select,input{max-width:100%;color:var(--primary-text-color);background:var(--card-background-color)}ha-entity-picker{display:block;width:100%}.discovery{display:flex;flex-direction:column;gap:4px}.discovery label{margin:2px 0}fieldset{margin:12px 0;border:1px solid var(--divider-color);min-width:0}button{padding:8px}`;
}
customElements.define('flowio-anim-card',FlowioAnimCard);
customElements.define('flowio-anim-card-editor',FlowioAnimEditor);
const w=window as unknown as {customCards?:Array<Record<string,unknown>>};
(w.customCards??=[]).push({type:'flowio-anim-card',name:'Flow.io Anim',description:'Modules animés configurables'});

for(const kind of Object.keys(MODULE_TITLES) as ModuleKind[]){
 const tag=`flowio-${kind}-anim-card`;
 class SingleCard extends FlowioAnimCard {protected static fixedKind=kind;}
 class SingleEditor extends FlowioAnimEditor {protected static fixedKind=kind;}
 customElements.define(tag,SingleCard);
 customElements.define(tag+'-editor',SingleEditor);
 w.customCards!.push({type:tag,name:'Flow.io '+MODULE_TITLES[kind]+' Anim',description:'Équipement animé indépendant',preview:true});
}
