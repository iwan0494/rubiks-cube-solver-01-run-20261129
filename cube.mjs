// Cube model for the Rubik's Cube solver entry.
// A cube is kept in cubie form: corner permutation/orientation (cp/co, 8 corners)
// and edge permutation/orientation (ep/eo, 12 edges). Facelet strings use
// Kociemba's order: faces U, R, F, D, L, B, nine facelets each, read row by
// row as the face is seen from outside, U up for R, F, L and B, F at the
// bottom of U's picture and F at the top of D's. The solved cube is
// UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB.
// The face turns below are the standard Kociemba/cubejs cubie tables.

export const FACES = 'URFDLB';

// Corner slots in order: URF UFL ULB UBR DFR DLF DBL DRB.
// Edge slots in order: UR UF UL UB DR DF DL DB FR FL BL BR.
const C = (cp, co, ep, eo) => ({ cp, co, ep, eo });
export const BASIC = [
  // U: corners UBR URF UFL ULB, no twist; edges UB UR UF UL.
  C([3, 0, 1, 2, 4, 5, 6, 7], [0, 0, 0, 0, 0, 0, 0, 0], [3, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
  // R: corners DFR UFL ULB URF DRB DLF DBL UBR; edges FR UF UL UB BR DF DL DB DR FL BL UR.
  C([4, 1, 2, 0, 7, 5, 6, 3], [2, 0, 0, 1, 1, 0, 0, 2], [8, 1, 2, 3, 11, 5, 6, 7, 4, 9, 10, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
  // F: corners UFL DLF ULB UBR URF DFR DBL DRB; edges UR FL UL UB DR FR DL DB UF DF BL BR; flips UF DF FR FL.
  C([1, 5, 2, 3, 0, 4, 6, 7], [1, 2, 0, 0, 2, 1, 0, 0], [0, 9, 2, 3, 4, 8, 6, 7, 1, 5, 10, 11], [0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0]),
  // D: corners URF UFL ULB UBR DLF DBL DRB DFR; edges UR UF UL UB DF DL DB DR.
  C([0, 1, 2, 3, 5, 6, 7, 4], [0, 0, 0, 0, 0, 0, 0, 0], [0, 1, 2, 3, 5, 6, 7, 4, 8, 9, 10, 11], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
  // L: corners URF ULB DBL UBR DFR UFL DLF DRB; edges UR UF BL UB DR DF FL DB FR UL DL BR.
  C([0, 2, 6, 3, 4, 1, 5, 7], [0, 1, 2, 0, 0, 2, 1, 0], [0, 1, 10, 3, 4, 5, 9, 7, 8, 2, 6, 11], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
  // B: corners URF UFL UBR DRB DFR DLF ULB DBL; edges UR UF UL BR DR DF DL BL FR FL UB DB; flips UB DB BL BR.
  C([0, 1, 3, 7, 4, 5, 2, 6], [0, 0, 1, 2, 0, 0, 2, 1], [0, 1, 2, 11, 4, 5, 6, 10, 8, 9, 3, 7], [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1]),
];

// Facelet positions: [face, number 1..9] for each corner (3 facelets) and edge (2).
const at = (face, n) => FACES.indexOf(face) * 9 + (n - 1);
const CORNER_FACELET = [
  [[ 'U', 9], ['R', 1], ['F', 3]], [['U', 7], ['F', 1], ['L', 3]],
  [['U', 1], ['L', 1], ['B', 3]], [['U', 3], ['B', 1], ['R', 3]],
  [['D', 3], ['F', 9], ['R', 7]], [['D', 1], ['L', 9], ['F', 7]],
  [['D', 7], ['B', 9], ['L', 7]], [['D', 9], ['R', 9], ['B', 7]],
].map((tri) => tri.map(([f, n]) => at(f, n)));
const EDGE_FACELET = [
  [['U', 6], ['R', 2]], [['U', 8], ['F', 2]], [['U', 4], ['L', 2]], [['U', 2], ['B', 2]],
  [['D', 6], ['R', 8]], [['D', 2], ['F', 8]], [['D', 4], ['L', 8]], [['D', 8], ['B', 8]],
  [['F', 6], ['R', 4]], [['F', 4], ['L', 6]], [['B', 6], ['L', 4]], [['B', 4], ['R', 6]],
].map((pair) => pair.map(([f, n]) => at(f, n)));
const CORNER_COLOR = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'];
const EDGE_COLOR = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'];

export class Cube {
  constructor(o) {
    this.cp = o ? o.cp.slice() : [0, 1, 2, 3, 4, 5, 6, 7];
    this.co = o ? o.co.slice() : [0, 0, 0, 0, 0, 0, 0, 0];
    this.ep = o ? o.ep.slice() : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    this.eo = o ? o.eo.slice() : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  }
  clone() { return new Cube(this); }
  cornerMultiply(m) {
    const cp = new Array(8);
    const co = new Array(8);
    for (let to = 0; to < 8; to++) {
      const from = m.cp[to];
      cp[to] = this.cp[from];
      co[to] = (this.co[from] + m.co[to]) % 3;
    }
    this.cp = cp;
    this.co = co;
    return this;
  }
  edgeMultiply(m) {
    const ep = new Array(12);
    const eo = new Array(12);
    for (let to = 0; to < 12; to++) {
      const from = m.ep[to];
      ep[to] = this.ep[from];
      eo[to] = (this.eo[from] + m.eo[to]) % 2;
    }
    this.ep = ep;
    this.eo = eo;
    return this;
  }
  // Move number m: face * 3 + power (0 quarter, 1 half, 2 counter-quarter).
  turn(m) {
    const face = BASIC[(m / 3) | 0];
    for (let k = 0; k <= m % 3; k++) this.cornerMultiply(face).edgeMultiply(face);
    return this;
  }
  apply(moves) { for (const m of moves) this.turn(m); return this; }
  isSolved() {
    for (let i = 0; i < 8; i++) if (this.cp[i] !== i || this.co[i] !== 0) return false;
    for (let i = 0; i < 12; i++) if (this.ep[i] !== i || this.eo[i] !== 0) return false;
    return true;
  }
  toFacelets() {
    const out = new Array(54);
    for (let i = 0; i < 6; i++) out[9 * i + 4] = FACES[i];
    for (let i = 0; i < 8; i++) for (let n = 0; n < 3; n++) out[CORNER_FACELET[i][(n + this.co[i]) % 3]] = CORNER_COLOR[this.cp[i]][n];
    for (let i = 0; i < 12; i++) for (let n = 0; n < 2; n++) out[EDGE_FACELET[i][(n + this.eo[i]) % 2]] = EDGE_COLOR[this.ep[i]][n];
    return out.join('');
  }
  static fromFacelets(s) {
    if (typeof s !== 'string' || !/^[URFDLB]{54}$/.test(s)) return null;
    for (let i = 0; i < 6; i++) if (s[9 * i + 4] !== FACES[i]) return null;
    const c = new Cube();
    const seenC = new Set();
    for (let i = 0; i < 8; i++) {
      let ori = 0;
      while (ori < 3 && s[CORNER_FACELET[i][ori]] !== 'U' && s[CORNER_FACELET[i][ori]] !== 'D') ori++;
      if (ori === 3) return null;
      const col1 = s[CORNER_FACELET[i][(ori + 1) % 3]];
      const col2 = s[CORNER_FACELET[i][(ori + 2) % 3]];
      const j = CORNER_COLOR.findIndex((cc) => cc[0] === s[CORNER_FACELET[i][ori]] && cc[1] === col1 && cc[2] === col2);
      if (j < 0 || seenC.has(j)) return null;
      seenC.add(j);
      c.cp[i] = j;
      c.co[i] = ori;
    }
    const seenE = new Set();
    for (let i = 0; i < 12; i++) {
      const a = s[EDGE_FACELET[i][0]];
      const b = s[EDGE_FACELET[i][1]];
      let j = EDGE_COLOR.findIndex((ec) => ec[0] === a && ec[1] === b);
      let o = 0;
      if (j < 0) {
        j = EDGE_COLOR.findIndex((ec) => ec[0] === b && ec[1] === a);
        o = 1;
      }
      if (j < 0 || seenE.has(j)) return null;
      seenE.add(j);
      c.ep[i] = j;
      c.eo[i] = o;
    }
    if (c.toFacelets() !== s) return null;
    return c;
  }
}

export const moveName = (m) => FACES[(m / 3) | 0] + ['', '2', "'"][m % 3];

export function parseMoves(text) {
  const out = [];
  for (const tok of text.split(/\s+/)) {
    if (tok === '') continue;
    const m = /^([URFDLB])([2']?)$/.exec(tok);
    if (m === null) return null;
    out.push(FACES.indexOf(m[1]) * 3 + (m[2] === '' ? 0 : m[2] === '2' ? 1 : 2));
  }
  return out;
}

// Corner/edge facelet tables, exposed for whole-cube rotations (twophase.mjs).
export { CORNER_FACELET, EDGE_FACELET };
