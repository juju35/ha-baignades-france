// Background of the 90 px header, kept to its right edge: the landmark, the flag and the boat stand in the last 210
// pixels, and only the sky and the hills pass behind the title.
const coastCache = new Map();
const repeatArt = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');
export function scene(night, warning, mini = false) {
  const key = [night, warning, mini].join('-');
  if (coastCache.has(key)) return coastCache.get(key);
  const c = (day, dark) => (night ? dark : day);
  const gradient = (id, a, b, horizontal = false) =>
    `<linearGradient id="${id}" x2="${horizontal ? 1 : 0}" y2="${horizontal ? 0 : 1}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const white = c('#fff8e7', '#a1b3c9'),
    roof = c('#fb704b', '#ad4856'),
    shade = c('#883f3d', '#492e4a');
  const tower = `<g transform="translate(248 0)">
    <path d="M-21 75L-13 30H13L21 75Z" fill="url(#limewash)" stroke="${c('#a78d72', '#455174')}"/>
    <path fill="url(#paint)" d="M-14 37H14L16 47H-16Z M-18 59H18L20 69H-20Z"/>
    <path d="M-13 31H13L14 36H-14Z" fill="#192d49" opacity=".34"/>
    <path d="M-18 29H18V32H-18Z M-10 14H10V26H-10Z" fill="#253b56"/>
    <path fill="${c('#92dceb', '#ffcb5c')}" d="M-8 16h4v8h-4zM-2 16h5v8h-5zM5 16h3v8H5z"/>
    <path d="M-12 15Q0 0 12 15Z" fill="url(#paint)"/><path d="M0 5v5M-17 30v-7h34v7M-12 23v6M12 23v6M-6 23v6M6 23v6" stroke="#243754" stroke-width="1.3" fill="none"/>
    <path d="M-3 74v-8a4 4 0 0 1 8 0v8M-2 50h5v6h-5zM-2 39h5v6h-5z" fill="#23374a"/>
    <path d="M-1 51h3v4h-3zM-1 40h3v4h-3z" fill="${c('#8ec8d4', '#ffcb75')}"/>
    <path d="M-12 37l-4 24" stroke="white" opacity=".35" stroke-width="2"/>
    ${night ? '<path d="M9 17L118 5V35L9 22Z" fill="url(#beam)"/>' : ''}
  </g>`;
  const hut = `<g transform="translate(246 0)">
    <path d="M-26 72V37L0 14L26 37V72Z" fill="url(#boards)"/>
    <path d="M-26 37L0 14L26 37V43L0 22L-26 43Z" fill="#253751" opacity=".5"/>
    <path d="M-31 38L0 12L31 38" stroke="${white}" stroke-width="5" fill="none"/>
    <path d="M-29 34L0 9L29 34" stroke="${roof}" stroke-width="3" fill="none"/>
    <rect x="-14" y="34" width="28" height="37" fill="#17516a" stroke="${white}" stroke-width="2"/>
    <path d="M-10 38h9v10h-9zM1 38h9v10H1z" fill="${c('#99d7dc', '#ffc262')}"/>
    <path d="M-10 52h20v15h-20z" fill="none" stroke="#32839c"/>
    <circle cx="9" cy="55" r="1.5" fill="#f3bd77"/>
    <circle cx="-24" cy="54" r="9" stroke="white" stroke-width="4" fill="none"/>
    <circle cx="-24" cy="54" r="9" stroke="#ef533d" stroke-dasharray="7 7.14" stroke-width="4" fill="none"/>
    <path d="M-31 72h62v4h-62z" fill="#805348"/>
  </g>`;
  const drawing = `<svg aria-hidden="true" class="sea" viewBox="-770 0 1200 90" preserveAspectRatio="xMaxYMax slice">
  <defs>
    ${gradient('sky', c('#68bce6', '#142045'), c('#ffefcb', '#8c82a3'))}
    ${gradient('sea', c('#218dab', '#1b4268'), c('#70dac9', '#387a89'))}
    ${gradient('beach', c('#fbe2b0', '#717791'), c('#dcaa6b', '#424966'))}
    ${gradient('limewash', white, c('#c3b39a', '#4c577a'), true)}
    ${gradient('paint', roof, shade, true)}
    <linearGradient id="beam"><stop stop-color="#ffe2a0" stop-opacity=".48"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></linearGradient>
    <pattern id="boards" width="9" height="6" patternUnits="userSpaceOnUse"><rect width="9" height="6" fill="${c('#2e99b1', '#206580')}"/><path stroke="${white}" stroke-width="4" d="M3 0v6"/><path stroke="#16384c" opacity=".4" d="M8 0v6"/></pattern>
    <pattern id="ripple" width="81" height="13" patternUnits="userSpaceOnUse"><path d="M0 4h15m4 0h3m8 6h21m6-8h8m1 5h9" stroke="#e1fff7" stroke-width="1.1" opacity=".47"/></pattern>
    <pattern id="sand" width="43" height="7" patternUnits="userSpaceOnUse"><path d="M4 3l2 1m18-1h4m-13 3h2m17-4l1-1" stroke="#6b4d38" opacity=".42"/><path stroke="#fff4cc" d="M12 2h3m15 4h4"/></pattern>
  </defs>
  <rect x="-770" width="1200" height="59" fill="url(#sky)"/>
  ${
    night
      ? repeatArt(
          60,
          (i) => `<circle cx="${((i * 173) % 1200) - 770}" cy="${3 + ((i * 29) % 33)}" r="${i % 4 ? 0.65 : 1}" fill="#f9f8dc"/>`,
        )
      : repeatArt(
          8,
          (i) =>
            `<g transform="translate(${-690 + i * 134} ${14 + ((i * 7) % 13)})"><path d="M0 7Q3 1 14 2Q25-13 39 2Q51 0 55 7Z" fill="#fffdf3"/><path d="M0 7Q22 2 32 6L55 7Z" fill="#b9dbe5"/></g>`,
        )
  }
  <circle cx="206" cy="15" r="12" fill="${c('#ffe08a', '#fff3ce')}"/>
  <path d="M-770 31H40Q68 46 109 33T210 47Q240 36 274 45T360 38T450 34T535 45L860 30V57H-770Z" fill="${c('#80a8af', '#424975')}"/>
  <path d="M-770 36L50 40L103 34L165 50L230 47L270 55L375 44L433 32L535 46H860V58H-770Z" fill="${c('#417f80', '#273c5c')}"/>
  <rect x="-770" y="51" width="1200" height="39" fill="url(#sea)"/><rect class="rip" x="-851" y="51" width="1362" height="39" fill="url(#ripple)"/>
  <path d="M195 53h21m-18 4h14m-20 4h27m-21 4h14m-17 3h20" stroke="#ffe6aa" opacity=".8" stroke-width="1.6"/>
  <g transform="translate(341 33)"><g class="boat"><path d="M0 20V-6" stroke="#3b5267"/><path d="M-2-5L-17 16H-2Z" fill="${white}"/><path d="M2 0L13 16H2Z" fill="${roof}"/><path d="M-20 18h37l-6 5h-26z" fill="#1e405b"/><path d="M-15 24h27" stroke="#a9eee3"/></g></g>
  <path d="M-770 63H36Q82 51 142 62T246 76T405 67L610 63H860V90H-770Z" fill="url(#beach)" stroke="${white}" stroke-width="2"/>
  <ellipse cx="250" cy="75" rx="48" ry="3" fill="#513334" opacity=".32"/>
  ${mini ? hut : tower}
  <path d="M282 77V18" stroke="#69453b" stroke-width="3"/><path d="M281 76V18" stroke="#ffdfa1"/>
  <g class="flag"><path d="M283 19c12-5 17 6 31 1l-5 9 5 7c-14 5-19-6-31-1z" fill="${warning ? '#e12637' : '#64738b'}"/>
  <path d="M283 20c12-5 17 6 30 1" stroke="#fff" opacity=".6" fill="none"/>
  ${warning ? '<path d="M296 22v7m0 1v2" stroke="#fff" stroke-width="2.4"/>' : ''}</g>
  <g transform="translate(387 65) rotate(12)"><path d="M0 13v-42" stroke="#765345" stroke-width="2"/><path d="M-30-10Q0-45 30-10Z" fill="${roof}"/><path d="M-19-10Q-9-28 0-27Q9-28 19-10H8L0-27L-8-10Z" fill="${white}"/><path d="M-30-10h60" stroke="${shade}" stroke-width="2"/></g>
  ${repeatArt(8, (i) => `<g transform="translate(${(i < 4 ? 196 : 352) + i * 9} ${79 + (i % 3) * 3})"><path d="M0 0q1-11-8-16Q1-12 1-3Q4-17 9-17Q3-7 3 0" fill="${c('#54744e', '#23454d')}"/><path d="M1 0Q-1-12-5-23" stroke="${c('#a2ae54', '#518276')}" stroke-width="2" fill="none"/></g>`)}
  <path d="M-770 84H860V90H-770Z" fill="${c('#d7a268', '#41425d')}"/><path d="M-770 84H860V90H-770Z" fill="url(#sand)"/><path d="M-770 84H860" stroke="${white}" opacity=".72"/>
  </svg>`;
  coastCache.set(key, drawing);
  return drawing;
}
