import { svg } from 'lit';
export function filtrationGraphic(active: boolean, color: string) {
  return svg`<svg viewBox="0 0 340 190" role="img" aria-label="Pompe de filtration">
    <path d="M0 125 H78 M123 78 V34 H340" stroke="#718494" stroke-width="20" fill="none" stroke-linejoin="round"/>
    <path class=${active?'water moving':'water'} d="M0 125 H78 M123 78 V34 H340" stroke=${active?color:'#a0adb5'} stroke-width="9" fill="none" stroke-linejoin="round"/>
    <rect x="70" y="156" width="230" height="9" rx="4" fill="#75828c"/>
    <rect x="147" y="89" width="145" height="62" rx="13" fill="#344b5a"/>
    ${Array.from({length:6},(_,i)=>svg`<rect x="165" y=${96+i*8} width="103" height="3" rx="1.5" fill="#8196a6"/>`)}
    <circle cx="125" cy="120" r="44" fill="#52677a" stroke="#263b49" stroke-width="3"/>
    <circle cx="125" cy="120" r="30" fill="#192d3a" stroke="#9fb4c0" stroke-width="3"/>
    <g class=${active?'rotor moving':'rotor'}>${[0,60,120,180,240,300].map(a=>svg`<path d="M125 120 Q119 103 131 96 Q141 111 125 120" fill=${active?color:'#72818b'} transform=${'rotate('+a+' 125 120)'}/>`)}</g>
    <circle cx="125" cy="120" r="6" fill="#c1d0da"/>
  </svg>`;
}
