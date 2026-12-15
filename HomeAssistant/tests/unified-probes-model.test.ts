import {describe,it,expect} from 'vitest';
import {normalizeUnifiedProbes} from '../src/unified-probes-model';
describe('unified probes',()=>{
 it('preserves both configurations across presentation changes',()=>{
  const a=normalizeUnifiedProbes({presentation:'individual',individual:{entity:'sensor.ph',item:{name:'',mode:'gauge',min:0,max:14}},collective:{entities:['sensor.orp','sensor.ph'],columns:3,items:{'sensor.orp':{color:'#123456'}}},grid_options:{columns:6}});
  const b=normalizeUnifiedProbes({...a,presentation:'collective'});
  expect(b.individual).toEqual(a.individual);
  expect(b.collective).toEqual(a.collective);
  expect(b.grid_options).toEqual(a.grid_options);
 });
 it('rejects unknown presentation',()=>expect(()=>normalizeUnifiedProbes({presentation:'other'})).toThrow());
 it('preserves existing collective configuration',()=>expect(normalizeUnifiedProbes({entities:['sensor.ph'],columns:1}).collective.entities).toEqual(['sensor.ph']));
});
