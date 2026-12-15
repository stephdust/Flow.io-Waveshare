import { describe, expect, it } from 'vitest';
import { normalizeAnimated, moduleState, measurement } from '../src/animated/core/model';
describe('animated modules',()=>{
  it('allows empty and repeated modules',()=>{
    expect(normalizeAnimated({modules:[]}).modules).toEqual([]);
    expect(normalizeAnimated({modules:[{kind:'filtration'},{kind:'filtration'}]}).modules).toHaveLength(2);
  });
  it('does not require sensors or assume state',()=>{
    expect(normalizeAnimated({}).modules[0].rpm_entity).toBe('');
    expect(moduleState(undefined,'switch.pump')).toBe('unknown');
    expect(measurement(undefined,'sensor.flow')).toBe('—');
  });
  it('rejects invalid entity identifiers',()=>{
    expect(()=>normalizeAnimated({modules:[{kind:'filtration',state_entity:'invalid'}]})).toThrow();
  });
});

import { discoverFiltration } from '../src/animated/core/model';

it('discovers separate installations without guessing speed or flow', () => {
  const entity = {state:'on', attributes:{}};
  const modules = discoverFiltration({states:{'switch.pool_a_io_flt_pmp':entity,'sensor.pool_a_io_psi':entity,'switch.pool_b_io_flt_pmp':entity,'sensor.other_io_psi':entity}});
  expect(modules.map(m=>[m.state_entity,m.pressure_entity,m.rpm_entity,m.flow_entity])).toEqual([['switch.pool_a_io_flt_pmp','sensor.pool_a_io_psi','',''],['switch.pool_b_io_flt_pmp','','','']]);
});
