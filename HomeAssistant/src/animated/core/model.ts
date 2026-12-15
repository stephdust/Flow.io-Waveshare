import type { Hass } from '../../model';
import { entityId } from '../../entities';

export interface ModuleConfig {
  kind: 'filtration';
  title: string;
  state_entity: string;
  rpm_entity: string;
  flow_entity: string;
  pressure_entity: string;
  color: string;
  animate: boolean;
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
    if (!item || item.kind !== 'filtration') throw new Error('Module inconnu');
    const entity = (key: string) => {
      const value = item[key] ?? '';
      if (typeof value !== 'string' || (value && !/^[a-z0-9_]+\.[a-z0-9_]+$/.test(value))) throw new Error('Entité invalide : '+key);
      return value;
    };
    return {kind:'filtration',title:typeof item.title === 'string' ? item.title : 'Filtration',
      state_entity:entity('state_entity'),rpm_entity:entity('rpm_entity'),flow_entity:entity('flow_entity'),pressure_entity:entity('pressure_entity'),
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
