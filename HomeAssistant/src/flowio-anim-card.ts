import { LitElement, html, css, nothing } from 'lit';
import type { Hass } from './model';
import { normalizeAnimated, discoverEquipment, MODULE_TITLES, moduleState, measurement, setpointTarget, type AnimatedConfig, type ModuleConfig, type ModuleKind } from './animated/core/model';
import { FlowioTileGridCard, normalizeTileGridConfig, type TileGridConfig } from './tile-grid';
import { equipmentForced, forcedLabel } from './override-model';
import { equipmentGraphic } from './animated/graphics/equipment';
import { filtrationGraphic } from './animated/graphics/filtration';

class FlowioAnimCard extends FlowioTileGridCard {
  protected static fixedKind?: ModuleKind;
  private animated?: AnimatedConfig;
  static getConfigElement(){return document.createElement(`flowio-${this.fixedKind}-anim-card-editor`);}
  static getStubConfig(hass?:Hass){const kind=this.fixedKind??'filtration';const modules=discoverEquipment(hass).filter(m=>m.kind===kind);return {...normalizeAnimated({modules:[modules[0]??{kind}]}),type:`custom:flowio-${kind}-anim-card`};}
  protected normalizeConfig(input:unknown):TileGridConfig {
    const kind=(this.constructor as typeof FlowioAnimCard).fixedKind??'filtration';
    const config=normalizeAnimated(input);
    const m=config.modules.find(m=>m.kind===kind)??normalizeAnimated({modules:[{kind}]}).modules[0];
    this.animated={...config,modules:[m]};
    return normalizeTileGridConfig({title:config.title||m.title,columns:1,entities:m.state_entity?[m.state_entity]:[]},`custom:flowio-${kind}-anim-card`,m.title);
  }
  getGridOptions(){return {columns:6,min_columns:4,rows:'auto'};}
  protected tileConfigKey(){return this.animated;}
  protected tileForcedLabel(entity:string){return equipmentForced(this.hass,entity)?forcedLabel(this.hass):undefined;}
  protected tileOptions(entity:string):Record<string,unknown>{
    const m=this.animated?.modules[0];
    const target=m?.command_entity||entity;
    return {name:m?.title,icon_tap_action:m?.control&&['switch','light','fan','input_boolean'].includes(target.split('.')[0])?(target===entity?{action:'toggle'}:{action:'perform-action',perform_action:'homeassistant.toggle',target:{entity_id:target}}):{action:'more-info'}};
  }
  private commandPending=false;
  private commandError='';
  private async send(domain:string,service:string,data:Record<string,unknown>){if(this.commandPending||!this.hass)return;this.commandPending=true;this.commandError='';this.requestUpdate();try{await this.hass.callService(domain,service,data);}catch{this.commandError='Commande refusée ou indisponible';}finally{this.commandPending=false;this.requestUpdate();}}
  protected tileExtra(){
    const m=this.animated?.modules[0];if(!m)return nothing;
    const state=moduleState(this.hass,m.state_entity),sp=setpointTarget(this.hass,m);
    return html`<div class="equipment-extra">${m.animate?html`<div class="equipment-animation" aria-hidden="true">${m.kind==='filtration'?filtrationGraphic(state==='on',m.color):equipmentGraphic(m.kind,state==='on',m.color)}</div>`:nothing}
    ${([['Vitesse',m.rpm_entity],['Débit',m.flow_entity],['Pression',m.pressure_entity],['Température',m.temperature_entity],['Cuve',m.tank_entity],['Volume',m.volume_entity],['Mesure',m.quality_entity]] as const).filter(([,id])=>id).map(([label,id])=>html`<button class="equipment-metric" @click=${()=>this.dispatchEvent(new CustomEvent('hass-more-info',{detail:{entityId:id},bubbles:true,composed:true}))}>${label} · ${measurement(this.hass,id)}</button>`)}
    ${sp?html`<label>Consigne <input type="number" .value=${String(sp.value)} min=${sp.min} max=${sp.max} step=${sp.step} ?disabled=${this.commandPending} @change=${(e:Event)=>{const input=e.target as HTMLInputElement;const t=setpointTarget(this.hass,m);if(t&&input.checkValidity()&&Number.isFinite(input.valueAsNumber))void this.send(t.domain,'set_value',{entity_id:t.id,value:input.valueAsNumber});}}></label>`:nothing}
    ${this.commandError?html`<p role="alert">${this.commandError}</p>`:nothing}</div>`;
  }
  static styles=css`
    ${FlowioTileGridCard.styles}
    .equipment-extra:empty{display:none}.equipment-extra{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.equipment-animation{width:64px;height:40px}.equipment-animation svg{width:100%;height:100%}.equipment-metric{background:none;border:0;color:var(--primary-text-color);font:inherit;cursor:pointer}
    .rotor{transform-origin:125px 120px}.rotor.moving{animation:spin 1.6s linear infinite}.water.moving{stroke-dasharray:12 5;animation:water .7s linear infinite}
    .dose{transform-origin:170px 95px}.dose.moving{animation:spin 1.8s linear infinite}.bubbles.moving{animation:bubble 1s linear infinite}.fan{transform-origin:137px 92px}.fan.moving{animation:spin 1.4s linear infinite}.robot.moving{animation:travel 2s ease-in-out infinite alternate}.glow.moving{animation:shine 2s ease-in-out infinite alternate}
    @keyframes bubble{to{transform:translateY(-18px);opacity:0}}@keyframes travel{to{transform:translateX(24px)}}@keyframes shine{to{opacity:.6}}@keyframes spin{to{transform:rotate(360deg)}}@keyframes water{to{stroke-dashoffset:-17}}@media(prefers-reduced-motion:reduce){.moving{animation:none!important}}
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
const w=window as unknown as {customCards?:Array<Record<string,unknown>>};
w.customCards??=[];

for(const kind of Object.keys(MODULE_TITLES) as ModuleKind[]){
 const tag=`flowio-${kind}-anim-card`;
 class SingleCard extends FlowioAnimCard {protected static fixedKind=kind;}
 class SingleEditor extends FlowioAnimEditor {protected static fixedKind=kind;}
 customElements.define(tag,SingleCard);
 customElements.define(tag+'-editor',SingleEditor);
 w.customCards!.push({type:tag,name:'Flow.io '+MODULE_TITLES[kind],description:'Équipement animé indépendant',preview:true});
}
