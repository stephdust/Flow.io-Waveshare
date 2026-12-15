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

import { discoverEquipment } from '../src/animated/core/model';
it('discovers optional equipment independently',()=>{
 const e={state:'off',attributes:{}};
 const modules=discoverEquipment({states:{'switch.pool_io_wat_htr':e,'switch.pool_io_robot':e,'switch.pool_io_lights':e,'sensor.pool_io_wat_tmp':e}});
 expect(modules.map(m=>m.kind)).toEqual(['heater','robot','lighting']);
 expect(modules[0].temperature_entity).toBe('sensor.pool_io_wat_tmp');
});

import { commandTarget, setpointTarget } from '../src/animated/core/model';
it('requires opt-in and available command entities',()=>{
 const hass={states:{'switch.pump':{state:'off',attributes:{}},'number.speed':{state:'1200',attributes:{min:500,max:3000,step:100}}},callService:async()=>undefined};
 const m=normalizeAnimated({modules:[{kind:'filtration',state_entity:'switch.pump',setpoint_entity:'number.speed'}]}).modules[0];
 expect(commandTarget(hass,m)).toBeUndefined();
 expect(setpointTarget(hass,m)).toBeUndefined();
 expect(commandTarget(hass,{...m,control:true})).toEqual({id:'switch.pump',domain:'switch'});
 expect(commandTarget(hass,{...m,control:true,command_entity:'switch.absent'})).toBeUndefined();
 expect(setpointTarget(hass,{...m,control:true})?.value).toBe(1200);
});

it('discovers dosing electrolysis and filling without guessing tank slots',()=>{
 const e={state:'off',attributes:{}};
 const modules=discoverEquipment({states:{'switch.pool_io_ph_pmp':e,'switch.pool_io_chl_pmp':e,'switch.pool_io_chl_gen':e,'switch.pool_io_fill_pmp':e,'sensor.pool_io_ph':e,'sensor.pool_io_orp':e}});
 expect(modules.map(m=>m.kind)).toEqual(['ph_pump','disinfection_pump','electrolyzer','filling']);
 expect(modules[0].quality_entity).toBe('sensor.pool_io_ph');
 expect(modules[0].tank_entity).toBe('');
 expect(modules.every(m=>!m.control)).toBe(true);
});
