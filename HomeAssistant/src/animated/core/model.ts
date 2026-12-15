import type { Hass } from '../../model';
import { entityId } from '../../entities';

export const MODULE_TITLES = {filtration:'Filtration', heater:'Chauffage', robot:'Robot', lighting:'Éclairage',ph_pump:'Dosage pH',disinfection_pump:'Dosage désinfectant',electrolyzer:'Électrolyseur',filling:'Remplissage'} as const;
export type ModuleKind = keyof typeof MODULE_TITLES;
export interface ModuleConfig {
  kind: ModuleKind;
  title: string;
  state_entity: string;
  rpm_entity: string;
  flow_entity: string;
  pressure_entity: string;
  temperature_entity: string;
  tank_entity: string;
  volume_entity: string;
  quality_entity: string;
  color: string;
  animate: boolean;
  control: boolean;
  command_entity: string;
  setpoint_entity: string;
}
export interface AnimatedConfig {
  type: 'custom:flowio-anim-card';
  title: string;
  modules: ModuleConfig[];
}
export function normalizeAnimated(input: unknown): AnimatedConfig {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Configuration invalide');
  const raw = input as Record<string, unknown>;
  const modules = raw.modules ?? [{kind:'filtration'}];
  if (!Array.isArray(modules)) throw new Error('Modules invalides');
  return {type:'custom:flowio-anim-card', title: typeof raw.title === 'string' ? raw.title : '', modules: modules.map(item => {
    if (!item || !Object.prototype.hasOwnProperty.call(MODULE_TITLES,item.kind)) throw new Error('Module inconnu');
    const entity = (key: string) => {
      const value = item[key] ?? '';
      if (typeof value !== 'string' || (value && !/^[a-z0-9_]+\.[a-z0-9_]+$/.test(value))) throw new Error('Entité invalide : '+key);
      return value;
    };
    const kind = item.kind as ModuleKind;
    return {kind,title:typeof item.title === 'string' ? item.title : MODULE_TITLES[kind],
      state_entity:entity('state_entity'),rpm_entity:entity('rpm_entity'),flow_entity:entity('flow_entity'),pressure_entity:entity('pressure_entity'),
      temperature_entity:entity('temperature_entity'),tank_entity:entity('tank_entity'),volume_entity:entity('volume_entity'),quality_entity:entity('quality_entity'),control:item.control===true,command_entity:entity('command_entity'),setpoint_entity:entity('setpoint_entity'),
      color:typeof item.color === 'string' && /^#[0-9a-f]{6}$/i.test(item.color) ? item.color : '#38bdf8',animate:item.animate !== false};
  })};
}
export function moduleState(hass: Hass | undefined, id: string): 'on'|'off'|'unknown' {
  const state = hass?.states[id]?.state;
  return state === 'on' || state === 'off' ? state : 'unknown';
}
export function measurement(hass: Hass | undefined, id: string): string {
  const entity = hass?.states[id];
  if (!entity || !entity.state.trim() || !Number.isFinite(Number(entity.state))) return '—';
  const unit = entity.attributes.unit_of_measurement;
  return entity.state + (typeof unit === 'string' && unit ? ' '+unit : '');
}

/** Discover canonical Flow.io filtration bindings without guessing telemetry roles. */
export function discoverFiltration(hass?: Pick<Hass, 'states'>): ModuleConfig[] {
  const states = hass?.states ?? {};
  return Object.keys(states).sort().flatMap(id => {
    const match = /^switch\.(?:(.+)_)?io_flt_pmp$/.exec(id);
    if (!match) return [];
    const prefix = match[1] ?? '';
    if (entityId(prefix, 'filtration') !== id) return [];
    const pressure = entityId(prefix, 'pressure');
    return [{...normalizeAnimated({}).modules[0],
      title: prefix ? 'Filtration · ' + prefix : 'Filtration',
      state_entity: id, pressure_entity: states[pressure] ? pressure : ''}];
  });
}

export function discoverEquipment(hass?: Pick<Hass,'states'>): ModuleConfig[] {
  const states = hass?.states ?? {};
  const roles = {heater:'io_wat_htr',robot:'io_robot',lighting:'io_lights',ph_pump:'io_ph_pmp',disinfection_pump:'io_chl_pmp',electrolyzer:'io_chl_gen',filling:'io_fill_pmp'} as const;
  return [...discoverFiltration(hass), ...Object.keys(roles).flatMap(key => {
    const kind = key as keyof typeof roles;
    const suffix = roles[kind];
    return Object.keys(states).sort().flatMap(id => {
      const match = new RegExp('^switch\\.(?:(.+)_)?'+suffix+'$').exec(id);
      if (!match) return [];
      const prefix = match[1] ?? '';
      if (entityId(prefix,kind) !== id) return [];
      const temp = entityId(prefix,'water_temperature');
      const quality=kind==='ph_pump'?entityId(prefix,'ph'):kind==='disinfection_pump'||kind==='electrolyzer'?entityId(prefix,'orp'):'';
      return normalizeAnimated({modules:[{kind,title:MODULE_TITLES[kind]+(prefix?' · '+prefix:''),state_entity:id,quality_entity:states[quality]?quality:'',temperature_entity:kind==='heater'&&states[temp]?temp:''}]}).modules;
    });
  })];
}

export function commandTarget(hass:Hass|undefined,m:ModuleConfig){
  const id=m.command_entity||m.state_entity;
  const domain=id.split('.')[0];
  return m.control && ['switch','light','fan','input_boolean'].includes(domain) && moduleState(hass,id)!=='unknown' ? {id,domain} : undefined;
}
export function setpointTarget(hass:Hass|undefined,m:ModuleConfig){
  const id=m.setpoint_entity;
  const domain=id.split('.')[0];
  const e=hass?.states[id];
  if(!m.control||!['filtration','heater'].includes(m.kind)||!['number','input_number'].includes(domain)||!e||!e.state.trim())return undefined;
  const value=Number(e.state),min=e.attributes.min,max=e.attributes.max,step=e.attributes.step;
  if(typeof min!=='number'||typeof max!=='number'||typeof step!=='number'||![value,min,max,step].every(Number.isFinite)||min>max||step<=0||value<min||value>max)return undefined;
  return {id,domain,value,min,max,step};
}
