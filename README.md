# Patient Zero: Biohazard — private backup

Step 1 backup created 2026-12-10 at Aaron's explicit go-ahead (Option D first, Option C destination).
Original Google AI Studio projects were exported read-only and remain untouched.

## Contents
- `backups/zone1-city/` — untouched source export of Zone 1 City ("Patient Zero: Biohazard", Studio app 699597de-b944-4c7a-ba2d-0f8a46ecfe69). Game code is the single `index.html` (454,230 bytes) plus Studio/Vite scaffold files.
- `backups/zone2-residential/` — untouched source export of Zone 2 Residential ("Patient Zero: Biohazard — Zone 2 Residential", Studio app 6a73b420-44a4-47c2-ba1a-7901a757418d). Game code is the single `index.html` (583,856 bytes) plus scaffold files.

## Export ZIP hashes (SHA-256, full ZIPs retained locally by Muse)
- Zone 1 City ZIP (11,227,570 bytes): 379922e0353b7586fa9e29137a6ffe7de9388610dc045639dffa19aeb928116e
- Zone 2 Residential ZIP (5,453,139 bytes): 9cc9dfc826ceb848456f7ac65fe7df01b969b50837252ffc62abf4601f50a995

## Exclusions (not game source)
- `.aistudio/artifacts/.../.tempmediaStorage/` chat-media images inside the ZIPs (bulk of ZIP size; not referenced by the game code — verified 0 references in either index.html).
- `.env.example` placeholder files (no secrets; Studio injects keys at runtime).
- 5 binary `.webp` concept images under Zone 1 `public/assets/aistudio/` (not referenced by game code; binary files cannot go through this push route — retained in the full local ZIP).

## Locked reference values
City 150 humans, Residential 150 humans. Mutation costs: Infector 20, Runner 40, Mutator 50, Brute 60 Biomass. Threat thresholds 10/20/30/40.

No engine extraction, merging, or gameplay changes are authorized by this backup. Next steps require Aaron's explicit go-ahead.
