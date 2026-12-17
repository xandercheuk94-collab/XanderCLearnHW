import { TRAITS, isDominant } from './model.js';
import { QUANTITATIVE_TRAITS, measureTrait } from './quantitative.js';

// A shared absolute scale reflects observed body size, including environment.
export function beetleSVG(beetle) {
  const [moss, spots, long] = TRAITS.map(t => isDominant(beetle, t));
  const shell = moss ? '#80b797' : '#edb66a';
  const dark = moss ? '#244b3f' : '#73502e';
  const limbs = moss ? '#93b99e' : '#d8aa6e';
  const tip = long ? 7 : 23;
  const size = measureTrait(beetle, QUANTITATIVE_TRAITS.find(t => t.key === 'size')).observed;
  return `<svg viewBox="0 0 120 130" aria-hidden="true" class="beetle-art">
    <g transform="translate(60 65) scale(${size / 18}) translate(-60 -65)">
    <ellipse cx="60" cy="104" rx="31" ry="9" fill="#000" opacity=".12"/>
    <g fill="none" stroke="${limbs}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M41 60 25 51 18 56 M40 78 20 77 13 85 M43 94 29 106 21 108 M79 60 95 51 102 56 M80 78 100 77 107 85 M77 94 91 106 99 108"/>
      <path d="M51 34 Q40 25 38 ${tip} M69 34 Q80 25 82 ${tip}"/>
    </g>
    <g fill="${limbs}"><circle cx="38" cy="${tip}" r="3"/><circle cx="82" cy="${tip}" r="3"/></g>
    <g fill="${dark}">
      <ellipse cx="60" cy="37" rx="16" ry="15"/>
      <ellipse cx="60" cy="55" rx="25" ry="19"/></g>
    <ellipse cx="60" cy="79" rx="31" ry="36" fill="${shell}" stroke="${dark}" stroke-width="2.5"/>
    <path d="M60 46V113" stroke="${dark}" stroke-width="2" opacity=".65"/>
    <path d="M41 62Q35 79 42 91" fill="none" stroke="white" stroke-width="5" stroke-linecap="round" opacity=".22"/>
    ${spots ? [ [47,65], [73,65], [44,82], [76,82], [49,98], [71,98] ].map(([x,y]) => `<ellipse cx="${x}" cy="${y}" rx="4.5" ry="5.5" fill="${dark}" opacity=".85"/>`).join('') : ''}
    <circle cx="54" cy="33" r="2.3" fill="#f4f4d5"/><circle cx="66" cy="33" r="2.3" fill="#f4f4d5"/>
    </g></svg>`;
}
