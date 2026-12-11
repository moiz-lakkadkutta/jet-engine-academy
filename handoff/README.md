# Handoff index

Each thread leaves its handoff at `handoff/<name>.md` on its own branch. Threads that had not pushed a handoff when this index was written are marked "pending": look in `handoff/` on that branch. State as of 2026-12-11.

| Area | Branch | PR | Handoff |
|---|---|---|---|
| Shared kit (physics, tokens, build) | `claude/project-thread-td8m72` (merged); handoff in this PR | [#19](https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/19) merged | [handoff/shared-kit.md](shared-kit.md) |
| Inlets, nozzles & acoustics | `claude/project-thread-j1d6a8` | [#1](https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/1) | pending, `handoff/` on branch |
| Combustion, fuels & emissions | `claude/project-thread-ppiqck` | [#2](https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/2) | pending |
| Controls, sensors & systems | `claude/project-thread-dub0x7` | [#3](https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/3) merged | pending |
| Materials & manufacturing | `claude/project-thread-cpqw13` | [#4](https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/4) | pending |
| Future propulsion | `claude/project-thread-4x2ev2` | [#5](https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/5) | pending |
| Structures & rotordynamics | `claude/project-thread-g4brt7` | [#6](https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/6) | pending |
| Foundations | `claude/project-thread-ogonns` | [#7](https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/7) | pending |
| Turbomachinery | `claude/project-thread-yhmi3u` | [#8](https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/8) | pending |
| Thermofluids | `claude/project-thread-r47man` | [#9](https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/9) | pending |
| Testing, certification & MRO | `claude/project-thread-bkhnmv` | [#10](https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/10) | pending |
| Architectures & history | `claude/project-thread-xz2zw4` | [#11](https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/11) | pending |
| Simulator core & Engine Lab | `claude/project-thread-2gp7k0` | [#12](https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/12) | pending |
| Life Lab | `claude/project-thread-gsj7sz` | [#13](https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/13) | pending |
| Experimental engines lab | `claude/project-thread-zac12g` | [#14](https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/14) | pending |
| Cycle & performance | `claude/project-thread-pd8jut` | [#15](https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/15) | pending |
| Transients Lab | `claude/project-thread-kvsh4l` | [#16](https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/16) | pending |
| Engine Workshop (sandbox) | `claude/project-thread-0v5vkp` | [#17](https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/17) | pending |
| Heat transfer & cooling | `claude/project-thread-djfb0v` | [#18](https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/18) | pending |
| Shape Lab | `claude/project-thread-1fevjj` | [#20](https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/20) | pending |
| Course hub & course bar | `claude/project-thread-j2ddrr` | none yet | pending |
| Continuity audit | `claude/project-thread-1bfwli` | none yet | pending |
| Weave modules into one story | not pushed when this was written | none | pending |
| Unify look and feel | not pushed when this was written | none | pending |

## Merge-order notes
- PRs 12 and 17 both edit `kit/physics/gas.js`, in lines that don't overlap. Merge main into the second before merging it, then run `node tools/test.mjs`. See [shared-kit.md](shared-kit.md).
- After PR 12 merges, PRs 13, 14 and 17 switch the core to `data-inline`.
