import {normalizeConfig,idFor,type Hass} from './model';
import {treatmentFromFirmware} from './modes-model';
import type {TileGridConfig} from './tile-grid';
export function effectiveEquipmentEntities(c:TileGridConfig,hass?:Hass):string[]{
    const pool=normalizeConfig({title:c.title,entity_prefix:c.entity_prefix});
    const pump=idFor(pool,'disinfection_pump'),swg=idFor(pool,'electrolyzer');
    const treatment=treatmentFromFirmware(hass,c.entity_prefix);
    const target=treatment==='electrolyzer'?swg:treatment==='chlorine_bromine'||treatment==='oxygen'?pump:undefined;
    return [...new Set(c.entities.flatMap(id=>id===pump||id===swg?(target?[target]:[]):[id]))];
}
