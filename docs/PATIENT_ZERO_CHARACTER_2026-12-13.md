# Patient Zero Main Character — Approved Look Record

Date: 2026-12-13
Owner / final approval: Aaron
Architecture / QA: Orin
Implementation: Johnny Five

## Decision

Aaron approved the new Patient Zero main-character look in the Three.js viewer, approved Zone 1 test trial, ordered Zone 1 updated to v1.2 and published live, and ordered the character added to GitHub.

Aaron then ruled Option 2 on 2026-12-13: park Zone 2 character matching in Studio until the Phase 2 modular engine build starting 2026-12-16. Reason: separate Studio apps re-invent the character and looks drift between zones. In GitHub/engine, one shared player module serves City, Residential, Military, and Bio-Corporation with identical code.

## Approved look

- Predominantly human infected commander, not monster/generic zombie.
- Plain dark gray suit, no mesh texture.
- Dark tactical face mask, glowing green eyes above it.
- Flesh color visible and dominant; arms/hands/chest flesh darkened/mottled like infection taking effect.
- A-little-bright pulsating green veins only on arms/hands and exposed V-neck/chest/neck; chest otherwise closed.
- Chest and back-of-neck veins brighter.
- Slightly bigger in game, about 10-15% scale-up, commanding but human.
- Connected limbs.

Viewer: https://aistudio.google.com/apps/05d3b2e8-0d2a-435c-a716-526b503b6a3b?showPreview=true

## Verified state

- Zone 1 City updated to v1.2 and published live 2026-12-13 about 3:27-3:30 AM CST: https://patient-zero-biohazard.ai.studio/
- Live check: v1.2 menu, HUD Humans 150 / Infected 0, new masked player with green arm veins in gameplay.
- Zone 1 trial verification: infect worked, costs 20/40/50/60 unchanged, YOU label/ring intact.
- Honest caveat: at gameplay distance vein lines merge into green areas rather than individual branching lines; proportions shorter/stockier than tall viewer model.
- Zone 2: an edit landed replacing old thin black hooded model with larger green-forearm figure, v1.7, unpublished, but Aaron judged looks differ between zones; suit read brownish-gray under sunset lighting and final match verification incomplete. Parked by Aaron Option 2 until engine.
- Zone 2 app: https://aistudio.google.com/apps/6a73b420-44a4-47c2-ba1a-7901a757418d

## Engine requirement

Phase 2 shared core must include one Patient Zero player module used by all zones. No per-zone character forks. Merge/shared materials and LOD required for 150-population phone performance; viewer model reported about 12,684 triangles / 218 meshes unmerged, too heavy unmerged for crowd use.

Locked values unchanged: population 150, Biomass cap 100, mutation costs Infector 20 / Runner 40 / Mutator 50 / Brute 60, threat 10/20/30/40.
