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
