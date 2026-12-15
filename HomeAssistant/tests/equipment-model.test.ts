import {describe,it,expect} from 'vitest';
import {effectiveEquipmentEntities} from '../src/equipment-model';
import {normalizeConfig,idFor,type Hass} from '../src/model';
import {modeId} from '../src/modes-model';
const pool=normalizeConfig({entity_prefix:'flowio'});
const pump=idFor(pool,'disinfection_pump'),swg=idFor(pool,'electrolyzer'),filter=idFor(pool,'filtration');
const config={type:'custom:flowio-equipment-card',title:'Équipements',columns:2,entity_prefix:'flowio',name_prefix:'',entities:[filter,pump,swg]};
describe('active disinfection equipment',()=>{
 for(const [state,target] of [['Chlore/Brome',pump],['Oxygène actif',pump],['Electrolyse',swg],['Désactivé',undefined],['unknown',undefined]] as const){
  it('selects only the active target for '+state,()=>{
   const hass={states:{[modeId('flowio','disinfection_type')]:{state,attributes:{}}}} as unknown as Hass;
   expect(effectiveEquipmentEntities(config,hass)).toEqual(target?[filter,target]:[filter]);
  });
 }
 it('does not expose a disinfection target before HA state arrives',()=>expect(effectiveEquipmentEntities(config)).toEqual([filter]));
});
