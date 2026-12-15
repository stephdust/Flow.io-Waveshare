import {normalizeProbeConfig,type ProbeConfig} from './probe-model';
import {normalizeProbesConfig,type ProbesConfig} from './probes-model';
export interface UnifiedProbesConfig {
 type:string;
 presentation:'individual'|'collective';
 individual:ProbeConfig;
 collective:ProbesConfig;
 grid_options?:Record<string,unknown>;
}
export function normalizeUnifiedProbes(input:unknown):UnifiedProbesConfig {
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Configuration objet attendue');
 const raw=input as Record<string,unknown>;
 const presentation=raw.presentation??'collective';
 if(presentation!=='individual'&&presentation!=='collective')throw new Error('Présentation invalide');
 const individual=normalizeProbeConfig(raw.individual??{});
 const collective=normalizeProbesConfig(raw.collective??raw);
 const grid=raw.grid_options;
 if(grid!==undefined&&(!grid||typeof grid!=='object'||Array.isArray(grid)))throw new Error('grid_options doit être un objet');
 return {type:'custom:flowio-probes-card',presentation,individual,collective,...(grid?{grid_options:grid as Record<string,unknown>}:{})};
}
