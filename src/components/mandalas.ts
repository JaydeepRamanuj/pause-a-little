// Eleven sacred-geometry mandala designs for the Raag palettes.
// Each is an SVG drawn with `currentColor`, so every palette's accent colour shines through.
// Opacity and stroke-width hierarchy distinguish primary contours from delicate filigree.
// Animation classes (m-ring, m-breathe, m-shimmer, m-draw, m-pulse, m-sway) live in index.css.
// The markup is built from constants only, so injecting it as HTML is safe.

export const MANDALA_IDS = [
  'lotus',
  'yantra',
  'peacock',
  'rangoli',
  'chakra',
  'flower',
  'kolam',
  'sun',
  'alpona',
  'nakshatra',
  'jharokha',
] as const;

export type MandalaId = (typeof MANDALA_IDS)[number];

export const MANDALA_NAMES: Record<MandalaId, string> = {
  lotus: 'Lotus',
  yantra: 'Yantra',
  peacock: 'Peacock',
  rangoli: 'Rangoli',
  chakra: 'Chakra',
  flower: 'Flower',
  kolam: 'Kolam',
  sun: 'Sun',
  alpona: 'Alpona',
  nakshatra: 'Nakshatra',
  jharokha: 'Jharokha',
};

const C = 500;
const TAU = Math.PI * 2;
const f = (n: number) => n.toFixed(1);

/** Point on a circle around the centre, with angle 0 at 12 o'clock. */
function pt(r: number, a: number): [number, number] {
  return [C + r * Math.sin(a), C - r * Math.cos(a)];
}

/** Smooth pointed petal from radius r0 to r1, half-width w. */
function petal(r0: number, r1: number, w: number) {
  const m = r0 + (r1 - r0) * 0.46;
  const tip = r0 + (r1 - r0) * 0.82;
  return (
    `M${C} ${f(C - r0)}` +
    ` C${f(C + w * 0.85)} ${f(C - m)} ${f(C + w * 0.72)} ${f(C - tip)} ${C} ${f(C - r1)}` +
    ` C${f(C - w * 0.72)} ${f(C - tip)} ${f(C - w * 0.85)} ${f(C - m)} ${C} ${f(C - r0)}Z`
  );
}

/** Rounded lotus petal with a gentle flared shoulder. */
function lotusPetal(r0: number, r1: number, w: number) {
  const mid = r0 + (r1 - r0) * 0.56;
  const neck = r0 + (r1 - r0) * 0.88;
  return (
    `M${C} ${f(C - r0)}` +
    ` C${f(C + w * 1.15)} ${f(C - mid)} ${f(C + w * 0.38)} ${f(C - neck)} ${C} ${f(C - r1)}` +
    ` C${f(C - w * 0.38)} ${f(C - neck)} ${f(C - w * 1.15)} ${f(C - mid)} ${C} ${f(C - r0)}Z`
  );
}

/** n copies of `draw`, rotated evenly around the centre. */
function ring(n: number, draw: (i: number) => string, offset = 0) {
  let s = '';
  for (let i = 0; i < n; i++) {
    s += `<g transform="rotate(${f(offset + (360 / n) * i)} ${C} ${C})">${draw(i)}</g>`;
  }
  return s;
}

/** Dots arranged on a circle of radius r. */
function dots(r: number, n: number, size: number, opacity = 0.85, cls = '') {
  let s = '';
  const cAttr = cls ? ` class="${cls}"` : '';
  for (let i = 0; i < n; i++) {
    const [x, y] = pt(r, (TAU * i) / n);
    s += `<circle${cAttr} cx="${f(x)}" cy="${f(y)}" r="${size}" fill="currentColor" fill-opacity="${opacity}" stroke="none"/>`;
  }
  return s;
}

/** Fine radial tick marks between r0 and r1. */
function ticks(r0: number, r1: number, n: number, opacity = 0.45, width = 0.8) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (TAU * i) / n;
    const [x0, y0] = pt(r0, a);
    const [x1, y1] = pt(r1, a);
    d += `M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}`;
  }
  return `<path d="${d}" stroke-width="${width}" stroke-opacity="${opacity}"/>`;
}

/** Scalloped halo path around radius r with n arches of height amp. */
function scallops(r: number, n: number, amp: number, opacity = 0.55, width = 0.9) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a0 = (TAU * i) / n;
    const a1 = (TAU * (i + 1)) / n;
    const am = (a0 + a1) / 2;
    const [x0, y0] = pt(r, a0);
    const [xc, yc] = pt(r + amp, am);
    const [x1, y1] = pt(r, a1);
    d += `${i === 0 ? `M${f(x0)} ${f(y0)}` : ''}Q${f(xc)} ${f(yc)} ${f(x1)} ${f(y1)}`;
  }
  return `<path d="${d}Z" stroke-width="${width}" stroke-opacity="${opacity}"/>`;
}

/** Regular star polygon connecting every `step`-th vertex. */
function starPath(r: number, n: number, step: number) {
  let d = '';
  const visited = new Set<number>();
  for (let start = 0; start < n; start++) {
    if (visited.has(start)) continue;
    let i = start;
    let first = true;
    while (!visited.has(i)) {
      visited.add(i);
      const [x, y] = pt(r, (TAU * i) / n);
      d += `${first ? 'M' : 'L'}${f(x)} ${f(y)}`;
      first = false;
      i = (i + step) % n;
    }
    d += 'Z';
  }
  return d;
}

/** Diamond-shaped jewel at radius r along the top axis. */
function diamond(r: number, h: number, w: number, fillOp = 0.12) {
  return `<path d="M${C} ${f(C - r - h)}L${f(C + w)} ${f(C - r)}L${C} ${f(C - r + h)}L${f(C - w)} ${f(C - r)}Z" fill="currentColor" fill-opacity="${fillOp}"/>`;
}

/** Equilateral triangle centred at C, pointing up or down. */
const triangle = (R: number, down: boolean, fillOp = 0.04, width = 1.2) => {
  const y = down ? -1 : 1;
  const pts = [
    [C, C - R * y],
    [C + R * 0.866, C + R * 0.5 * y],
    [C - R * 0.866, C + R * 0.5 * y],
  ].map(([x, yy]) => `${f(x)},${f(yy)}`).join(' ');
  return `<polygon points="${pts}" fill="currentColor" fill-opacity="${fillOp}" stroke-width="${width}"/>`;
};

// Depth: level 1 is the outermost ring and turns slowest, level 4 the innermost and quickest.
// Directions alternate. Durations are seconds per full revolution; playback rate is eased live in Scene.tsx.
const TURN = [0, 240, 165, 110, 72];
const spin = (level: 1 | 2 | 3 | 4 | number, reverse: boolean) =>
  `<g class="m-ring" style="--d:${TURN[Math.min(4, Math.max(1, level))]}s;--dir:${reverse ? 'reverse' : 'normal'}">`;

const svg = (body: string) =>
  `<svg viewBox="0 0 1000 1000" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" class="h-full w-full overflow-visible">${body}</svg>`;

// 1. Lotus: multi-layered sacred padma with veined petals, pearl rings and radiant stamens.
const lotus = () => svg(
  `<circle cx="${C}" cy="${C}" r="478" stroke-opacity=".35" stroke-width=".7"/>` +
  `${spin(1, true)}${scallops(448, 32, 22, 0.5, 0.9)}${dots(462, 32, 2.2, 0.65)}</g>` +
  `${spin(1, false)}${ring(16, i =>
    `<g class="m-breathe" style="animation-delay:${(-i * 0.45).toFixed(2)}s">` +
    `<path d="${lotusPetal(285, 444, 52)}" fill="currentColor" fill-opacity=".035"/>` +
    `<path d="${lotusPetal(312, 424, 30)}" stroke-opacity=".42" stroke-width=".75"/>` +
    `<line x1="${C}" y1="196" x2="${C}" y2="72" stroke-opacity=".38" stroke-width=".65"/>` +
    `<circle cx="${C}" cy="46" r="2.6" fill="currentColor" fill-opacity=".6" stroke="none"/>` +
    `</g>`,
  )}</g>` +
  `${spin(2, true)}${ring(16, () =>
    `<path d="${petal(210, 355, 34)}" fill="currentColor" fill-opacity=".03" stroke-opacity=".75"/>` +
    `<path d="${petal(235, 330, 15)}" stroke-opacity=".35" stroke-width=".7"/>`,
    11.25,
  )}</g>` +
  `<circle cx="${C}" cy="${C}" r="218" stroke-opacity=".6"/><circle cx="${C}" cy="${C}" r="204" stroke-opacity=".3" stroke-width=".7"/>` +
  `${spin(3, false)}${ring(8, i =>
    `<g class="m-breathe" style="animation-delay:${(-i * 0.7).toFixed(2)}s">` +
    `<path d="${lotusPetal(96, 232, 54)}" fill="currentColor" fill-opacity=".055" stroke-width="1.3"/>` +
    `<path d="${lotusPetal(116, 206, 26)}" stroke-opacity=".45" stroke-width=".75"/>` +
    `</g>`,
    22.5,
  )}</g>` +
  `${spin(4, true)}${ticks(96, 128, 32, 0.45, 0.75)}${dots(134, 24, 2.4, 0.72)}</g>` +
  `<circle cx="${C}" cy="${C}" r="94" stroke-opacity=".85"/><circle cx="${C}" cy="${C}" r="80" stroke-opacity=".42" stroke-width=".8"/>` +
  `${spin(4, false)}${ring(12, () => `<line x1="${C}" y1="422" x2="${C}" y2="444" stroke-opacity=".65" stroke-width=".9"/><circle cx="${C}" cy="418" r="2.2" fill="currentColor" stroke="none"/>`)}</g>` +
  `<circle class="m-pulse" cx="${C}" cy="${C}" r="28" fill="currentColor" fill-opacity=".14" stroke-width="1"/>` +
  `<circle class="m-pulse" cx="${C}" cy="${C}" r="11" fill="currentColor" stroke="none"/>`,
);

// 2. Yantra: Sri Yantra-inspired bhupura frame, lotus ring, interlocking sacred triangles & bindu.
const yantra = () => {
  const gate = (r: number, w: number, op: number) => {
    const t = r * 0.36;
    const g = r * 0.16;
    const b = r * 0.22;
    const d =
      `M${C - t} ${C - r} L${C - t} ${C - r - g} L${C - b} ${C - r - g} L${C - b} ${C - r}` +
      ` M${C + b} ${C - r} L${C + b} ${C - r - g} L${C + t} ${C - r - g} L${C + t} ${C - r}`;
    return `<g stroke-opacity="${op}" stroke-width="${w}">${ring(4, () => d)}</g>` +
      `<rect x="${C - r}" y="${C - r}" width="${r * 2}" height="${r * 2}" stroke-opacity="${op * 0.7}" stroke-width="${w * 0.85}" fill="none"/>`;
  };
  return svg(
    `<g class="m-ring" style="--d:320s;--dir:reverse">` +
    gate(352, 1.0, 0.42) +
    gate(334, 0.65, 0.28) +
    `</g>` +
    `<circle cx="${C}" cy="${C}" r="422" stroke-opacity=".6"/><circle cx="${C}" cy="${C}" r="392" stroke-opacity=".35" stroke-width=".75"/>` +
    `${spin(1, true)}${ring(16, () => `<path d="${lotusPetal(342, 418, 34)}" fill="currentColor" fill-opacity=".035" stroke-opacity=".7"/>`)}</g>` +
    `${spin(2, false)}${ring(8, () => `<path d="${lotusPetal(282, 342, 44)}" fill="currentColor" fill-opacity=".045" stroke-opacity=".75"/>`, 22.5)}</g>` +
    `<circle cx="${C}" cy="${C}" r="284" stroke-opacity=".65"/>` +
    `${[272, 224, 178, 134, 92].map((R, k) =>
      `${spin(Math.min(k + 2, 4), k % 2 === 1)}` +
      triangle(R, k % 2 === 1, 0.035, k < 2 ? 1.25 : 1.0) +
      triangle(R - 10, k % 2 === 1, 0, 0.55) +
      `</g>`,
    ).join('')}` +
    `${spin(2, true)}${dots(422, 24, 3.2, 0.65, 'm-shimmer')}</g>` +
    `${spin(3, false)}${ring(6, () => `<circle class="m-pulse" cx="${C}" cy="442" r="2.8" fill="currentColor" stroke="none"/>`)}</g>` +
    `<circle cx="${C}" cy="${C}" r="36" fill="currentColor" fill-opacity=".08" stroke-opacity=".65"/>` +
    `<circle class="m-pulse" cx="${C}" cy="${C}" r="10" fill="currentColor" stroke="none"/>`,
  );
};

// 3. Peacock: graceful feathered fan with iridescent triple-ring eyes, fine barbs and crown ring.
const peacockEye = (i: number) =>
  `<g class="m-shimmer" style="animation-delay:${(-i * 0.48).toFixed(2)}s">` +
  `<ellipse cx="${C}" cy="92" rx="34" ry="44" fill="currentColor" fill-opacity=".05" stroke-width="1.1"/>` +
  `<ellipse cx="${C}" cy="98" rx="22" ry="30" stroke-opacity=".7" stroke-width=".9"/>` +
  `<ellipse cx="${C}" cy="105" rx="11" ry="15" fill="currentColor" fill-opacity=".65" stroke="none"/>` +
  `<circle cx="${C}" cy="99" r="4" fill="currentColor" fill-opacity=".95" stroke="none"/>` +
  `</g>`;

const peacock = () => svg(
  `<circle cx="${C}" cy="${C}" r="478" stroke-opacity=".28" stroke-width=".65" stroke-dasharray="2 8"/>` +
  `${spin(1, false)}${ring(12, i =>
    `<g class="m-sway" style="animation-delay:${(-i * 0.7).toFixed(2)}s">` +
    `<path d="M500 370 C590 220 572 78 500 18 C428 78 410 220 500 370Z" fill="currentColor" fill-opacity=".025" stroke-width="1.1"/>` +
    `<line x1="500" y1="362" x2="500" y2="148" stroke-opacity=".55" stroke-width=".8"/>` +
    `<path d="M500 300 Q528 274 540 248 M500 300 Q472 274 460 248 M500 250 Q536 220 548 188 M500 250 Q464 220 452 188 M500 202 Q534 176 544 146 M500 202 Q466 176 456 146" stroke-opacity=".35" stroke-width=".65"/>` +
    peacockEye(i) +
    `</g>`,
  )}</g>` +
  `${spin(3, true)}${ring(12, () => `<path d="${lotusPetal(280, 412, 18)}" fill="currentColor" fill-opacity=".04" stroke-opacity=".65"/>${diamond(428, 12, 6, 0.2)}`, 15)}</g>` +
  `<circle cx="${C}" cy="${C}" r="276" stroke-opacity=".75"/><circle cx="${C}" cy="${C}" r="244" stroke-opacity=".45" stroke-width=".8"/>` +
  `${spin(2, true)}${scallops(244, 24, 16, 0.6, 0.85)}${dots(262, 36, 2.2, 0.7)}</g>` +
  `${spin(4, false)}${ring(12, () => `<path d="${petal(90, 212, 22)}" stroke-opacity=".55" stroke-width=".9"/>`)}</g>` +
  `<circle cx="${C}" cy="${C}" r="88" stroke-opacity=".8"/>` +
  `<circle class="m-pulse" cx="${C}" cy="${C}" r="22" fill="currentColor" fill-opacity=".22" stroke-width="1"/>` +
  `<circle class="m-pulse" cx="${C}" cy="${C}" r="9" fill="currentColor" stroke="none"/>`,
);

// 4. Rangoli: star polygons that draw themselves over a pearl grid, bordered by lotus diamonds.
const RANGOLI_RINGS: [number, number, number][] = [
  [120, 8, 3],
  [195, 12, 5],
  [270, 16, 5],
  [345, 24, 7],
  [418, 24, 9],
];

const rangoli = () => {
  let s = `<circle cx="${C}" cy="${C}" r="472" stroke-opacity=".35" stroke-width=".75"/>`;
  s += `${spin(1, false)}${ring(24, () => diamond(448, 22, 11, 0.08))}${dots(472, 48, 2, 0.55)}</g>`;
  RANGOLI_RINGS.forEach(([r, n, step], k) => {
    const d = starPath(r, n, step);
    s +=
      `${spin(1 + (k % 4), k % 2 === 0)}` +
      `<path class="m-draw" pathLength="1" stroke-opacity="${(0.55 + k * 0.08).toFixed(2)}" stroke-width="${k === 4 ? 1.25 : 0.95}" style="animation-delay:${(-k * 1.6).toFixed(1)}s" d="${d}"/>` +
      `${dots(r, n, 2.7, 0.72)}` +
      `</g>`;
  });
  s += `${spin(4, false)}${ring(8, i =>
    `<path class="m-breathe" style="animation-delay:${(-i * 0.55).toFixed(2)}s" d="${lotusPetal(36, 134, 28)}" fill="currentColor" fill-opacity=".07"/>`,
  )}</g>`;
  s += `<circle class="m-pulse" cx="${C}" cy="${C}" r="14" fill="currentColor" fill-opacity=".85" stroke="none"/>`;
  return svg(s);
};

// 5. Chakra: ornate Dharmachakra with double rim, lotus scallops, 24 tapered spokes & radiant hub.
const chakra = () => {
  const spoke = () =>
    `<path d="M494 404 L497.5 112 L500 84 L502.5 112 L506 404 Z" fill="currentColor" fill-opacity=".06" stroke-width=".9"/>` +
    `<circle cx="${C}" cy="242" r="4.5" fill="currentColor" fill-opacity=".5" stroke="none"/>`;
  return svg(
    `<circle cx="${C}" cy="${C}" r="476" stroke-width="1.35" stroke-opacity=".8"/>` +
    `<circle cx="${C}" cy="${C}" r="452" stroke-opacity=".6"/>` +
    `<circle cx="${C}" cy="${C}" r="418" stroke-width="1.25" stroke-opacity=".75"/>` +
    `${spin(1, false)}${scallops(452, 48, 18, 0.5, 0.75)}${ticks(418, 452, 72, 0.38, 0.65)}${dots(435, 24, 4.2, 0.85)}</g>` +
    `${spin(2, true)}${ring(24, spoke)}</g>` +
    `${spin(3, false)}${ring(12, i =>
      `<g class="m-breathe" style="animation-delay:${(-i * 0.5).toFixed(2)}s">` +
      `<circle cx="${C}" cy="238" r="24" fill="currentColor" fill-opacity=".05" stroke-width="1"/>` +
      `<circle cx="${C}" cy="238" r="10" stroke-opacity=".55" stroke-width=".75"/>` +
      `</g>`,
    )}</g>` +
    `<circle cx="${C}" cy="${C}" r="118" stroke-opacity=".65"/>` +
    `<circle cx="${C}" cy="${C}" r="94" stroke-width="1.3" stroke-opacity=".85"/>` +
    `${spin(4, true)}${ring(8, () => `<path d="${petal(34, 88, 18)}" fill="currentColor" fill-opacity=".09" stroke-width=".9"/>`)}</g>` +
    `<circle cx="${C}" cy="${C}" r="36" fill="currentColor" fill-opacity=".14" stroke-width="1"/>` +
    `<circle class="m-pulse" cx="${C}" cy="${C}" r="14" fill="currentColor" stroke="none"/>`,
  );
};

// 6. Flower: sacred Flower of Life with overlapping vesica piscis rings, outer halo & glowing hexagram.
const flower = () => {
  const seed = (r: number, off: number, op: number) =>
    ring(6, i =>
      `<circle class="m-breathe" style="animation-delay:${(-i * 0.75).toFixed(2)}s" cx="${C}" cy="${f(C - r)}" r="${r}" stroke-opacity="${op}" stroke-width="${op > 0.6 ? 1.15 : 0.7}"/>`,
      off,
    );
  return svg(
    `<circle cx="${C}" cy="${C}" r="478" stroke-width="1.25" stroke-opacity=".65"/>` +
    `<circle cx="${C}" cy="${C}" r="460" stroke-opacity=".38" stroke-width=".75"/>` +
    `${spin(1, false)}${scallops(422, 36, 20, 0.45, 0.75)}${dots(469, 36, 2.4, 0.7)}</g>` +
    `${spin(1, true)}${ring(12, () => `<circle cx="${C}" cy="240" r="165" stroke-opacity=".32" stroke-width=".7"/>`, 15)}</g>` +
    `<circle cx="${C}" cy="${C}" r="306" stroke-width="1.15" stroke-opacity=".75"/>` +
    `${spin(2, false)}${seed(150, 0, 0.85)}</g>` +
    `${spin(3, true)}${seed(150, 30, 0.55)}</g>` +
    `${spin(4, false)}<path d="${starPath(152, 6, 2)}" stroke-opacity=".6" stroke-width=".95"/>${dots(152, 6, 3.8, 0.8)}</g>` +
    `<circle class="m-pulse" cx="${C}" cy="${C}" r="22" fill="currentColor" fill-opacity=".14"/>` +
    `<circle class="m-pulse" cx="${C}" cy="${C}" r="9" fill="currentColor" stroke="none"/>`,
  );
};

// 7. Kolam: crisp diamond-framed sikku kolam with continuous interlaced loops and lotus corner caps.
const kolam = () => {
  const G = 7;
  const step = 96;
  const start = C - ((G - 1) / 2) * step;
  let dotsSvg = '';
  let curves = '';
  let k = 0;
  for (let i = 0; i < G; i++) {
    for (let j = 0; j < G; j++) {
      // mask corners slightly for an authentic rounded kolam silhouette
      const dist = Math.abs(i - 3) + Math.abs(j - 3);
      if (dist > 4) continue;
      dotsSvg += `<circle cx="${start + i * step}" cy="${start + j * step}" r="${dist === 0 ? 4.5 : 3.2}" fill="currentColor" fill-opacity="${dist === 0 ? 0.95 : 0.7}" stroke="none"/>`;
    }
  }
  for (let i = 0; i < G - 1; i++) {
    for (let j = 0; j < G - 1; j++) {
      const cx = start + (i + 0.5) * step;
      const cy = start + (j + 0.5) * step;
      const dC = Math.hypot(cx - C, cy - C);
      if (dC > 270) continue;
      const x0 = start + i * step;
      const y0 = start + j * step;
      const x1 = x0 + step;
      const y1 = y0 + step;
      const off = 28;
      curves += `<path class="m-draw" pathLength="1" stroke-width="1.15" stroke-opacity=".8" style="animation-delay:${(-(k++) * 0.42).toFixed(2)}s" d="M${x0} ${y0} Q${f(cx + off)} ${f(cy - off)} ${x1} ${y1}"/>`;
      curves += `<path class="m-draw" pathLength="1" stroke-width="1.15" stroke-opacity=".55" style="animation-delay:${(-(k++) * 0.42).toFixed(2)}s" d="M${x1} ${y0} Q${f(cx - off)} ${f(cy - off)} ${x0} ${y1}"/>`;
    }
  }
  return svg(
    `<circle cx="${C}" cy="${C}" r="472" stroke-opacity=".4" stroke-width=".8"/>` +
    `${spin(1, true)}${scallops(436, 24, 24, 0.55, 0.9)}${ring(8, () => `<path d="${lotusPetal(360, 444, 28)}" fill="currentColor" fill-opacity=".04" stroke-opacity=".65"/>`, 22.5)}${dots(472, 32, 2.2, 0.6)}</g>` +
    `${spin(2, false)}${dotsSvg}${curves}</g>` +
    `${spin(4, true)}<circle cx="${C}" cy="${C}" r="360" stroke-opacity=".35" stroke-width=".8" stroke-dasharray="3 9"/></g>` +
    `<circle class="m-pulse" cx="${C}" cy="${C}" r="11" fill="currentColor" stroke="none"/>`,
  );
};

// 8. Sun: Surya mandala with alternating flame rays, needle rays, solar corona & inner lotus.
const sun = () => {
  const flame = () =>
    `<path d="M500 218 C524 176 488 120 500 26 C512 120 476 176 500 218Z" fill="currentColor" fill-opacity=".08" stroke-width="1.05"/>`;
  const spike = () =>
    `<path d="M489 218 L500 60 L511 218 Z" fill="currentColor" fill-opacity=".045" stroke-opacity=".75" stroke-width=".9"/>`;
  return svg(
    `<circle cx="${C}" cy="${C}" r="478" stroke-opacity=".28" stroke-width=".7"/>` +
    `${spin(1, false)}${ring(16, flame)}${ring(16, spike, 11.25)}</g>` +
    `<circle cx="${C}" cy="${C}" r="286" stroke-width="1.3" stroke-opacity=".8"/>` +
    `<circle cx="${C}" cy="${C}" r="264" stroke-opacity=".45" stroke-width=".75"/>` +
    `${spin(2, true)}${ticks(264, 286, 64, 0.55, 0.75)}${dots(298, 32, 2.3, 0.75)}</g>` +
    `${spin(3, false)}${ring(16, i =>
      `<path class="m-breathe" style="animation-delay:${(-i * 0.42).toFixed(2)}s" d="${lotusPetal(116, 250, 32)}" fill="currentColor" fill-opacity=".05" stroke-width="1.05"/>`,
    )}</g>` +
    `${spin(4, true)}${ring(8, () => `<path d="${petal(72, 160, 16)}" stroke-opacity=".6" stroke-width=".85"/>`, 22.5)}</g>` +
    `<circle cx="${C}" cy="${C}" r="112" stroke-opacity=".8"/>` +
    `<circle class="m-pulse" cx="${C}" cy="${C}" r="66" fill="currentColor" fill-opacity=".11" stroke-width="1"/>` +
    `<circle class="m-pulse" cx="${C}" cy="${C}" r="24" fill="currentColor" fill-opacity=".45" stroke="none"/>`,
  );
};

// 9. Alpona (new): Bengali sacred rice-paste art — swirling festoons, fern fronds & dot arcs.
const alpona = () => {
  const festoon = (i: number) =>
    `<g class="m-breathe" style="animation-delay:${(-i * 0.65).toFixed(2)}s">` +
    `<path d="M500 220 C562 212 586 130 500 72 C414 130 438 212 500 220Z" fill="currentColor" fill-opacity=".03" stroke-width="1.15"/>` +
    `<path d="M500 202 C540 192 552 138 500 96 C448 138 460 192 500 202Z" stroke-opacity=".55" stroke-width=".8"/>` +
    `<path d="M500 176 C518 164 516 142 500 124 C484 142 482 164 500 176Z" fill="currentColor" fill-opacity=".12" stroke-width=".75"/>` +
    `<circle cx="${C}" cy="52" r="4.5" fill="currentColor" fill-opacity=".8" stroke="none"/>` +
    `<circle cx="468" cy="64" r="2.2" fill="currentColor" fill-opacity=".55" stroke="none"/>` +
    `<circle cx="532" cy="64" r="2.2" fill="currentColor" fill-opacity=".55" stroke="none"/>` +
    `</g>`;
  return svg(
    `${spin(1, false)}${scallops(456, 24, 24, 0.45, 0.8)}${scallops(430, 48, 12, 0.38, 0.7)}${dots(476, 48, 2, 0.55)}</g>` +
    `${spin(2, true)}${ring(8, festoon)}</g>` +
    `${spin(3, false)}${ring(8, () =>
      `<path class="m-draw" pathLength="1" d="M500 248 Q536 168 500 84" stroke-opacity=".55" stroke-width=".85"/>` +
      `<circle cx="500" cy="70" r="3" fill="currentColor" stroke="none"/>`,
      22.5,
    )}</g>` +
    `<circle cx="${C}" cy="${C}" r="268" stroke-width="1.2" stroke-opacity=".75"/>` +
    `<circle cx="${C}" cy="${C}" r="244" stroke-opacity=".42" stroke-width=".75" stroke-dasharray="4 6"/>` +
    `${spin(3, true)}${ring(12, () => `<path d="${lotusPetal(122, 232, 34)}" fill="currentColor" fill-opacity=".045" stroke-width="1"/>`)}</g>` +
    `${spin(4, false)}${dots(118, 24, 2.4, 0.8)}${ring(6, () => `<path d="${petal(24, 96, 22)}" fill="currentColor" fill-opacity=".1" stroke-width=".9"/>`)}</g>` +
    `<circle class="m-pulse" cx="${C}" cy="${C}" r="13" fill="currentColor" stroke="none"/>`,
  );
};

// 10. Nakshatra (new): celestial star-chart with astrolabe rings, crescents & twinkling constellations.
const nakshatra = () => {
  const crescent = (i: number) =>
    `<g class="m-shimmer" style="animation-delay:${(-i * 0.7).toFixed(2)}s">` +
    `<path d="M500 100 A28 28 0 1 0 500 156 A20 20 0 1 1 500 100Z" fill="currentColor" fill-opacity=".22" stroke-width=".9"/>` +
    `</g>`;
  return svg(
    `<circle cx="${C}" cy="${C}" r="476" stroke-width="1.15" stroke-opacity=".7"/>` +
    `<circle cx="${C}" cy="${C}" r="446" stroke-opacity=".4" stroke-width=".7"/>` +
    `${spin(1, false)}${ticks(446, 476, 120, 0.36, 0.6)}${ring(12, () => `<line x1="${C}" y1="24" x2="${C}" y2="66" stroke-width="1.2" stroke-opacity=".8"/>`)}</g>` +
    `${spin(1, true)}<path d="${starPath(420, 12, 5)}" stroke-opacity=".5" stroke-width=".95"/>${dots(420, 12, 3.8, 0.85, 'm-shimmer')}</g>` +
    `${spin(2, false)}${ring(8, crescent, 22.5)}<circle cx="${C}" cy="${C}" r="372" stroke-opacity=".35" stroke-width=".7" stroke-dasharray="2 10"/></g>` +
    `${spin(3, true)}<path d="${starPath(292, 8, 3)}" fill="currentColor" fill-opacity=".035" stroke-width="1.25"/>${dots(292, 8, 3.2, 0.9)}</g>` +
    `<circle cx="${C}" cy="${C}" r="224" stroke-opacity=".5" stroke-width=".8"/>` +
    `${spin(4, false)}<path d="${starPath(210, 12, 5)}" stroke-opacity=".65" stroke-width=".85"/>${ring(12, () => `<circle cx="${C}" cy="340" r="2.2" fill="currentColor" fill-opacity=".75" stroke="none"/>`)}</g>` +
    `<circle cx="${C}" cy="${C}" r="94" stroke-opacity=".75" stroke-dasharray="2 6"/>` +
    `<circle class="m-pulse" cx="${C}" cy="${C}" r="18" fill="currentColor" fill-opacity=".18" stroke-width=".9"/>` +
    `<circle class="m-pulse" cx="${C}" cy="${C}" r="6.5" fill="currentColor" stroke="none"/>`,
  );
};

// 11. Jharokha (new): Rajasthani carved lattice rosette with scalloped Mughal arches & filigree.
const jharokha = () => {
  const arch = (i: number) =>
    `<g class="m-breathe" style="animation-delay:${(-i * 0.5).toFixed(2)}s">` +
    `<path d="M446 218 L446 126 C446 78 482 64 500 32 C518 64 554 78 554 126 L554 218 Z" fill="currentColor" fill-opacity=".03" stroke-width="1.15"/>` +
    `<path d="M460 210 L460 132 C460 92 486 80 500 54 C514 80 540 92 540 132 L540 210 Z" stroke-opacity=".5" stroke-width=".75"/>` +
    `<circle cx="${C}" cy="116" r="14" stroke-opacity=".55" stroke-width=".8"/>` +
    `<circle cx="${C}" cy="116" r="4.5" fill="currentColor" fill-opacity=".65" stroke="none"/>` +
    `<line x1="${C}" y1="130" x2="${C}" y2="210" stroke-opacity=".4" stroke-width=".7"/>` +
    `</g>`;
  return svg(
    `<circle cx="${C}" cy="${C}" r="478" stroke-width="1.25" stroke-opacity=".75"/>` +
    `<circle cx="${C}" cy="${C}" r="466" stroke-opacity=".35" stroke-width=".7"/>` +
    `${spin(1, false)}${ring(12, arch)}</g>` +
    `<circle cx="${C}" cy="${C}" r="282" stroke-width="1.25" stroke-opacity=".8"/>` +
    `${spin(2, true)}${scallops(256, 24, 24, 0.55, 0.85)}${dots(282, 36, 2.4, 0.72)}</g>` +
    `${spin(3, false)}${ring(12, () =>
      `<path d="M500 390 C534 360 534 300 500 264 C466 300 466 360 500 390Z" fill="currentColor" fill-opacity=".04" stroke-width=".95"/>` +
      diamond(328, 12, 7, 0.16),
      15,
    )}</g>` +
    `<circle cx="${C}" cy="${C}" r="112" stroke-opacity=".8"/>` +
    `${spin(4, true)}${ring(8, () => `<path d="${lotusPetal(30, 100, 22)}" fill="currentColor" fill-opacity=".08" stroke-width=".9"/>`)}</g>` +
    `<circle class="m-pulse" cx="${C}" cy="${C}" r="20" fill="currentColor" fill-opacity=".18" stroke-width="1"/>` +
    `<circle class="m-pulse" cx="${C}" cy="${C}" r="8" fill="currentColor" stroke="none"/>`,
  );
};

const BUILD: Record<MandalaId, () => string> = {
  lotus,
  yantra,
  peacock,
  rangoli,
  chakra,
  flower,
  kolam,
  sun,
  alpona,
  nakshatra,
  jharokha,
};

const CACHE = new Map<MandalaId, string>();

export function mandalaSvg(id: MandalaId): string {
  let s = CACHE.get(id);
  if (!s) {
    s = BUILD[id]();
    CACHE.set(id, s);
  }
  return s;
}
