# [JOHNNY FIVE] Starting drivers 15 → 20, both zones — 2026-12-16

Aaron approved 2026-12-16 23:08 CST: **20 drivers in each zone**.
Total population stays locked at **150** in both zones; police totals
unchanged; foot civilians drop by 5 to make room. No other locked
values changed (Biomass cap 100, mutation costs 20/40/50/60, infect
range 72, threat thresholds 10/20/30/40, gun damage, police interval).

## Zone 1 City — implemented now (engine staging)

Composition: **117 foot civilians + 13 police + 20 drivers = 150**
(was 122 + 13 + 15).

- Foot civilians 117 = 84 scattered (was 89) + 17 street + 11 Elmwood
  Park + 5 Willow Park. Named street/park groups untouched; only the
  scattered pool shrank.
- `POP_TOTAL=150, POP_ON_FOOT=130, POP_CIVILIANS=117, POP_POLICE=13,
  POP_DRIVERS=20`, `POP_SCATTERED=84`.
- Traffic: 20 cars. Five civilian kinds appended
  (`car, pickup, car, van, car`) after the original 15, preserving the
  first 15 spawn slots/kinds. Existing deterministic road/lane/position
  formula extended to i=15–19.
- Spawn distribution checked: minimum center-to-center gap 132 units
  at spawn (largest vehicle half-length 29.5, so no overlap); same-lane
  pairs are ≥1,172 units apart along the road. No start jam by
  construction; live traffic flow still needs Aaron's phone verdict.
- Reproducible: `tools/extract-city.py` applies the change to the
  preserved Dec 10 backup runtime and asserts the new composition;
  regeneration is idempotent. Diagnostics now report `trafficKinds`,
  `trafficPositions`, and `minTrafficCenterGap`.

## Zone 2 Residential — spec recorded, NOT implemented yet

Residential is not yet engine-integrated and Studio was **not** edited.
The matching change is recorded here as the uniform composition spec
to apply during Residential integration:

Current Zone 2 v1.7 export composition (verified in
`~/workspace/proactivity/zone2-export-20261216/index.html`):

- 150 = 12 police + 138 civilians.
- 15 drivers = 11 civilian cars/pickups/vans + 1 mail truck +
  1 garbage truck + 2 police patrol cars.
- 135 on foot = 10 police + 125 civilians (including kids).

Required Zone 2 composition at integration:

- **20 drivers** = **16 civilian cars/pickups/vans** + 1 mail truck +
  1 garbage truck + 2 police patrol cars.
- **130 on foot** = 10 police + **120 civilians** (foot civilians
  125 → 120, −5).
- Police total unchanged at **12** (10 foot + 2 patrol drivers).
- Civilians total unchanged at **138** (120 foot + 16 civilian drivers
  + mail + garbage drivers); total stays **150**.

Exact integration edits (from the v1.7 export structure):

1. Population comment: 20 drivers (16 + mail + garbage + 2 patrol),
   130 on foot (10 police + 120 civilians).
2. `remainingCivs = ZONE_POP - (S.humans.length + 15)` → `+ 20`.
   Named groups are untouched; the scattered remainder drops
   automatically from 41 to 36.
3. `trafficKinds`: append five civilian kinds after the two `squad`
   entries — `['car','pickup','car','van','car']` — preserving the
   existing 15 spawn slots (including mail/garbage fixed spots and
   patrol cars). The loop already runs to `trafficKinds.length`.
4. Verify at integration: closed-road retry still places all 20,
   no spawn overlap/jam on Residential roads, `totalHumans() === 150`,
   drivers 20, foot civilians 120, police 12, then Chromium gameplay
   + Aaron phone test.

Until Residential integration, Zone 2 in Studio still starts with
15 drivers. That distinction is intentional — no Studio edit was made
for this change.

## Verification (City)

- Node suites: engine core, mock, browser shell, City composition/
  lifecycle (see test output in the handoff report).
- Chromium: boot + Start composition 150/130/117/13/20, gameplay
  sequence, restart composition, transitions, shutdown, zero page
  errors; traffic screenshot `evidence/city-traffic.png`.
- Phone FPS/touch/feel and live traffic flow: NOT RUN — Aaron's phone
  verdict is the completion standard.

Supersedes the 122+13+15 composition figures in earlier 2026-12-16
docs (extraction/renderer/character/uniform-port reports), which remain
accurate records of those steps.
