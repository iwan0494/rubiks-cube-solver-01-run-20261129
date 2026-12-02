# Rubik's Cube Solver

Entry for make.fun `rubiks-cube-solver-01-run-20261129`.

`main.ts` (Node 22, no dependencies, no network) answers all 10 cubes of a
set in one run: it reads `/input/<id>/cube.txt` (Kociemba facelet string)
and writes `/output/<id>/solution.txt` (moves separated by spaces,
half-turn metric: `U`, `U2`, `U'` each count one move).

## Method

Herbert Kociemba's two-phase algorithm (`twophase.mjs`, `cube.mjs`):

1. **Fallback** — the first solution of at most 22 moves, so every cube
   is always answered.
2. **Six orientations** — the same node-budgeted search is run with each
   face as U (six different phase-1 subgroups), 3,000,000 search nodes
   per orientation. A shorter solution found in any orientation is mapped
   back to the cube's own faces. The best solution across orientations
   wins. (Measured: a larger budget, the other 18 rotations, and a top-up
   on the worst cube all find nothing shorter, so they are left out.)

Everything is deterministic: every budget is counted in search nodes, the
program never reads the clock. Pruning tables are built once at startup
by queue BFS. The whole repository is far under the 1 MiB limit.

## Scoring (practice set)

| | score / 1,000,000 |
| --- | --- |
| House baseline two-phase 1.0.0 | 564,967 |
| This entry | 684,838 |

Measured locally with the kit's scorer on the practice set (see the
competition kit). The baseline is beaten on every cube: solutions of
16–20 moves against pars of 14–16, instead of the baseline's 21–22.

## License

MIT (see `LICENSE`). The two-phase mathematics follows cubejs 1.3.2
(MIT); see `NOTICE` for its copyright and licence.
