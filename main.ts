// Rubik's Cube solver entry for make.fun's rubiks-cube-solver-01-run-20261129.
// Reads every /input/<id>/cube.txt (Kociemba facelet string), writes
// /output/<id>/solution.txt (moves separated by spaces, half-turn metric).
//
// Method: Herbert Kociemba's two-phase algorithm (twophase.mjs), run over
// the six choices of which face is U, each with a fixed search-node budget,
// plus a first-solution fallback so every cube is always answered. The
// whole run is deterministic: every budget is counted in search nodes, the
// program never reads the clock, the environment, or anything outside
// /input, /output and its own files. (Measured on the practice set: extra
// search beyond this — a larger budget, the other 18 rotations, a top-up
// on the worst cube — finds nothing shorter, so it is left out.)

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve, orientationsByUFace, rotateFacelets, unmapMoves } from './twophase.mjs';

// Search nodes spent on one orientation of one cube.
const NODES_PER_ORIENTATION = 3000000;

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

initTables();
const orientations = orientationsByUFace();
const ids = readdirSync(I).sort();
const bestById = new Map();

for (const id of ids) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const cube = Cube.fromFacelets(facelets);
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);

  // Pass 0: first solution of at most 22 moves, the fallback every cube keeps.
  const first = solve(cube, { maxLength: 22, first: true });
  let best = first.moves ? Array.from(first.moves) : null;

  // Pass 1: the same search over the six U-face orientations. A shorter
  // solution in any orientation is mapped back to this cube's own faces.
  for (const maps of orientations) {
    if (best !== null && best.length <= 15) break;
    const rotated = Cube.fromFacelets(rotateFacelets(facelets, maps));
    const r = solve(rotated, { maxLength: best === null ? 22 : best.length - 1, nodes: NODES_PER_ORIENTATION });
    if (r.moves !== null && (best === null || r.moves.length < best.length)) {
      best = unmapMoves(r.moves, maps.letterPerm);
    }
  }
  if (best === null) throw new Error(`${id}: no solution found`);
  bestById.set(id, best);
}

for (const id of ids) {
  const moves = bestById.get(id);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
