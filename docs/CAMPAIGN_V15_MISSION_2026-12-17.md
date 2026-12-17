# [JOHNNY FIVE] Patient Zero Campaign v1.5 — Mission Record (Aaron, Dec 17 2026)

Aaron's direction: combine everything into one campaign game. Zone 1 City first, then Zone 2 Residential, one adventure through all four zones when Military and Bio Corporation exist. Zones are locked until the previous zone is completed (campaign progression). Public release version 1.5.

GitHub engine build is the primary game going forward. Google AI Studio will drift away eventually and is kept as backup; if issues arise we can work backwards from the backup. Since the game works completely on GitHub, we build that game out instead of the backup. Connect the zones locked campaign style, one after another. That is the mission and the goal.

Implemented: campaign menu (Zone 1 unlocked; Zone 2 locked until Zone 1 completed, persisted in localStorage; Zones 3/4 locked coming soon, no invented gameplay), win City unlocks + continue to Residential, win Residential shows campaign v1.5 complete, version 1.5 labels, no dev/mock screen in public build (?dev=1 retains dev shell), uniform features / 20 drivers / exact character preserved, locked values unchanged.

Evidence: CAMPAIGN CHROMIUM PASS (menu locked, City 150, unlock persisted across reload, Residential loads, zero page errors). Aaron WP36 Residential pass; WP56 cleared by Aaron judgment, not tested.
