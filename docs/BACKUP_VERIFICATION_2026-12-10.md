# Backup verification — 2026-12-10

Both GitHub backup copies were run locally from the exported source (originals in Google AI Studio untouched).

- Zone 1 City (`backups/zone1-city/index.html`, 454,230 bytes): loaded, 3D city rendered behind the menu, HUD live, Humans 150 / Infected 0, footer v1.0. Screenshot verified.
- Zone 2 Residential (`backups/zone2-residential/index.html`, 583,856 bytes): loaded, sunset neighbourhood rendered, menu demo running (Humans 146 / Infected 4 / Biomass 5 at capture), footer Zone 2 v1.7. Screenshot verified.

Note: the test harness substituted a local copy of Three.js 0.158.0 for the CDN script tag because the headless test browser could not reach the CDN. The backup files themselves were not modified; in a normal browser the CDN loads as it does in Studio.

Conclusion: the backups are complete, runnable copies of both zones — not just downloads.
