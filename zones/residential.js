// [JOHNNY FIVE] Patient Zero — Zone 2 Residential engine adapter (real extraction).
// Source: Studio Zone 2 v1.7 export snapshot "Dec 13, 2026 8:14:55 PM",
// downloaded read-only 2026-12-16 (exact-character transplant, d95fb95),
// index.html 642,458 bytes / 13,627 lines, sha256 6d23860417d13696caff54f090ec94e16ee3d477e8e6d7c9a2a846042fc06d3a
// Regenerate with: python3 tools/extract-residential.py <export index.html>
// Provenance: repo backups/zone2-residential is the older Dec 10 export
// (583,856 bytes, sha256 93e393cf...) and predates the Dec 13 playground-
// kids trial; it is preserved untouched and is NOT this source. The Dec 13
// export is hash-asserted in the generator, so a stale source fails.
// What this is: the verbatim Residential CSS, HUD/menu markup and runtime
// script below (sunset neighborhood, houses, school, alleys, playground
// kids, mail/garbage/patrol traffic, exact character Aaron chose), mounted
// in a shadow root and driven by the accepted engine, following the proven
// City adapter pattern ([ORIN] a804ce1 single engine renderer/scene/camera
// injected through the THREE proxy; facade domElement is a placeholder so
// the engine canvas is never moved into the shadow DOM; teardown disposes
// Residential GPU objects, removes its scene children, restores baseline,
// and never disposes/force-loses/removes the engine renderer/canvas).
// Aaron composition edit (2026-12-16 spec, applied at integration
// 2026-12-17): drivers 15 -> 20 (16 civilian + mail + garbage + 2 patrol),
// foot civilians 125 -> 120 (scattered remainder 41 -> 36, named groups
// and kids untouched), police total 12 (10 foot + 2 patrol), total 150.
// Locked values asserted against ctx.locked at build; NO locked config
// override. Backup literal cost key is `brutal: 60` (= Brute 60).
// Honest limit: Residential HUD/input/gameplay systems still live inside
// the adapter — that is the real game, not a mock — shared-module
// extraction is later work, and phone performance/feel (WP36; WP56
// cleared by inference only) is NOT verified by this file.
(function (root) {
  'use strict';
  var RESIDENTIAL_CSS = "  :host{\n    --bg:#0b0f0c; --panel:rgba(10,16,12,.86); --line:rgba(140,255,170,.28);\n    --green:#57e389; --red:#ff5a4e; --amber:#ffc857;\n    --text:#eef7f0;\n  }\n  *{box-sizing:border-box; -webkit-tap-highlight-color:transparent;}\n  :host{display:block;position:fixed;inset:0;margin:0;height:100%;overflow:hidden;background:var(--bg);color:var(--text);\n    font-family:\"Segoe UI\",system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif;\n    touch-action:none; overscroll-behavior:none; user-select:none; -webkit-user-select:none;}\n  #wrap{position:fixed;inset:0;}\n  #gl{position:absolute;inset:0;}\n  #gl canvas{display:block;width:100%;height:100%;}\n  #demoFade{position:absolute;inset:0;background:#0b0f0c;opacity:0;pointer-events:none;z-index:3;}\n  #errBox{position:absolute;top:70px;left:50%;transform:translateX(-50%);z-index:50;display:none;\n    background:#3a0f0c;border:1px solid #ff5a4e;color:#ffe1de;padding:10px 14px;border-radius:8px;\n    font-size:14px;max-width:90vw;text-align:center;}\n\n  #hud{position:absolute;top:0;left:0;right:0;padding:10px 178px 10px 12px;display:flex;gap:12px;align-items:flex-start;pointer-events:none;z-index:5;}\n  .bars{display:flex;flex-direction:column;gap:6px;width:236px;min-width:200px;flex:0 0 auto;}\n  .bar-row{display:flex;align-items:center;gap:6px;}\n  .bar-label{font-size:12px;font-weight:800;letter-spacing:.08em;width:78px;text-shadow:0 1px 3px #000;}\n  .bar-track{flex:1;height:16px;background:rgba(0,0,0,.6);border:1px solid var(--line);border-radius:4px;overflow:hidden;}\n  .bar-fill{height:100%;transition:width .25s ease;}\n  #lifeFill{background:linear-gradient(90deg,#c62f24,#ff6a55);width:100%;}\n  #bioFill{background:linear-gradient(90deg,#1f9d55,#7dff9e);width:0%;}\n  .bar-num{font-size:13px;font-weight:700;min-width:58px;text-align:right;text-shadow:0 1px 3px #000;white-space:nowrap;}\n  #stats{display:flex;gap:8px;flex-wrap:wrap;margin-left:auto;justify-content:flex-end;}\n  .chip{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:6px 10px;font-size:13px;font-weight:700;white-space:nowrap;}\n  .chip span{color:var(--green);}\n  #hudBtns{display:flex;gap:8px;pointer-events:auto;}\n  .hbtn{min-width:44px;min-height:44px;padding:8px 12px;border-radius:8px;border:1px solid var(--line);\n    background:var(--panel);color:var(--text);font-size:14px;font-weight:700;cursor:pointer;}\n  .hbtn:active{transform:scale(.96);}\n  #minimapWrap{position:absolute;top:10px;right:12px;z-index:6;pointer-events:none;background:rgba(36,54,42,0.40);border:1px solid rgba(125,255,158,0.42);border-radius:8px;padding:6px;box-shadow:0 4px 16px rgba(0,0,0,0.35);}\n  #dmgDirWrap{position:absolute;inset:0;pointer-events:none;z-index:4;overflow:hidden;opacity:0;}\n  #dmgDirArrow{position:absolute;left:50%;top:50%;width:150px;height:68px;margin-left:-75px;margin-top:-34px;\n    border-radius:50%;background:radial-gradient(ellipse at 50% 15%, rgba(255,58,46,.88) 0%, rgba(255,48,36,.42) 48%, rgba(255,40,30,0) 74%);\n    box-shadow:0 -10px 26px rgba(255,54,42,.55);transform-origin:50% 50%;}\n  .mut.denied{animation:denyShake .32s ease;border-color:#ff5a4e !important;box-shadow:0 0 12px rgba(255,90,78,.65) !important;}\n  @keyframes denyShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}50%{transform:translateX(4px)}75%{transform:translateX(-3px)}}\n  .chip.threat span{color:var(--amber);}\n  .chip.threat[data-lvl=\"0\"] span{color:var(--green);}\n  .chip.threat[data-lvl=\"1\"] span{color:#9fc2ff;}\n  .chip.threat[data-lvl=\"2\"] span{color:var(--amber);}\n  .chip.threat[data-lvl=\"3\"] span{color:#ff9f43;}\n  .chip.threat[data-lvl=\"4\"] span{color:var(--red);}\n\n  #controls{position:absolute;inset:auto 0 0 0;display:flex;justify-content:space-between;align-items:flex-end;\n    padding:0 14px calc(14px + env(safe-area-inset-bottom));z-index:7;pointer-events:none;}\n  #joyBase{pointer-events:auto;position:relative;width:132px;height:132px;border-radius:50%;\n    background:rgba(255,255,255,.07);border:2px solid rgba(255,255,255,.3);}\n  #joyBase::before{content:\"MOVE\";position:absolute;top:8px;left:0;right:0;text-align:center;font-size:10px;font-weight:800;letter-spacing:.15em;color:rgba(255,255,255,.6);}\n  #joyKnob{position:absolute;left:50%;top:50%;width:58px;height:58px;border-radius:50%;\n    background:radial-gradient(circle at 35% 30%,#5b6b5e,#2c3830);border:2px solid rgba(255,255,255,.5);\n    transform:translate(-50%,-50%);box-shadow:0 4px 10px rgba(0,0,0,.5);}\n  #cluster{pointer-events:none;position:relative;width:232px;height:226px;}\n  .abtn{pointer-events:auto;position:absolute;border-radius:50%;border:2px solid rgba(255,255,255,.35);\n    color:#fff;font-weight:800;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;\n    text-align:center;line-height:1.1;box-shadow:0 4px 12px rgba(0,0,0,.45);}\n  .abtn:active{transform:scale(.94);}\n  .abtn .cost{font-size:10.5px;font-weight:800;}\n  .abtn small{font-size:9px;font-weight:700;letter-spacing:.04em;opacity:.9;}\n  #btnInfect{right:4px;bottom:4px;width:92px;height:92px;font-size:15px;\n    background:radial-gradient(circle at 35% 30%,#3fae62,#14532d);border-color:#8dffb0;}\n  #btnGrenade{right:61px;bottom:168px;width:54px;height:54px;font-size:9px;\n    background:radial-gradient(circle at 35% 30%,#62b83a,#245914);border-color:#a8ff6b;}\n  #btnGrenade .cost{font-size:8.5px;margin-top:2px;color:#d9ffb8;}\n  #btnGrenade.on-cd,#btnGrenade.no-bio{filter:grayscale(.85) brightness(.65);border-color:rgba(255,255,255,.25);}\n  .mut{width:56px;height:56px;font-size:9px;}\n  /* Four mutation bubbles wrap in a tight ~102px arc hugging INFECT; GRENADE sits outside the arc between BRUTE and MUTATOR, near the top of the cluster */\n  #btnBrutal{right:18px;bottom:124px;background:radial-gradient(circle at 35% 30%,#b0402f,#6e1d12);}\n  #btnMutator{right:76px;bottom:109px;background:radial-gradient(circle at 35% 30%,#27a87a,#0e4f4c);}\n  #btnRunner{right:115px;bottom:63px;background:radial-gradient(circle at 35% 30%,#c98a2d,#7a4d12);}\n  #btnInfector{right:122px;bottom:4px;background:radial-gradient(circle at 35% 30%,#86a04a,#44591c);}\n  .mut.locked{filter:grayscale(1) brightness(.55);border-color:rgba(255,255,255,.2);}\n  .mut.locked .cost{color:#ffb3ab;}\n  .mut.ready{border-color:var(--green);box-shadow:0 0 0 2px rgba(87,227,137,.35),0 0 18px rgba(87,227,137,.55);animation:pulse 1.1s infinite;}\n  @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}\n\n  .overlay{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;\n    background:rgba(4,8,5,.55);padding:16px;overflow:auto;}\n  .card{background:#101a12;border:1px solid var(--line);border-radius:14px;max-width:640px;width:100%;\n    padding:22px 22px 18px;box-shadow:0 18px 50px rgba(0,0,0,.65);margin:auto;}\n  .card h1{margin:0 0 4px;font-size:30px;}\n  .card h1 em{font-style:normal;color:var(--green);}\n  .card p{font-size:16px;line-height:1.55;color:#d7e6da;margin:8px 0;}\n  .card .rule{background:rgba(87,227,137,.1);border:1px solid var(--line);border-radius:8px;padding:10px 14px;font-size:15px;}\n  .grid{display:grid;grid-template-columns:1fr 1fr;gap:8px 18px;margin:12px 0;font-size:15px;line-height:1.5;}\n  .grid b{color:var(--green);}\n  .bigbtn{display:block;width:100%;min-height:54px;margin-top:14px;border:none;border-radius:10px;cursor:pointer;\n    background:linear-gradient(180deg,#2fbf71,#1c7a44);color:#fff;font-size:19px;font-weight:800;}\n  .bigbtn:active{transform:scale(.98);}\n  /* Clean start screen */\n  #startOverlay{background:rgba(4,8,5,.24);padding:max(12px, env(safe-area-inset-top, 0px)) 12px max(12px, env(safe-area-inset-bottom, 0px));}\n  .card.start-card{max-width:520px;max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px));\n    overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;overscroll-behavior:contain;\n    text-align:center;padding:32px 28px 26px;background:rgba(16,26,18,.74);text-shadow:0 1px 4px rgba(0,0,0,.85);}\n  .start-badge{display:inline-block;padding:4px 12px;border:1px solid var(--line);border-radius:6px;background:rgba(255,154,60,.16);color:#ffc857;font-size:12px;font-weight:800;letter-spacing:.12em;margin-bottom:10px;}\n  .card.start-card h1{font-size:34px;line-height:1.05;letter-spacing:.01em;}\n  .start-tagline{font-size:18px !important;line-height:1.5 !important;color:#eef7f0 !important;margin:14px auto 4px !important;max-width:38ch;}\n  .start-sub{font-size:15px !important;color:#b9cec0 !important;margin:6px auto 6px !important;max-width:42ch;}\n  .guidebtn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:52px;margin-top:10px;\n    border-radius:10px;cursor:pointer;background:rgba(14,24,17,.62);border:1px solid var(--line);\n    color:var(--text);font-size:17px;font-weight:800;}\n  .guidebtn:active{transform:scale(.98);}\n  .guidebtn:hover{background:rgba(87,227,137,.18);}\n  .start-hint{font-size:13px;color:#b2cbb9;margin:14px 0 0;}\n  .start-ver{margin-top:6px;opacity:.75;}\n  /* Guide overlay */\n  #guideOverlay{z-index:30;background:rgba(4,8,5,.72);}\n  .card.guide-card{max-width:680px;max-height:calc(100dvh - 32px);overflow-y:auto;-webkit-overflow-scrolling:touch;}\n  .guide-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:4px;}\n  .guide-head h1{font-size:26px;margin:0;}\n  .guide-close{flex:0 0 auto;min-width:44px;min-height:44px;border-radius:8px;border:1px solid var(--line);\n    background:rgba(255,255,255,.06);color:var(--text);font-size:20px;font-weight:800;cursor:pointer;line-height:1;}\n  .guide-close:active{transform:scale(.96);}\n  .guide-card h2{font-size:16px;letter-spacing:.06em;text-transform:uppercase;color:var(--green);margin:20px 0 6px;}\n  .guide-card h2:first-of-type{margin-top:12px;}\n  .guide-card .rule{margin:8px 0;}\n  .kbd{background:#1d2b20;border:1px solid var(--line);border-bottom-width:3px;border-radius:5px;padding:0 6px;font-weight:700;font-size:13px;}\n  #overCard h1 em{color:var(--red);}\n  .hidden{display:none !important;}\n  @media (max-height:680px) and (min-width:641px){\n    #startOverlay{padding:max(8px, env(safe-area-inset-top, 0px)) 12px max(8px, env(safe-area-inset-bottom, 0px));}\n    .card.start-card{padding:16px 20px 14px;max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px));}\n    .start-badge{font-size:11px;padding:3px 10px;margin-bottom:6px;}\n    .card.start-card h1{font-size:26px;}\n    .card.start-card .start-tagline{font-size:14.5px !important;line-height:1.38 !important;margin:8px auto 4px !important;}\n    .card.start-card .start-sub{font-size:13.5px !important;line-height:1.35 !important;margin:4px auto 2px !important;}\n    .card.start-card .bigbtn{min-height:44px;margin-top:10px;font-size:16px;}\n    .card.start-card .guidebtn{min-height:42px;margin-top:8px;font-size:15px;}\n    .card.start-card .start-hint{font-size:12px;margin:8px 0 0;}\n    .card.start-card .start-ver{margin-top:4px;}\n  }\n  @media (max-width:640px){\n    .grid{grid-template-columns:1fr;}\n    #hud{flex-wrap:wrap;gap:5px;padding:8px 136px 8px 8px;}\n    .bars{flex:1 1 100%;width:100%;max-width:236px;min-width:0;gap:4px;}\n    #stats{margin-left:0;width:100%;justify-content:flex-start;gap:4px;}\n    .chip{padding:4px 6px;font-size:11px;}\n    .hbtn{min-width:36px;min-height:34px;padding:4px 7px;font-size:11px;}\n    #hudBtns{gap:4px;width:100%;justify-content:flex-start;}\n    .bar-label{width:72px;font-size:11px;white-space:nowrap;} .bar-num{min-width:50px;font-size:11px;text-align:right;white-space:nowrap;}\n    #minimapWrap{top:8px;right:8px;padding:4px;}\n    #minimapCanvas{width:112px !important;height:80px !important;}\n    #minimapLegend{font-size:8px !important;gap:3px;}\n    #cluster{width:232px;height:226px;transform:scale(.84);transform-origin:bottom right;}\n    #joyBase{width:118px;height:118px;}\n    .card h1{font-size:25px;}\n    #startOverlay{padding:max(10px, env(safe-area-inset-top, 0px)) 10px max(10px, env(safe-area-inset-bottom, 0px));}\n    .card.start-card{padding:16px 16px 14px;max-height:calc(100vh - 20px);max-height:calc(100dvh - 20px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px));}\n    .start-badge{font-size:10.5px;letter-spacing:.09em;padding:3px 10px;margin-bottom:7px;}\n    .card.start-card h1{font-size:clamp(21px, 6vw, 27px);line-height:1.08;margin-bottom:2px;}\n    .card.start-card .start-tagline{font-size:14px !important;line-height:1.38 !important;margin:8px auto 4px !important;}\n    .card.start-card .start-sub{font-size:13px !important;line-height:1.35 !important;margin:4px auto 2px !important;}\n    .card.start-card .bigbtn{min-height:44px;padding:8px 12px;margin-top:10px;font-size:15px;line-height:1.2;}\n    .card.start-card .guidebtn{min-height:42px;padding:8px 12px;margin-top:8px;font-size:14.5px;line-height:1.2;}\n    .card.start-card .start-hint{font-size:12px;line-height:1.35;margin:9px 0 0;}\n    .card.start-card .start-ver{margin-top:5px;}\n  }\n  @media (max-width:900px) and (max-height:560px){\\n    #hud{padding:6px 150px 6px 8px;gap:6px;}\\n    .bars{width:190px;min-width:160px;}\\n    .bar-label{width:62px;font-size:11px;}\\n    .bar-num{min-width:48px;font-size:12px;}\\n    #stats{gap:5px;}\\n    .chip{padding:4px 7px;font-size:12px;}\\n    #hudBtns{gap:5px;flex-wrap:wrap;justify-content:flex-end;}\\n    .hbtn{min-width:38px;min-height:38px;padding:5px 8px;font-size:12px;}\\n    #minimapWrap{top:6px;right:8px;padding:4px;transform:scale(.82);transform-origin:top right;}\\n  }\\n  @media (prefers-reduced-motion:reduce){ .mut.ready{animation:none;} }";
  var RESIDENTIAL_HTML = "<div id=\"wrap\">\n  <div id=\"gl\" aria-label=\"3D neighborhood battlefield\"></div>\n  <div id=\"demoFade\" aria-hidden=\"true\"></div>\n  <div id=\"dmgDirWrap\" aria-hidden=\"true\"><div id=\"dmgDirArrow\"></div></div>\n  <div id=\"errBox\" role=\"alert\"></div>\n\n  <div id=\"hud\">\n    <div class=\"bars\">\n      <div class=\"bar-row\"><div class=\"bar-label\">\u2764 LIFE</div><div class=\"bar-track\"><div class=\"bar-fill\" id=\"lifeFill\"></div></div><div class=\"bar-num\" id=\"lifeNum\">100%</div></div>\n      <div class=\"bar-row\"><div class=\"bar-label\">\u2623 BIOMASS</div><div class=\"bar-track\"><div class=\"bar-fill\" id=\"bioFill\"></div></div><div class=\"bar-num\" id=\"bioNum\">0 / 100</div></div>\n    </div>\n    <div id=\"stats\">\n      <div class=\"chip threat\" id=\"threatChip\" data-lvl=\"0\">Threat <span id=\"threatNum\">Calm</span></div>\n      <div class=\"chip\">Humans <span id=\"humansNum\">150</span></div>\n      <div class=\"chip\">Infected <span id=\"infNum\">0</span></div>\n      <div id=\"hudBtns\">\n        <button class=\"hbtn\" id=\"btnGuideHud\" aria-label=\"Open guide\">\ud83d\udcd6 Guide</button>\n        <button class=\"hbtn\" id=\"btnView\" aria-label=\"Toggle camera view\">\ud83c\udfa5 1st Person</button>\n        <button class=\"hbtn\" id=\"btnSound\" aria-label=\"Toggle sound\">\ud83d\udd0a</button>\n        <button class=\"hbtn\" id=\"btnPause\">\u23f8 Pause</button>\n      </div>\n    </div>\n  </div>\n\n  <div id=\"minimapWrap\">\n    <canvas id=\"minimapCanvas\" width=\"140\" height=\"100\" style=\"display:block; border-radius:4px;\"></canvas>\n    <div id=\"minimapLegend\" style=\"display:flex; justify-content:space-between; font-size:9px; color:#eef7f0; margin-top:4px; font-weight:800; text-shadow:0 1px 2px rgba(0,0,0,0.95);\">\n      <span style=\"color:#ffd166\">\u25cf Civ</span>\n      <span style=\"color:#60a5fa\">\u25cf Pol</span>\n      <span style=\"color:#c084fc\">\u25cf SWAT</span>\n      <span style=\"color:#86efac\">\u25cf Mil</span>\n      <span style=\"color:#39ff14\">\u25cf Zom</span>\n    </div>\n  </div>\n\n  <div id=\"controls\">\n    <div id=\"joyBase\"><div id=\"joyKnob\"></div></div>\n    <div id=\"cluster\">\n      <button class=\"abtn mut locked\" id=\"btnBrutal\">BRUTE<span class=\"cost\">60</span></button>\n      <button class=\"abtn mut locked\" id=\"btnMutator\">MUTATOR<span class=\"cost\">50</span></button>\n      <button class=\"abtn mut locked\" id=\"btnRunner\">RUNNER<span class=\"cost\">40</span></button>\n      <button class=\"abtn mut locked\" id=\"btnInfector\">INFECTOR<span class=\"cost\">20</span></button>\n      <button class=\"abtn\" id=\"btnGrenade\">GRENADE<span class=\"cost\" id=\"grenadeCdTxt\">READY</span></button>\n      <button class=\"abtn\" id=\"btnInfect\">INFECT</button>\n    </div>\n  </div>\n\n  <div class=\"overlay\" id=\"startOverlay\">\n    <div class=\"card start-card\">\n      <div class=\"start-badge\">ZONE 2 \u00b7 RESIDENTIAL NEIGHBORHOOD</div>\n      <h1>Patient Zero: <em>Biohazard</em></h1>\n      <p class=\"start-tagline\">Downtown has already fallen. Now the infection reaches the suburbs \u2014 a quiet neighborhood winding down for the evening, parents, kids, joggers, and patrol officers who don't know what's coming.</p>\n      <p class=\"start-sub\">Blend in until you strike, mutate your horde, and take the neighborhood before dark.</p>\n      <button class=\"bigbtn\" id=\"btnStart\">\u25b6 &nbsp;ENTER ZONE 2 \u2014 SUNSET SUBURBS</button>\n      <button class=\"guidebtn\" id=\"btnGuide\" aria-label=\"Open the guide\">\ud83d\udcd6 &nbsp;GUIDE \u2014 HOW TO PLAY</button>\n      <p class=\"start-hint\">New here? Open the Guide \u2014 controls, Biomass, and mutations explained.</p>\n      <p class=\"start-hint start-ver\">Zone 2 \u00b7 v1.9</p>\n    </div>\n  </div>\n\n  <div class=\"overlay hidden\" id=\"guideOverlay\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"guideTitle\">\n    <div class=\"card guide-card\">\n      <div class=\"guide-head\">\n        <h1 id=\"guideTitle\">\ud83d\udcd6 <em style=\"font-style:normal;color:var(--green)\">GUIDE</em></h1>\n        <button class=\"guide-close\" id=\"btnGuideClose\" aria-label=\"Close guide\">\u2715</button>\n      </div>\n      <p>Everything you need to know \u2014 how the outbreak starts, the controls, Biomass, and mutations.</p>\n\n      <h2>How it starts</h2>\n      <p><b>It starts as a quiet late afternoon in Zone 2.</b> Low sunset light warms the cul-de-sacs and lawns\u2014families walk together, kids ride bikes and shoot hoops, dog walkers stroll past driveways, a mail carrier and garbage crew make their rounds, and 12 police officers patrol the neighborhood. Nobody knows what you are yet: walk around as long as you like without raising alarm.</p>\n      <p class=\"rule\"><b>Then you infect your first person.</b> The moment you do, everyone who sees it <b>freaks out</b> \u2014 neighbors scream, throw their arms up and run, panic spreads down the street, and police turn hostile as escalation begins. Infect <b>civilians (adults or kids) first</b> (+2 Biomass each) to build your horde.</p>\n      <p class=\"rule\"><b>You only control the main character.</b> Your zombies are never controlled directly \u2014 infect people, mutate them, and they fan out in a pack as your autonomous army. <b>Every zombie infects on contact and never attacks or kills humans</b> \u2014 even a Standard Zombie turns anyone it touches straight into another Standard Zombie (and a quick green Biomass burst marks every turn).</p>\n      <p>As your horde grows, the people already in the neighborhood change role to fight you \u2014 residents become police, then police become soldiers (see Escalation below). Nobody new ever arrives on foot. Keep your Life bar alive and claim Zone 2.</p>\n\n      <h2>Controls</h2>\n      <div class=\"grid\">\n        <div>\ud83d\udeb6 <b>Move</b> \u2014 left joystick (or <span class=\"kbd\">W A S D</span>) \u2014 camera follows you</div>\n        <div>\ud83c\udfa5 <b>Camera</b> \u2014 tap the <b>\ud83c\udfa5 button</b> (or <span class=\"kbd\">V</span>) to switch between <b>3rd Person</b> follow view and <b>1st Person</b> through your character's eyes \u2014 same controls in both</div>\n        <div>\ud83e\udda0 <b>Infect</b> \u2014 big green button (or <span class=\"kbd\">Space</span>) next to a human \u2014 or next to a <b>moving car</b> to turn its driver (see below)</div>\n        <div>\ud83d\udca3 <b>Grenade</b> \u2014 green bubble (or <span class=\"kbd\">G</span>) \u2014 spends <b>5 Biomass</b> (4s cooldown) to throw a Biomass grenade ahead that bursts and leaves a lingering <b>toxic gas cloud</b> infecting humans and drivers inside it</div>\n      </div>\n\n      <h2>Biomass</h2>\n      <p>Your meter starts fresh at <b>0</b> and holds up to <b>100</b>. What an infection pays depends on <b>who lands it</b> \u2014 you and your evolved classes (Infector, Runner, Brute) earn the full rate; a regular Standard Zombie earns less:</p>\n      <div class=\"grid\">\n        <div>\ud83e\uddcd Civilian (adult or kid) <b>+2</b> Biomass \u00b7 <b>+1</b> from a Standard Zombie</div>\n        <div>\ud83d\udc6e Police <b>+4</b> Biomass \u00b7 <b>+3</b> from a Standard Zombie</div>\n        <div>\ud83d\ude94 SWAT <b>+5</b> Biomass \u00b7 <b>+4</b> from a Standard Zombie</div>\n        <div>\ud83e\ude96 Military <b>+6</b> Biomass \u00b7 <b>+5</b> from a Standard Zombie</div>\n        <div>\ud83d\udd12 Mutation bubbles stay <b>locked</b> until you can afford them, then light up green</div>\n        <div>\ud83c\udfaf <b>Mutation range:</b> a Standard Zombie must be inside your green ring (72 range) to mutate \u2014 stand close to your horde, or the mutation will not fire</div>\n      </div>\n\n      <h2>Mutations</h2>\n      <div class=\"grid\">\n        <div>\ud83e\udda0 <b>Infector \u2014 20 \u00b7 30 health</b> stands upright like the person it was \u2014 long claws, glowing Biomass sacs on its back and shoulders, exposed ribs and spine spurs. Automatically launches arcing <b>Biomass grenades</b> at groups of humans every few seconds, and its touch <b>infects</b> anyone it reaches</div>\n        <div>\ud83c\udfc3 <b>Runner \u2014 40 \u00b7 THE STRIDER \u00b7 30 health</b> mottled cracked skin webbed with glowing Biomass veins and lung sacs. Its advantage is <b>TIRELESS CHASE</b> \u2014 the longer it stays locked onto one target, the faster it gets until nobody can outrun it, leaping to infect on contact</div>\n        <div>\ud83e\uddec <b>Mutator \u2014 50 \u00b7 50 health</b> channels bio-plasma into nearby Standard Zombies, evolving them automatically into Infectors, Runners, or Brutes to match nearby threats</div>\n        <div>\ud83d\udc79 <b>BRUTE \u2014 60 \u00b7 60 health</b> huge <b style=\"color:#ff8a7a\">red</b> tank \u2014 slams both fists overhead to wreck <b>all vehicles</b> in three hits, panicking nearby civilians, damaging and turning civilians, and dealing lethal damage to armed police, SWAT, and military</div>\n      </div>\n\n      <h2>Turning drivers \u2014 and whole crews</h2>\n      <p class=\"rule\">\ud83d\ude97 <b>Drivers can be turned too.</b> Walk up to a vehicle that's still <b>driving</b> (sedan, pickup, minivan, mail truck, garbage truck, or patrol car) and press <b>INFECT</b>: it brakes to a stop, and the driver climbs out <b>already turned</b> \u2014 a new zombie for your horde. An <b>Infector's Biomass grenade</b> does the same thing.</p>\n      <p class=\"rule\">\ud83d\ude93 <b>Response vehicles carry crews \u2014 and crews can be turned.</b> Press <b>INFECT</b> beside a <b>squad car</b>, a <b>SWAT van</b> or a <b>military jeep</b>, or land a <b>Biomass grenade</b> on one, and its crew climbs out already turned at the full rate for their kind.</p>\n\n      <h2>HUD counters &amp; threat</h2>\n      <p class=\"rule\"><b>Humans</b> is a true count of every living person in Zone 2 \u2014 adults and kids on foot, drivers still in vehicles, and crews inside squad cars, SWAT vans and jeeps. It starts at exactly <b>150</b> (including <b>12 police</b>) and counts <b>down</b> by one for every person infected. Nobody new ever spawns. <b>Infected</b> starts at <b>0</b> and counts <b>up</b> with every infection. <b>Threat</b> rises <b>Calm \u2192 Moderate \u2192 High \u2192 Moderately High \u2192 Severe</b> as your infected count grows.</p>\n\n      <h2>Escalation \u2014 how the zone answers</h2>\n      <p>The more people you infect, the harder the response pushes back. Nobody new spawns at any stage: people already in the neighborhood convert to stronger roles where they stand:</p>\n      <div class=\"grid\">\n        <div>\ud83d\ude31 <b>Panic (first infection)</b> \u2014 civilians scream and scatter, drivers floor it or abandon their cars, and police turn hostile. Tip: infect <b>civilians first</b> to build Biomass and numbers</div>\n        <div>\ud83d\ude10 <b>Moderate (10 infected)</b> \u2014 up to <b>6 civilians convert to police officers</b> where they stand and start fighting back</div>\n        <div>\ud83d\ude94 <b>High (20 infected)</b> \u2014 up to <b>4 more civilians convert to police</b> and up to <b>3 civilians convert to SWAT</b>, plus <b>+2 squad cars</b> and <b>+2 armoured SWAT vans</b> converted from traffic</div>\n        <div>\ud83e\ude96 <b>Moderately High (30 infected)</b> \u2014 SWAT converts up to <b>4 civilians + 2 police</b> and military converts up to <b>6 civilians + 5 police</b>, plus <b>+4 military jeeps</b> and <b>+1 SWAT van</b></div>\n        <div>\ud83d\udea8 <b>Severe (40 infected)</b> \u2014 <b>55% of remaining on-foot civilians and police convert to military soldiers</b> (SWAT stay SWAT), <b>55% of remaining traffic &amp; response vehicles</b> become hunting military jeeps, and <b>roadblocks</b> go up across key intersections</div>\n      </div>\n      <p class=\"rule\"><b>Fixed population \u2014 exactly 150 humans.</b> Zone 2 starts with exactly <b>150 humans</b> and <b>no one new ever spawns</b>. <b>Winning:</b> when the <b>Humans counter reaches zero</b>, the neighborhood is yours. If your Life bar empties, the horde scatters.</p>\n\n      <h2>The living neighborhood</h2>\n      <div class=\"grid\">\n        <div>\ud83c\udfe1 <b>Cul-de-sacs &amp; yards</b> \u2014 colorful houses with attached garages, driveway cars, chalk drawings, backyard BBQ wisps, curbside bins, and powerlines with perched birds</div>\n        <div>\ud83c\udfeb <b>School, fire station &amp; stores</b> \u2014 an unnamed neighborhood school with buses, full bike racks, and a crossing guard, a brick fire station, and boarded-up corner stores</div>\n        <div>\ud83c\udf33 <b>Two parks</b> \u2014 a playground park by the school and a pond park with a fountain, people fishing, and a fenced dog park</div>\n        <div>\ud83d\udeb6 <b>Neighbors out before dark</b> \u2014 families walking together, dog walkers on leashes, joggers, kids on bikes, kids playing basketball in cul-de-sacs, plus mail and garbage routes</div>\n      </div>\n      <p class=\"rule\"><b>Then it all breaks down.</b> The moment the outbreak starts, drivers panic \u2014 some floor it and run lights, others abandon their cars with hazards blinking \u2014 and neighbors scatter off the lawns and sidewalks screaming.</p>\n\n      <h2>Combat numbers</h2>\n      <div class=\"grid\">\n        <div>\ud83d\udd2b <b>Police handgun \u2014 single shot (every 0.50s), 3 damage</b> per hit</div>\n        <div>\ud83d\udd2b <b>SWAT submachine gun \u2014 rapid 5-round bursts, 4 damage</b> per bullet that hits</div>\n        <div>\ud83d\udd2b <b>Military foot rifle \u2014 sustained 5-round automatic bursts, 5 damage</b> per bullet that hits</div>\n        <div>\ud83d\udd25 <b>Jeep mounted machine gun \u2014 rotating gunner sprays 6-round bursts, 6 damage</b> per bullet at you or your zombies</div>\n        <div>\ud83e\udddf <b>Standard Zombie \u2014 20 health</b> (7 police hits, 5 SWAT bullets, 4 rifle bullets, or 4 MG bullets to drop one)</div>\n        <div>\ud83e\udda0 <b>Infector \u2014 30 health</b> \u00b7 \ud83c\udfc3 <b>Runner \u2014 30 health</b> \u00b7 \ud83d\udc79 <b>Brute \u2014 60 health</b></div>\n        <div>\ud83e\udda0 <b>All zombies infect, never kill</b> \u2014 Standard Zombies, Infectors, Runners and Brutes all infect humans on contact (each turn triggers a brief green Biomass burst)</div>\n        <div>\ud83d\udca5 <b>Brute vs vehicles</b> \u2014 exactly <b>three</b> slams destroy a squad car, SWAT van, jeep or roadblock with an <b>explosion</b>, leaving a persistent <b>burning, smoking wreck</b> obstacle</div>\n      </div>\n\n      <p class=\"rule\">\ud83e\ude96 <b>v1.9 responders:</b> police wear the Military Police (MP) vest and cap, soldiers wear full camo with MP6 rifles (Sergeants wear a black beret with gold chevrons), and military jeeps are army brownish-green with a white star on the hood, a driver, and a standing rear gunner.</p>\n      <h2>Good to know</h2>\n      <p class=\"rule\"><b>Buildings fade automatically.</b> Walk behind or right in front of a building and it turns see-through, and a green YOU label shows above your character \u2014 so you can always tell where you are.</p>\n\n      <button class=\"bigbtn\" id=\"btnGuideDone\">\u2713 &nbsp;GOT IT \u2014 CLOSE GUIDE</button>\n      <p style=\"text-align:center;font-size:13px;color:#8fa896;margin:12px 0 0;\">Zone 2 \u00b7 v1.9</p>\n    </div>\n  </div>\n\n  <div class=\"overlay hidden\" id=\"overOverlay\">\n    <div class=\"card\" id=\"overCard\">\n      <h1 id=\"overTitle\">YOU <em>FELL</em></h1>\n      <p id=\"overText\"></p>\n      <div class=\"grid\">\n        <div>\ud83e\udddf Total infected: <b id=\"finalInf\">0</b></div>\n        <div>\u2623 Biomass earned: <b id=\"finalBio\">0</b></div>\n        <div>\ud83d\udc79 Brutes made: <b id=\"finalBrutal\">0</b></div>\n        <div>\u23f1 Time survived: <b id=\"finalTime\">0:00</b></div>\n      </div>\n      <button class=\"bigbtn\" id=\"btnRestart\">\u21bb &nbsp;PLAY AGAIN</button>\n    </div>\n  </div>\n</div>\n";

  // ---- Verbatim Residential runtime (only the env bindings above it are new) ----
  function residentialRuntime(env) {
    var window = env.window, document = env.document, THREE = env.THREE;
    var requestAnimationFrame = env.requestAnimationFrame;
    var cancelAnimationFrame = env.cancelAnimationFrame;
    var setTimeout = env.setTimeout, setInterval = env.setInterval;
    var clearTimeout = env.clearTimeout, clearInterval = env.clearInterval;
    var performance = env.performance;
"use strict";
window.addEventListener('error', function(e){
  var b=document.getElementById('errBox'); if(!b) return;
  b.style.display='block'; b.textContent='Something hit a snag loading the 3D view: '+(e.message||'error')+'. Try reloading the page.';
});
/* ============================================================
   ZOMBIE INFECTION — 3D playable prototype (Three.js / WebGL)
   You control ONLY the main character. Zombies are autonomous.
   Game logic runs in the original 2D world coords (2600 x 1800);
   rendering maps them into a 3D city the camera follows through.
   ============================================================ */
var WORLD = { w: 5100, h: 3660 };
var SCALE = 0.045;
function to3X(x){ return (x - WORLD.w/2) * SCALE; }
function to3Z(y){ return (y - WORLD.h/2) * SCALE; }
/* ---- Zone 2 Residential street network (5100 x 3660, 3 cul-de-sacs, NO alleys) ---- */
var ROAD_XS = [220, 860, 1500, 2140, 2780, 3420, 4060, 4660];
var ROAD_YS = [220, 820, 1420, 2020, 2620, 3220];
var ROAD_HALF = 68, LANE_OFF = 24, SW_OFF = 95, SW_W = 54;

/* ---- Elementary School across expanded double-block (220..1500, 820..1420) ---- */
var SCHOOL_LOT = { x: 345, y: 945, w: 1030, h: 350 };
function isInSchool(x, y, pad){
  pad = pad || 0;
  return x > SCHOOL_LOT.x - pad && x < SCHOOL_LOT.x + SCHOOL_LOT.w + pad && y > SCHOOL_LOT.y - pad && y < SCHOOL_LOT.y + SCHOOL_LOT.h + pad;
}
/* ---- Fire Station in block (220..860, 1420..2020) ---- */
var FIRE_LOT = { x: 345, y: 1545, w: 390, h: 350 };

/* ---- Playground Park (near the school): block (1500..2140, 820..1420) ---- */
var PARK = { x: 1622, y: 942, w: 396, h: 356 };
PARK.cx = PARK.x + PARK.w / 2; PARK.cy = PARK.y + PARK.h / 2;
var PARK_POND = null;
var PARK_FOUNTAIN = null;
function isInPark(x, y, pad){
  pad = pad || 0;
  return x > PARK.x - pad && x < PARK.x + PARK.w + pad && y > PARK.y - pad && y < PARK.y + PARK.h + pad;
}

/* ---- Pond Park: spans four SE-central blocks (2780..4060, 2020..3220)
   with a large visible pond centered cleanly in the NW lawn, fountain centered in NE lawn,
   anglers fishing, and a fenced dog park inside it.
   x=3420 (2020..3220) and y=2620 (2780..4060) interior segments are closed to cars. ---- */
var PARK2 = { x: 2906, y: 2142, w: 1028, h: 956 };
PARK2.cx = PARK2.x + PARK2.w / 2; PARK2.cy = PARK2.y + PARK2.h / 2;
var PARK2_POND = { x: 3154, y: 2372, rx: 168, ry: 110 };
var PARK2_FOUNTAIN = { x: 3686, y: 2372, r: 44 };
var DOG_PARK = { x: 3565, y: 2715, w: 320, h: 315, gateY0: 2835, gateY1: 2915 };
var DOG_FENCE_BOXES = [
  { x: DOG_PARK.x, y: DOG_PARK.y, w: DOG_PARK.w, h: 10 },
  { x: DOG_PARK.x, y: DOG_PARK.y + DOG_PARK.h - 10, w: DOG_PARK.w, h: 10 },
  { x: DOG_PARK.x + DOG_PARK.w - 10, y: DOG_PARK.y, w: 10, h: DOG_PARK.h },
  { x: DOG_PARK.x, y: DOG_PARK.y, w: 10, h: DOG_PARK.gateY0 - DOG_PARK.y },
  { x: DOG_PARK.x, y: DOG_PARK.gateY1, w: 10, h: (DOG_PARK.y + DOG_PARK.h) - DOG_PARK.gateY1 }
];
function isInPark2(x, y, pad){
  pad = pad || 0;
  return x > PARK2.x - pad && x < PARK2.x + PARK2.w + pad && y > PARK2.y - pad && y < PARK2.y + PARK2.h + pad;
}

/* ---- 3 Cul-de-Sacs (dead-end residential courts with real circular turnaround bulbs) ---- */
var CUL_DE_SACS = [
  { id: 0, axis: 'H', fixed: 820,  entry: 2140, bulbX: 2380, bulbY: 820,  dir: 1,  bulbR: 84, swR: 114, stemHW: 46, closedMin: 2140, closedMax: 2780 },
  { id: 1, axis: 'H', fixed: 2620, entry: 1500, bulbX: 1260, bulbY: 2620, dir: -1, bulbR: 84, swR: 114, stemHW: 46, closedMin: 860,  closedMax: 1500 },
  { id: 2, axis: 'V', fixed: 4060, entry: 2020, bulbX: 4060, bulbY: 1795, dir: -1, bulbR: 84, swR: 114, stemHW: 46, closedMin: 1420, closedMax: 2020 }
];
function isClosedSegmentSpan(axis, coord, a, b){
  var lo = Math.min(a, b), hi = Math.max(a, b);
  if (axis === 'V' && coord === 860 && lo >= 820 && hi <= 1420) return true;
  if (axis === 'V' && coord === 3420 && lo >= 2020 && hi <= 3220) return true;
  if (axis === 'H' && coord === 2620 && lo >= 2780 && hi <= 4060) return true;
  for (var i = 0; i < CUL_DE_SACS.length; i++){
    var c = CUL_DE_SACS[i];
    if (c.axis === axis && c.fixed === coord && lo >= c.closedMin && hi <= c.closedMax) return true;
  }
  return false;
}
function isPointInCulDeSac(x, y, pad){
  pad = pad || 0;
  for (var i = 0; i < CUL_DE_SACS.length; i++){
    var c = CUL_DE_SACS[i];
    var dx = x - c.bulbX, dy = y - c.bulbY;
    if (dx * dx + dy * dy <= (c.swR + pad) * (c.swR + pad)) return c;
    if (c.axis === 'H'){
      var x0 = Math.min(c.entry, c.bulbX), x1 = Math.max(c.entry, c.bulbX);
      if (x >= x0 - pad && x <= x1 + pad && Math.abs(y - c.fixed) <= c.stemHW + 36 + pad) return c;
    } else {
      var y0 = Math.min(c.entry, c.bulbY), y1 = Math.max(c.entry, c.bulbY);
      if (y >= y0 - pad && y <= y1 + pad && Math.abs(x - c.fixed) <= c.stemHW + 36 + pad) return c;
    }
  }
  return null;
}

var cityTime = 0;
var INT = [];
(function(){
  for (var c = 0; c < ROAD_XS.length; c++) for (var r = 0; r < ROAD_YS.length; r++){
    var isArterial = (c === 1 || c === 3 || c === 5 || c === 7) && (r === 1 || r === 3 || r === 5);
    INT.push({ x: ROAD_XS[c], y: ROAD_YS[r], col: c, row: r,
      type: isArterial ? 'light' : 'stop',
      offset: ((c * 3 + r * 5) % 5) * 1.7, key: c + ',' + r, viz: null });
  }
})();
function findInter(x, y){ for (var i = 0; i < INT.length; i++) if (INT[i].x === x && INT[i].y === y) return INT[i]; return null; }
var LIGHT_CYCLE = 16;
function lightState(axis, inter){
  if (!inter || inter.type !== 'light') return 'green';
  var t = (cityTime + inter.offset) % LIGHT_CYCLE; if (t < 0) t += LIGHT_CYCLE;
  if (axis === 'NS') return t < 6 ? 'green' : (t < 7.5 ? 'yellow' : 'red');
  return (t >= 8 && t < 14) ? 'green' : ((t >= 14 && t < 15.5) ? 'yellow' : 'red');
}
function walkAllowed(moveAxis, inter){
  if (!inter || inter.type !== 'light') return true;
  return lightState(moveAxis, inter) === 'green';
}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
var buildings = [];
(function buildResidentialData(){
  var rng = mulberry(4207);
  var housePalette = [
    0xe5d3b3, 0x9eb89c, 0x8eaec7, 0xd8a373, 0xc96a56,
    0xcfd4d8, 0xb99d7c, 0xdfbe72, 0x8d9f87, 0xb47b64, 0xaec3cf, 0xd4c29e
  ];
  var roofPalette = [0x3d3a38, 0x4f433c, 0x2f353d, 0x5c483b, 0x45494e, 0x613b33];
  var carPalette = [0x8a2f27, 0x2f4d8a, 0xd8dade, 0x3a3f45, 0xc9a227, 0x4a6741, 0x6e473b, 0x5b8e7d, 0x8b8f94];
  window.__drivewaySpecs = [];
  window.__chalkSpecs = [];
  window.__binSpots = [];
  window.__schoolBuses = [];
  window.__schoolBikeRacks = [];
  window.__fireStationTrucks = [];
  window.__basketballHoops = [];
  window.__cornerStores = [];
  window.__alleySpecs = [];

  function addHouse(cfg){
    var idx = buildings.length;
    var b = {
      x: cfg.x, y: cfg.y, w: cfg.w, h: cfg.h,
      height: cfg.height || (2.65 + rng() * 0.25), /* ALL residential houses strictly single-story */
      bKind: cfg.bKind || 'house',
      faceSide: cfg.faceSide || 'S', /* N, S, E, W */
      colorHex: cfg.colorHex || housePalette[idx % housePalette.length],
      roofHex: cfg.roofHex || roofPalette[(idx * 3) % roofPalette.length],
      tone: 28 + Math.floor(rng() * 18),
      win: rng(),
      hue: rng(),
      boarded: !!cfg.boarded,
      hasGarage: cfg.bKind === 'house' || cfg.hasGarage,
      hasChalk: !!cfg.hasChalk
    };
    buildings.push(b);
    if (b.bKind === 'house'){
      var fs = b.faceSide;
      var cx = b.x + b.w * 0.5, cy = b.y + b.h * 0.5;
      var driveLen = cfg.driveLen || 76;
      var carEdgeDist = driveLen < 76 ? Math.max(29, driveLen - 40.5) : 33;
      var dx = 0, dy = 0, dw = 68, dh = driveLen, carAng = 0;
      var carX = cx, carY = cy, binX = cx, binY = cy;
      var chalkX = cx, chalkY = cy;
      /* Driveway spans 70..92 units from house front to outer sidewalk edge;
         car sits centered ~29.5..33 units behind the sidewalk edge (never overhanging sidewalk),
         and chalk sits on the open bare concrete half beside the car. */
      if (fs === 'S'){
        dx = b.x + b.w * 0.52 - 34; dy = b.y + b.h; dw = 68; dh = driveLen;
        carX = dx + 49; carY = dy + driveLen - carEdgeDist; carAng = -Math.PI / 2;
        chalkX = dx + 18; chalkY = dy + driveLen * 0.50;
        binX = b.x + b.w * 0.20; binY = dy + driveLen + 2;
      } else if (fs === 'N'){
        dx = b.x + b.w * 0.48 - 34; dy = b.y - driveLen; dw = 68; dh = driveLen;
        carX = dx + 19; carY = dy + carEdgeDist; carAng = Math.PI / 2;
        chalkX = dx + 50; chalkY = dy + driveLen * 0.50;
        binX = b.x + b.w * 0.80; binY = dy - 2;
      } else if (fs === 'E'){
        dx = b.x + b.w; dy = b.y + b.h * 0.52 - 34; dw = driveLen; dh = 68;
        carX = dx + driveLen - carEdgeDist; carY = dy + 49; carAng = Math.PI;
        chalkX = dx + driveLen * 0.50; chalkY = dy + 18;
        binX = dx + driveLen + 2; binY = b.y + b.h * 0.20;
      } else {
        dx = b.x - driveLen; dy = b.y + b.h * 0.48 - 34; dw = driveLen; dh = 68;
        carX = dx + carEdgeDist; carY = dy + 19; carAng = 0;
        chalkX = dx + driveLen * 0.50; chalkY = dy + 50;
        binX = dx - 2; binY = b.y + b.h * 0.80;
      }
      var kindRoll = rng();
      var vKind = kindRoll < 0.44 ? 'car' : (kindRoll < 0.74 ? 'pickup' : 'van');
      window.__drivewaySpecs.push({
        x: dx, y: dy, w: dw, h: dh, faceSide: fs,
        carX: carX, carY: carY, carAng: carAng, vKind: vKind,
        carCol: carPalette[(idx * 5 + Math.floor(rng() * 4)) % carPalette.length],
        houseIdx: idx
      });
      if (cfg.hasChalk || rng() < 0.34){
        window.__chalkSpecs.push({
          x: chalkX + (fs === 'E' || fs === 'W' ? (rng() - 0.5) * 8 : 0),
          y: chalkY + (fs === 'N' || fs === 'S' ? (rng() - 0.5) * 8 : 0),
          seed: idx
        });
      }
      if (!cfg.noBin && rng() < 0.65){
        window.__binSpots.push({ x: binX, y: binY, rot: carAng, idx: idx });
      }
    }
    return b;
  }

  /* 1. Elementary School spanning expanded plot (220..1500, 820..1420) — wide U-shaped school + courtyard + bus loop */
  addHouse({ x: 560, y: 960, w: 460, h: 130, height: 5.2, bKind: 'school_wide', faceSide: 'S', colorHex: 0xb86248, roofHex: 0x3b4046 });
  addHouse({ x: 560, y: 1090, w: 115, h: 155, height: 5.4, bKind: 'school', faceSide: 'E', colorHex: 0xa65841, roofHex: 0x3b4046 });
  addHouse({ x: 905, y: 1090, w: 115, h: 155, height: 5.4, bKind: 'school', faceSide: 'W', colorHex: 0xa65841, roofHex: 0x3b4046 });
  /* School buses parked along school east U-shaped asphalt bus loop */
  window.__schoolBuses.push({ x: 1295, y: 1030, angle: Math.PI / 2 });
  window.__schoolBuses.push({ x: 1295, y: 1125, angle: Math.PI / 2 });
  window.__schoolBuses.push({ x: 1295, y: 1220, angle: Math.PI / 2 });
  /* Full bike racks & tipped bikes clearly visible on the schoolyard east plaza */
  window.__schoolBikeRacks.push({ x: 1075, y: 1140, rot: 0, count: 5 });
  window.__schoolBikeRacks.push({ x: 1075, y: 1195, rot: 0, count: 5 });

  /* 2. Fire Station at Col 1, Row 2 (220..860, 1420..2020) — dark red firehouse with big bay doors & 2 fire engines */
  addHouse({ x: 355, y: 1555, w: 230, h: 250, height: 6.4, bKind: 'firestation', faceSide: 'E', colorHex: 0x6e1f1a, roofHex: 0x2f3338 });
  window.__fireStationTrucks.push({ x: 662, y: 1625, angle: 0 });
  window.__fireStationTrucks.push({ x: 662, y: 1735, angle: 0 });

  /* 3. Three Cul-de-Sacs with surrounding single-story houses (long driveways, zero sidewalk overlap) & inward basketball hoops */
  /* CDS 0: Maple Court (x: 2140..2780, y: 220..1420, bulb at 2380, 820) */
  addHouse({ x: 2285, y: 412, w: 150, h: 82, faceSide: 'N', colorHex: 0x9eb89c, hasChalk: true, driveLen: 70 });
  addHouse({ x: 2475, y: 412, w: 150, h: 82, faceSide: 'N', colorHex: 0xe5d3b3, driveLen: 70 });
  addHouse({ x: 2305, y: 554, w: 150, h: 82, faceSide: 'S', colorHex: 0x8eaec7, hasChalk: true, driveLen: 70, noBin: true });
  addHouse({ x: 2570, y: 748, w: 86,  h: 144, faceSide: 'W', colorHex: 0xdfbe72, driveLen: 76, noBin: true });
  addHouse({ x: 2305, y: 1004, w: 150, h: 82, faceSide: 'N', colorHex: 0xc96a56, driveLen: 70, noBin: true });
  addHouse({ x: 2285, y: 1144, w: 150, h: 82, faceSide: 'S', colorHex: 0xcfd4d8, hasChalk: true, driveLen: 70 });
  addHouse({ x: 2475, y: 1144, w: 150, h: 82, faceSide: 'S', colorHex: 0xb99d7c, driveLen: 70 });
  window.__alleySpecs.push({ x: 2262, y: 517, w: 396, h: 14 });
  window.__alleySpecs.push({ x: 2262, y: 1108, w: 396, h: 14 });
  /* Hoop 0 on NE edge of Maple Court bulb, facing INTO the bulb center (2380, 820) */
  (function(){
    var hx = 2444, hy = 756;
    window.__basketballHoops.push({ x: hx, y: hy, rot: Math.atan2(2380 - hx, 820 - hy), cdsIdx: 0 });
  })();

  /* CDS 1: Oak Court (x: 860..1500, y: 2020..3220, bulb at 1260, 2620) */
  addHouse({ x: 1008, y: 2212, w: 150, h: 82, faceSide: 'N', colorHex: 0xd8a373, hasChalk: true, driveLen: 70 });
  addHouse({ x: 1198, y: 2212, w: 150, h: 82, faceSide: 'N', colorHex: 0x8d9f87, driveLen: 70 });
  addHouse({ x: 1185, y: 2354, w: 150, h: 82, faceSide: 'S', colorHex: 0xaec3cf, hasChalk: true, driveLen: 70, noBin: true });
  addHouse({ x: 984,  y: 2548, w: 86,  h: 144, faceSide: 'E', colorHex: 0xe5d3b3, driveLen: 76, noBin: true });
  addHouse({ x: 1185, y: 2804, w: 150, h: 82, faceSide: 'N', colorHex: 0xb47b64, driveLen: 70, noBin: true });
  addHouse({ x: 1008, y: 2944, w: 150, h: 82, faceSide: 'S', colorHex: 0x9eb89c, driveLen: 70 });
  addHouse({ x: 1198, y: 2944, w: 150, h: 82, faceSide: 'S', colorHex: 0xdfbe72, hasChalk: true, driveLen: 70 });
  window.__alleySpecs.push({ x: 982, y: 2317, w: 396, h: 14 });
  window.__alleySpecs.push({ x: 982, y: 2908, w: 396, h: 14 });
  /* Hoop 1 on NW edge of Oak Court bulb, facing INTO the bulb center (1260, 2620) */
  (function(){
    var hx = 1196, hy = 2556;
    window.__basketballHoops.push({ x: hx, y: hy, rot: Math.atan2(1260 - hx, 2620 - hy), cdsIdx: 1 });
  })();

  /* CDS 2: Pine Court (x: 3420..4660, y: 1420..2020, bulb at 4060, 1795) */
  addHouse({ x: 3566, y: 1612, w: 150, h: 80, faceSide: 'N', colorHex: 0xcfd4d8, hasChalk: true, driveLen: 70 });
  addHouse({ x: 3566, y: 1748, w: 150, h: 80, faceSide: 'S', colorHex: 0x8eaec7, driveLen: 70 });
  addHouse({ x: 3786, y: 1715, w: 84,  h: 150, faceSide: 'E', colorHex: 0xd8a373, driveLen: 76, noBin: true });
  addHouse({ x: 3985, y: 1618, w: 150, h: 60,  faceSide: 'N', colorHex: 0x9eb89c, hasChalk: true, driveLen: 76 });
  addHouse({ x: 4250, y: 1715, w: 84,  h: 150, faceSide: 'W', colorHex: 0xc96a56, driveLen: 76, noBin: true });
  addHouse({ x: 4368, y: 1612, w: 150, h: 80, faceSide: 'N', colorHex: 0xe5d3b3, driveLen: 70 });
  addHouse({ x: 4368, y: 1748, w: 150, h: 80, faceSide: 'S', colorHex: 0xb99d7c, driveLen: 70 });
  window.__alleySpecs.push({ x: 3542, y: 1713, w: 186, h: 14 });
  window.__alleySpecs.push({ x: 4356, y: 1713, w: 182, h: 14 });
  /* Hoop 2 on NE edge of Pine Court bulb, facing INTO the bulb center (4060, 1795) */
  (function(){
    var hx = 4124, hy = 1731;
    window.__basketballHoops.push({ x: hx, y: hy, rot: Math.atan2(4060 - hx, 1795 - hy), cdsIdx: 2 });
  })();

  /* 4. Standard Residential Blocks + 4 Boarded-Up Corner Stores + Cleared Plots around School & Pond Park */
  var specialBlocks = {
    '0,1': 'school',
    '1,1': 'school',
    '2,1': 'park1',
    '0,2': 'firestation',
    '3,0': 'cds0', '3,1': 'cds0',
    '1,3': 'cds1', '1,4': 'cds1',
    '4,3': 'park2', '5,3': 'park2',
    '4,4': 'park2', '5,4': 'park2',
    '5,2': 'cds2', '6,2': 'cds2'
  };
  var storeCorners = {
    '3,2': 'SW', /* South-facing near (2140, 2020) */
    '4,1': 'SE', /* South-facing near (3420, 1420) */
    '2,4': 'SW', /* South-facing near (1500, 3220) */
    '0,3': 'SE'  /* South-facing near (860, 2620) */
  };
  var SW_EDGE = ROAD_HALF + SW_W; /* 122 from road center */
  var DRIVE_LEN = 76;             /* 122..198 from road center */
  var SETBACK = SW_EDGE + DRIVE_LEN; /* 198 from road center */
  var ALLEY_SHIFT = 6;            /* shift back-to-back rows slightly toward their street */
  var ALLEY_W = 14;               /* narrow gravel/dirt service lane (10-16 world units) */

  for (var cx = 0; cx < ROAD_XS.length - 1; cx++){
    for (var cy = 0; cy < ROAD_YS.length - 1; cy++){
      var bk = cx + ',' + cy;
      if (specialBlocks[bk]) continue;
      var rx0 = ROAD_XS[cx], rx1 = ROAD_XS[cx + 1];
      var ry0 = ROAD_YS[cy], ry1 = ROAD_YS[cy + 1];
      var x0 = rx0 + SW_EDGE, x1 = rx1 - SW_EDGE;
      var y0 = ry0 + DRIVE_LEN + SW_EDGE, y1 = ry1 - DRIVE_LEN - SW_EDGE;
      var bw = rx1 - rx0 - SW_EDGE * 2;
      var hw = 148, hh = 82;

      /* Clear the facing house rows North (1,0 S) & South (1,2 N) of School so School has its own open plot */
      var skipNorthRow = (bk === '1,2');
      var skipSouthRow = (bk === '1,0');
      var isBackToBack = !skipNorthRow && !skipSouthRow;
      var rowShift = isBackToBack ? ALLEY_SHIFT : 0;
      var rowDriveLen = DRIVE_LEN - rowShift;

      if (isBackToBack){
        window.__alleySpecs.push({
          x: x0, y: (ry0 + ry1) * 0.5 - ALLEY_W * 0.5, w: x1 - x0, h: ALLEY_W
        });
      }

      var sc = storeCorners[bk];
      var slots = [
        { key: 'NW', x: x0 + 18,          y: y0 - rowShift,           storeY: y0,      faceSide: 'N', skip: skipNorthRow },
        { key: 'NE', x: x1 - hw - 18,     y: y0 - rowShift,           storeY: y0,      faceSide: 'N', skip: skipNorthRow },
        { key: 'SW', x: x0 + 18,          y: y1 + rowShift - hh,      storeY: y1 - hh, faceSide: 'S', skip: skipSouthRow },
        { key: 'SE', x: x1 - hw - 18,     y: y1 + rowShift - hh,      storeY: y1 - hh, faceSide: 'S', skip: skipSouthRow }
      ];
      for (var si = 0; si < slots.length; si++){
        var sl = slots[si];
        if (sl.skip) continue;
        if (sc === sl.key){
          var sb = addHouse({
            x: sl.x, y: sl.storeY + 18, w: 146, h: 92, height: 4.3,
            bKind: 'cornerstore', boarded: true,
            faceSide: sl.faceSide, colorHex: 0x8e5d49, roofHex: 0x3b3d42
          });
          window.__cornerStores.push(sb);
        } else {
          addHouse({
            x: sl.x, y: sl.y, w: hw + Math.floor((rng() - 0.5) * 14), h: hh + Math.floor((rng() - 0.5) * 6),
            faceSide: sl.faceSide, driveLen: rowDriveLen,
            hasChalk: (rng() < 0.36)
          });
        }
      }
    }
  }

  /* 5. Outer Edge Neighborhoods (fill East 4782..5100 and South 3342..3660 strips + SE corner — no empty grass edges!) */
  var eastRoadX = ROAD_XS[ROAD_XS.length - 1]; /* 4660 */
  var eastFrontX = eastRoadX + SETBACK;        /* 4858 */
  for (var ecy = 0; ecy < ROAD_YS.length - 1; ecy++){
    var ery0 = ROAD_YS[ecy] + SW_EDGE, ery1 = ROAD_YS[ecy + 1] - SW_EDGE;
    var eh = 142, ew = 86;
    [ery0 + 18, ery1 - eh - 18].forEach(function(eyPos){
      addHouse({
        x: eastFrontX, y: eyPos, w: ew, h: eh,
        faceSide: 'W', driveLen: DRIVE_LEN,
        hasChalk: (rng() < 0.35)
      });
    });
  }

  var southRoadY = ROAD_YS[ROAD_YS.length - 1]; /* 3220 */
  var southFrontY = southRoadY + SETBACK;       /* 3418 */
  for (var scx = 0; scx < ROAD_XS.length - 1; scx++){
    var srx0 = ROAD_XS[scx] + SW_EDGE, srx1 = ROAD_XS[scx + 1] - SW_EDGE;
    var swH = 148, shH = 86;
    [srx0 + 18, srx1 - swH - 18].forEach(function(sxPos){
      addHouse({
        x: sxPos, y: southFrontY, w: swH, h: shH,
        faceSide: 'N', driveLen: DRIVE_LEN,
        hasChalk: (rng() < 0.35)
      });
    });
  }
  /* SE Corner lot (4782..5100, 3342..3660) */
  addHouse({ x: eastFrontX, y: southFrontY, w: 88, h: 128, faceSide: 'W', driveLen: DRIVE_LEN, hasChalk: true });
})();
var _bGrid = null, _bGridCols = 0, _bGridRows = 0, _bGridCell = 400, _bQueryStamp = 1;
(function buildBuildingGrid(){
  _bGridCols = Math.ceil(WORLD.w / _bGridCell) + 1;
  _bGridRows = Math.ceil(WORLD.h / _bGridCell) + 1;
  _bGrid = new Array(_bGridCols * _bGridRows);
  for (var i = 0; i < buildings.length; i++){
    var b = buildings[i];
    var x0 = Math.max(0, Math.floor((b.x - 40) / _bGridCell));
    var x1 = Math.min(_bGridCols - 1, Math.floor((b.x + b.w + 40) / _bGridCell));
    var y0 = Math.max(0, Math.floor((b.y - 40) / _bGridCell));
    var y1 = Math.min(_bGridRows - 1, Math.floor((b.y + b.h + 40) / _bGridCell));
    for (var gy = y0; gy <= y1; gy++){
      for (var gx = x0; gx <= x1; gx++){
        var idx = gy * _bGridCols + gx;
        if (!_bGrid[idx]) _bGrid[idx] = [];
        _bGrid[idx].push(b);
      }
    }
  }
})();
var _propBoxes = [], _propCircles = [];
var _propBoxGrid = null, _propCircleGrid = null;
function addStaticPropBox(x, y, w, h){ _propBoxes.push({ x: x, y: y, w: w, h: h }); }
function addStaticPropCircle(x, y, r){ _propCircles.push({ x: x, y: y, r: r }); }
var _fencesIndexed = false;
function buildPropCollisionGrids(){
  if (!_bGridCols || !_bGridRows) return;
  if (!_fencesIndexed){
    _fencesIndexed = true;
    for (var dfi = 0; dfi < DOG_FENCE_BOXES.length; dfi++) _propBoxes.push(DOG_FENCE_BOXES[dfi]);
  }
  _propBoxGrid = new Array(_bGridCols * _bGridRows);
  for (var i = 0; i < _propBoxes.length; i++){
    var b = _propBoxes[i];
    var x0 = Math.max(0, Math.floor((b.x - 40) / _bGridCell));
    var x1 = Math.min(_bGridCols - 1, Math.floor((b.x + b.w + 40) / _bGridCell));
    var y0 = Math.max(0, Math.floor((b.y - 40) / _bGridCell));
    var y1 = Math.min(_bGridRows - 1, Math.floor((b.y + b.h + 40) / _bGridCell));
    for (var gy = y0; gy <= y1; gy++){
      for (var gx = x0; gx <= x1; gx++){
        var idx = gy * _bGridCols + gx;
        if (!_propBoxGrid[idx]) _propBoxGrid[idx] = [];
        _propBoxGrid[idx].push(b);
      }
    }
  }
  _propCircleGrid = new Array(_bGridCols * _bGridRows);
  for (var j = 0; j < _propCircles.length; j++){
    var c = _propCircles[j];
    var pad = c.r + 40;
    var cx0 = Math.max(0, Math.floor((c.x - pad) / _bGridCell));
    var cx1 = Math.min(_bGridCols - 1, Math.floor((c.x + pad) / _bGridCell));
    var cy0 = Math.max(0, Math.floor((c.y - pad) / _bGridCell));
    var cy1 = Math.min(_bGridRows - 1, Math.floor((c.y + pad) / _bGridCell));
    for (var cgy = cy0; cgy <= cy1; cgy++){
      for (var cgx = cx0; cgx <= cx1; cgx++){
        var cidx = cgy * _bGridCols + cgx;
        if (!_propCircleGrid[cidx]) _propCircleGrid[cidx] = [];
        _propCircleGrid[cidx].push(c);
      }
    }
  }
}
var _colOut = { x: 0, y: 0 };
function _collideAABBList(list, x, y, r){
  if (!list) return null;
  var r2 = r * r;
  for (var i = 0; i < list.length; i++){
    var b = list[i];
    var nx = Math.max(b.x, Math.min(x, b.x + b.w));
    var ny = Math.max(b.y, Math.min(y, b.y + b.h));
    var dx = x - nx, dy = y - ny;
    if (dx * dx + dy * dy < r2){
      if (dx === 0 && dy === 0){
        var dl = x - b.x, dr = (b.x + b.w) - x, dt2 = y - b.y, db = (b.y + b.h) - y;
        var m = Math.min(dl, dr, dt2, db);
        if (m === dl){ _colOut.x = b.x - r; _colOut.y = y; }
        else if (m === dr){ _colOut.x = b.x + b.w + r; _colOut.y = y; }
        else if (m === dt2){ _colOut.x = x; _colOut.y = b.y - r; }
        else { _colOut.x = x; _colOut.y = b.y + b.h + r; }
        return _colOut;
      }
      var d = Math.sqrt(dx * dx + dy * dy) || 1;
      _colOut.x = nx + dx / d * r; _colOut.y = ny + dy / d * r;
      return _colOut;
    }
  }
  return null;
}
function collide(x, y, r, skipVehicles){
  if (PARK_POND){
    var pdx = x - PARK_POND.x, pdy = y - PARK_POND.y;
    var prx = PARK_POND.rx + r, pry = PARK_POND.ry + r;
    var pe = (pdx * pdx) / (prx * prx) + (pdy * pdy) / (pry * pry);
    if (pe < 1){
      if (pe < 1e-6){ _colOut.x = PARK_POND.x + prx; _colOut.y = y; return _colOut; }
      var pf = 1 / Math.sqrt(pe);
      _colOut.x = PARK_POND.x + pdx * pf; _colOut.y = PARK_POND.y + pdy * pf; return _colOut;
    }
  }
  if (PARK_FOUNTAIN){
    var fdx = x - PARK_FOUNTAIN.x, fdy = y - PARK_FOUNTAIN.y, fr = PARK_FOUNTAIN.r + r;
    var fd2 = fdx * fdx + fdy * fdy;
    if (fd2 < fr * fr){
      var fd = Math.sqrt(fd2);
      if (fd < 0.01){ _colOut.x = PARK_FOUNTAIN.x + fr; _colOut.y = y; return _colOut; }
      _colOut.x = PARK_FOUNTAIN.x + fdx / fd * fr; _colOut.y = PARK_FOUNTAIN.y + fdy / fd * fr; return _colOut;
    }
  }
  /* Pond Park pond (ellipse) and fountain (circle) are solid — walk around them */
  var p2dx = x - PARK2_POND.x, p2dy = y - PARK2_POND.y;
  var p2rx = PARK2_POND.rx + r, p2ry = PARK2_POND.ry + r;
  var p2e = (p2dx * p2dx) / (p2rx * p2rx) + (p2dy * p2dy) / (p2ry * p2ry);
  if (p2e < 1){
    if (p2e < 1e-6){ _colOut.x = PARK2_POND.x + p2rx; _colOut.y = y; return _colOut; }
    var p2f = 1 / Math.sqrt(p2e);
    _colOut.x = PARK2_POND.x + p2dx * p2f; _colOut.y = PARK2_POND.y + p2dy * p2f; return _colOut;
  }
  var f2dx = x - PARK2_FOUNTAIN.x, f2dy = y - PARK2_FOUNTAIN.y, f2r = PARK2_FOUNTAIN.r + r;
  var f2d2 = f2dx * f2dx + f2dy * f2dy;
  if (f2d2 < f2r * f2r){
    var f2d = Math.sqrt(f2d2);
    if (f2d < 0.01){ _colOut.x = PARK2_FOUNTAIN.x + f2r; _colOut.y = y; return _colOut; }
    _colOut.x = PARK2_FOUNTAIN.x + f2dx / f2d * f2r; _colOut.y = PARK2_FOUNTAIN.y + f2dy / f2d * f2r; return _colOut;
  }
  /* Fences live in _propBoxGrid during play; fall back to linear scan only before grid init */
  if (!_propBoxGrid){
    if (_collideAABBList(DOG_FENCE_BOXES, x, y, r)) return _colOut;
  }
  if (_bGrid){
    var gx = Math.max(0, Math.min(_bGridCols - 1, (x / _bGridCell) | 0));
    var gy = Math.max(0, Math.min(_bGridRows - 1, (y / _bGridCell) | 0));
    var cell = _bGrid[gy * _bGridCols + gx];
    if (cell){
      var r2 = r * r;
      for (var i = 0; i < cell.length; i++){
        var b = cell[i];
        var nx = Math.max(b.x, Math.min(x, b.x + b.w));
        var ny = Math.max(b.y, Math.min(y, b.y + b.h));
        var dx = x - nx, dy = y - ny;
        if (dx*dx + dy*dy < r2){
          if (dx === 0 && dy === 0){
            var dl = b.x <= 0 ? 1e9 : x - b.x;
            var dr = b.x + b.w >= WORLD.w ? 1e9 : (b.x + b.w) - x;
            var dt2 = b.y <= 0 ? 1e9 : y - b.y;
            var db = b.y + b.h >= WORLD.h ? 1e9 : (b.y + b.h) - y;
            var m = Math.min(dl, dr, dt2, db);
            if (m === dl) { _colOut.x = b.x - r; _colOut.y = y; }
            else if (m === dr) { _colOut.x = b.x + b.w + r; _colOut.y = y; }
            else if (m === dt2) { _colOut.x = x; _colOut.y = b.y - r; }
            else { _colOut.x = x; _colOut.y = b.y + b.h + r; }
            return _colOut;
          }
          var d = Math.sqrt(dx*dx + dy*dy) || 1;
          _colOut.x = nx + dx/d*r; _colOut.y = ny + dy/d*r; return _colOut;
        }
      }
    }
  }
  if (_propBoxGrid){
    var pbx = Math.max(0, Math.min(_bGridCols - 1, (x / _bGridCell) | 0));
    var pby = Math.max(0, Math.min(_bGridRows - 1, (y / _bGridCell) | 0));
    var pbcell = _propBoxGrid[pby * _bGridCols + pbx];
    if (pbcell && _collideAABBList(pbcell, x, y, r)) return _colOut;
  }
  if (_propCircleGrid){
    var pcx = Math.max(0, Math.min(_bGridCols - 1, (x / _bGridCell) | 0));
    var pcy = Math.max(0, Math.min(_bGridRows - 1, (y / _bGridCell) | 0));
    var pccell = _propCircleGrid[pcy * _bGridCols + pcx];
    if (pccell){
      for (var pci = 0; pci < pccell.length; pci++){
        var pc = pccell[pci];
        var cdx = x - pc.x, cdy = y - pc.y, cr = pc.r + r;
        var cd2 = cdx * cdx + cdy * cdy;
        if (cd2 < cr * cr){
          var cd = Math.sqrt(cd2);
          if (cd < 0.01){ _colOut.x = pc.x + cr; _colOut.y = y; return _colOut; }
          _colOut.x = pc.x + cdx / cd * cr; _colOut.y = pc.y + cdy / cd * cr; return _colOut;
        }
      }
    }
  }
  if (S && S.roadblocks){
    for (var ri = 0; ri < S.roadblocks.length; ri++){
      var rb = S.roadblocks[ri];
      var rnx = Math.max(rb.x - rb.hw, Math.min(x, rb.x + rb.hw));
      var rny = Math.max(rb.y - rb.hh, Math.min(y, rb.y + rb.hh));
      var rdx = x - rnx, rdy = y - rny;
      if (rdx*rdx + rdy*rdy < r*r){
        if (rdx === 0 && rdy === 0){ _colOut.x = rb.x - rb.hw - r; _colOut.y = y; return _colOut; }
        var rd = Math.sqrt(rdx*rdx + rdy*rdy) || 1;
        _colOut.x = rnx + rdx/rd*r; _colOut.y = rny + rdy/rd*r; return _colOut;
      }
    }
  }
  if (S && S.wrecks){
    for (var wi = 0; wi < S.wrecks.length; wi++){
      var wk = S.wrecks[wi];
      var ca = wk.ca !== undefined ? wk.ca : Math.cos(wk.angle || 0);
      var sa = wk.sa !== undefined ? wk.sa : Math.sin(wk.angle || 0);
      var vx = x - wk.x, vy = y - wk.y;
      var lx = vx * ca + vy * sa;
      var ly = -vx * sa + vy * ca;
      var cx = Math.max(-wk.hl, Math.min(lx, wk.hl));
      var cy = Math.max(-wk.hw, Math.min(ly, wk.hw));
      var dlx = lx - cx, dly = ly - cy;
      if (dlx * dlx + dly * dly < r * r){
        var pnx, pny;
        if (dlx === 0 && dly === 0){
          if (wk.hl - Math.abs(lx) < wk.hw - Math.abs(ly)){
            pnx = (lx >= 0 ? 1 : -1) * (wk.hl + r); pny = ly;
          } else {
            pnx = lx; pny = (ly >= 0 ? 1 : -1) * (wk.hw + r);
          }
        } else {
          var wd = Math.sqrt(dlx * dlx + dly * dly) || 1;
          pnx = cx + dlx / wd * r;
          pny = cy + dly / wd * r;
        }
        _colOut.x = wk.x + pnx * ca - pny * sa; _colOut.y = wk.y + pnx * sa + pny * ca; return _colOut;
      }
    }
  }
  if (!skipVehicles){
    if (_pGrid){
      var pgx = Math.max(0, Math.min(_bGridCols - 1, (x / _bGridCell) | 0));
      var pgy = Math.max(0, Math.min(_bGridRows - 1, (y / _bGridCell) | 0));
      var pcell = _pGrid[pgy * _bGridCols + pgx];
      if (pcell){
        var pExcl = window.__parkedExcluded;
        for (var pi = 0; pi < pcell.length; pi++){
          var pk = pcell[pi];
          if (!pk.noConvert && pExcl && pExcl[pk.specIdx]) continue;
          if (_collideOBB(x, y, r, pk.x, pk.y, pk.hl, pk.hw, pk.ca, pk.sa)) return _colOut;
        }
      }
    }
    if (S && S.traffic){
      for (var ti = 0; ti < S.traffic.length; ti++){
        var tc = S.traffic[ti];
        var tca = tc._ca !== undefined ? tc._ca : Math.cos(tc.angle || 0);
        var tsa = tc._sa !== undefined ? tc._sa : Math.sin(tc.angle || 0);
        if (_collideOBB(x, y, r, tc.x, tc.y, tc.hl || 25.5, tc.hw || 12.5, tca, tsa)) return _colOut;
      }
    }
    if (S && S.vehicles){
      for (var vi = 0; vi < S.vehicles.length; vi++){
        var vh = S.vehicles[vi];
        var vfa = vh.moveDir !== undefined ? vh.moveDir : (vh.dir !== undefined ? vh.dir : (vh.angle || 0));
        var vca = vh._ca !== undefined ? vh._ca : Math.cos(vfa);
        var vsa = vh._sa !== undefined ? vh._sa : Math.sin(vfa);
        if (_collideOBB(x, y, r, vh.x, vh.y, vh.hl || 28, vh.hw || 14, vca, vsa)) return _colOut;
      }
    }
    if (S && S.huskBoxes){
      for (var hbi = 0; hbi < S.huskBoxes.length; hbi++){
        var hb = S.huskBoxes[hbi];
        if (_collideOBB(x, y, r, hb.x, hb.y, hb.hl, hb.hw, hb.ca, hb.sa)) return _colOut;
      }
    }
  }
  return null;
}
var _pGrid = null;
function _buildParkedGrid(){
  if (!_bGridCols || !_bGridRows) return;
  _pGrid = new Array(_bGridCols * _bGridRows);
  var allParked = [];
  if (window.__parkedSpecs){
    for (var i = 0; i < window.__parkedSpecs.length; i++){
      var sp = window.__parkedSpecs[i];
      allParked.push({
        specIdx: i, noConvert: false,
        x: sp.x, y: sp.y, hl: sp.hl || 25.5, hw: sp.hw || 12.5,
        ca: Math.cos(sp.angle || 0), sa: Math.sin(sp.angle || 0)
      });
    }
  }
  if (window.__parkedExtras){
    for (var j = 0; j < window.__parkedExtras.length; j++){
      var ex = window.__parkedExtras[j];
      allParked.push({
        specIdx: -1, noConvert: true,
        x: ex.x, y: ex.y, hl: ex.hl || 25.5, hw: ex.hw || 12.5,
        ca: Math.cos(ex.angle || 0), sa: Math.sin(ex.angle || 0)
      });
    }
  }
  for (var k = 0; k < allParked.length; k++){
    var pk = allParked[k];
    var pad = pk.hl + pk.hw + 40;
    var x0 = Math.max(0, Math.floor((pk.x - pad) / _bGridCell));
    var x1 = Math.min(_bGridCols - 1, Math.floor((pk.x + pad) / _bGridCell));
    var y0 = Math.max(0, Math.floor((pk.y - pad) / _bGridCell));
    var y1 = Math.min(_bGridRows - 1, Math.floor((pk.y + pad) / _bGridCell));
    for (var gy = y0; gy <= y1; gy++){
      for (var gx = x0; gx <= x1; gx++){
        var idx = gy * _bGridCols + gx;
        if (!_pGrid[idx]) _pGrid[idx] = [];
        _pGrid[idx].push(pk);
      }
    }
  }
}
function _collideOBB(x, y, r, ox, oy, hl, hw, ca, sa){
  var vx = x - ox, vy = y - oy;
  var bound = hl + hw + r;
  if (Math.abs(vx) > bound || Math.abs(vy) > bound) return false;
  var lx = vx * ca + vy * sa;
  var ly = -vx * sa + vy * ca;
  var cx = Math.max(-hl, Math.min(lx, hl));
  var cy = Math.max(-hw, Math.min(ly, hw));
  var dlx = lx - cx, dly = ly - cy;
  if (dlx * dlx + dly * dly < r * r){
    var pnx, pny;
    if (dlx === 0 && dly === 0){
      if (hl - Math.abs(lx) < hw - Math.abs(ly)){
        pnx = (lx >= 0 ? 1 : -1) * (hl + r); pny = ly;
      } else {
        pnx = lx; pny = (ly >= 0 ? 1 : -1) * (hw + r);
      }
    } else {
      var wd = Math.sqrt(dlx * dlx + dly * dly) || 1;
      pnx = cx + dlx / wd * r;
      pny = cy + dly / wd * r;
    }
    _colOut.x = ox + pnx * ca - pny * sa;
    _colOut.y = oy + pnx * sa + pny * ca;
    return true;
  }
  return false;
}
function _collideDynamicVehiclesOnly(x, y, r){
  if (S && S.traffic){
    for (var ti = 0; ti < S.traffic.length; ti++){
      var tc = S.traffic[ti];
      var tca = tc._ca !== undefined ? tc._ca : Math.cos(tc.angle || 0);
      var tsa = tc._sa !== undefined ? tc._sa : Math.sin(tc.angle || 0);
      if (_collideOBB(x, y, r, tc.x, tc.y, tc.hl || 25.5, tc.hw || 12.5, tca, tsa)) return true;
    }
  }
  if (S && S.vehicles){
    for (var vi = 0; vi < S.vehicles.length; vi++){
      var vh = S.vehicles[vi];
      var vfa = vh.moveDir !== undefined ? vh.moveDir : (vh.dir !== undefined ? vh.dir : (vh.angle || 0));
      var vca = vh._ca !== undefined ? vh._ca : Math.cos(vfa);
      var vsa = vh._sa !== undefined ? vh._sa : Math.sin(vfa);
      if (_collideOBB(x, y, r, vh.x, vh.y, vh.hl || 28, vh.hw || 14, vca, vsa)) return true;
    }
  }
  return false;
}
function syncPedPosFromWorld(h){
  if (!h || !h.pAxis) return;
  if (h.pAxis === 'V'){
    h.pPos = Math.max(90, Math.min(WORLD.h - 90, h.y));
    h.pLatOff = Math.max(-44, Math.min(44, h.x - (ROAD_XS[h.pRoad] + h.pSide * SW_OFF)));
  } else {
    h.pPos = Math.max(90, Math.min(WORLD.w - 90, h.x));
    h.pLatOff = Math.max(-44, Math.min(44, h.y - (ROAD_YS[h.pRoad] + h.pSide * SW_OFF)));
  }
}
function resolveCharVehicleOverlaps(){
  if (!S) return;
  if (S.player && _collideDynamicVehiclesOnly(S.player.x, S.player.y, S.player.r + 1)){
    clampWorld(S.player, S.player.r);
  }
  if (S.humans){
    for (var i = 0; i < S.humans.length; i++){
      var h = S.humans[i];
      if (h.pgSlot && h.pgPhase !== 'fled' && h.pgPhase !== 'returning') continue;
      if (_collideDynamicVehiclesOnly(h.x, h.y, h.r + 2)){
        clampWorld(h, h.r);
        if (_collideDynamicVehiclesOnly(h.x, h.y, h.r + 1)){
          var px = _colOut.x, py = _colOut.y;
          h.x = px; h.y = py;
          clampWorld(h, h.r);
        }
        if (h.pAxis && !S.outbreakStarted) syncPedPosFromWorld(h);
      }
    }
  }
  if (S.zombies){
    for (var j = 0; j < S.zombies.length; j++){
      var z = S.zombies[j];
      if (_collideDynamicVehiclesOnly(z.x, z.y, z.r)) clampWorld(z, z.r);
    }
  }
}
var EDGE_BOUND = 28;
function clampWorldBounds(e, r){
  var bPad = Math.max(r, EDGE_BOUND + r);
  var nx = Math.max(bPad, Math.min(WORLD.w - bPad, e.x));
  var ny = Math.max(bPad, Math.min(WORLD.h - bPad, e.y));
  if (nx !== e.x || ny !== e.y){
    e.x = nx; e.y = ny;
    clampWorld(e, r, !!(e && e.isVeh));
  }
}
function clampWorld(e, r, skipVehicles){
  var bPad = Math.max(r, EDGE_BOUND + r);
  for (var iter = 0; iter < 5; iter++){
    e.x = Math.max(bPad, Math.min(WORLD.w - bPad, e.x));
    e.y = Math.max(bPad, Math.min(WORLD.h - bPad, e.y));
    var c = collide(e.x, e.y, r, skipVehicles);
    if (!c) break;
    e.x = c.x; e.y = c.y;
  }
  e.x = Math.max(bPad, Math.min(WORLD.w - bPad, e.x));
  e.y = Math.max(bPad, Math.min(WORLD.h - bPad, e.y));
}
function moveWithSlide(e, nx, ny){
  var r = e.r;
  var skipVeh = !!(e && e.isVeh);
  var bPad = Math.max(r, EDGE_BOUND + r);
  var cx = Math.max(bPad, Math.min(WORLD.w - bPad, nx));
  var cy = Math.max(bPad, Math.min(WORLD.h - bPad, ny));
  var hit = collide(cx, cy, r, skipVeh);
  if (!hit){ e.x = cx; e.y = cy; return; }
  var hpx = hit.x, hpy = hit.y;
  /* Tangential sliding along collision normal: glides smoothly around poles, stop signs, grills, and vehicles */
  var nrmX = hpx - cx, nrmY = hpy - cy;
  var nrmL = Math.sqrt(nrmX * nrmX + nrmY * nrmY);
  var ddx = cx - e.x, ddy = cy - e.y;
  var stepLen = Math.sqrt(ddx * ddx + ddy * ddy);
  if (nrmL > 1e-4 && stepLen > 1e-4){
    nrmX /= nrmL; nrmY /= nrmL;
    var dot = ddx * nrmX + ddy * nrmY;
    if (dot < 0){
      var sx = Math.max(bPad, Math.min(WORLD.w - bPad, e.x + ddx - dot * nrmX + nrmX * 0.08));
      var sy = Math.max(bPad, Math.min(WORLD.h - bPad, e.y + ddy - dot * nrmY + nrmY * 0.08));
      var h2 = collide(sx, sy, r, skipVeh);
      if (!h2){ e.x = sx; e.y = sy; return; }
      var h2x = Math.max(bPad, Math.min(WORLD.w - bPad, h2.x));
      var h2y = Math.max(bPad, Math.min(WORLD.h - bPad, h2.y));
      if (!collide(h2x, h2y, r, skipVeh) && Math.hypot(h2x - e.x, h2y - e.y) <= stepLen * 1.65 + 4){
        e.x = h2x; e.y = h2y; return;
      }
    }
  }
  if (e.y >= bPad && e.y <= WORLD.h - bPad && !collide(cx, e.y, r, skipVeh)){ e.x = cx; return; }
  if (e.x >= bPad && e.x <= WORLD.w - bPad && !collide(e.x, cy, r, skipVeh)){ e.y = cy; return; }
  var hx = Math.max(bPad, Math.min(WORLD.w - bPad, hpx));
  var hy = Math.max(bPad, Math.min(WORLD.h - bPad, hpy));
  if (!collide(hx, hy, r, skipVeh) && Math.hypot(hx - e.x, hy - e.y) <= stepLen * 2 + 8){
    e.x = hx; e.y = hy; return;
  }
  if (e.x < bPad || e.x > WORLD.w - bPad || e.y < bPad || e.y > WORLD.h - bPad || collide(e.x, e.y, r, skipVeh)){
    clampWorld(e, r, skipVeh);
  }
}
function dist(a, b){ var dx = a.x-b.x, dy = a.y-b.y; return Math.sqrt(dx*dx+dy*dy); }
function dist2(a, b){ var dx = a.x-b.x, dy = a.y-b.y; return dx*dx+dy*dy; }

/* ---------------- Audio ---------------- */
var AC = null, soundOn = true, _infectNoiseBuf = null, _lastInfectSfx = 0;
var _sfxNoiseBuf = null, _lastSfxTime = {}, _ambientBed = null;
function getAudioCtx(){
  if (!soundOn || (S && S.demo)) return null;
  try{
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    return AC;
  }catch(e){ return null; }
}
function getNoiseBuf(ctx){
  if (_sfxNoiseBuf && _sfxNoiseBuf.sampleRate === ctx.sampleRate) return _sfxNoiseBuf;
  var len = Math.floor(ctx.sampleRate * 2.0);
  _sfxNoiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
  var ch = _sfxNoiseBuf.getChannelData(0);
  for (var i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
  var fade = Math.min(2048, Math.floor(len * 0.05));
  for (var j = 0; j < fade; j++){
    var t = j / fade;
    ch[j] = ch[j] * t + ch[len - fade + j] * (1 - t);
  }
  return _sfxNoiseBuf;
}
function sfxThrottle(key, minGap, t0){
  var prev = _lastSfxTime[key] || 0;
  if (t0 - prev < minGap) return false;
  _lastSfxTime[key] = t0;
  return true;
}
/* 1. Gunfire pack: police pistol, SWAT SMG, military rifle, jeep MG */
function playGunshotSound(role){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var dur, fltType, fltQ, fHi, fLo, nPeak, nMid, oscType, oHi, oLo, oPeak, oDur;
    if (role === 'police'){
      /* sharp single crack with medium body */
      dur = 0.120;
      fltType = 'bandpass'; fltQ = 0.80; fHi = 2500; fLo = 780;
      nPeak = 0.088; nMid = 0.050;
      oscType = 'triangle'; oHi = 260; oLo = 82; oPeak = 0.068; oDur = 0.085;
    } else if (role === 'swat'){
      /* lighter, faster tick with body */
      dur = 0.095;
      fltType = 'bandpass'; fltQ = 0.85; fHi = 3200; fLo = 1250;
      nPeak = 0.074; nMid = 0.036;
      oscType = 'sine'; oHi = 250; oLo = 92; oPeak = 0.056; oDur = 0.062;
    } else if (role === 'mil'){
      /* lower and heavier than SWAT */
      dur = 0.130;
      fltType = 'lowpass'; fltQ = 1.10; fHi = 2200; fLo = 520;
      nPeak = 0.084; nMid = 0.052;
      oscType = 'triangle'; oHi = 195; oLo = 64; oPeak = 0.070; oDur = 0.100;
    } else if (role === 'mg'){
      /* jeep MG: heaviest rattle tick */
      dur = 0.145;
      fltType = 'lowpass'; fltQ = 1.20; fHi = 1750; fLo = 420;
      nPeak = 0.085; nMid = 0.048;
      oscType = 'triangle'; oHi = 165; oLo = 52; oPeak = 0.075; oDur = 0.115;
    } else {
      return;
    }
    var t0 = ctx.currentTime;
    if (!sfxThrottle('gun_' + role, 0.032, t0)) return;

    var src = ctx.createBufferSource();
    src.buffer = getNoiseBuf(ctx);
    var flt = ctx.createBiquadFilter();
    flt.type = fltType;
    flt.Q.setValueAtTime(fltQ, t0);
    flt.frequency.setValueAtTime(fHi, t0);
    flt.frequency.exponentialRampToValueAtTime(fLo, t0 + dur);
    var gn = ctx.createGain();
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.linearRampToValueAtTime(nPeak, t0 + 0.003);
    gn.gain.exponentialRampToValueAtTime(nMid, t0 + 0.022);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(flt); flt.connect(gn); gn.connect(ctx.destination);

    var osc = ctx.createOscillator();
    osc.type = oscType;
    osc.frequency.setValueAtTime(oHi, t0);
    osc.frequency.exponentialRampToValueAtTime(oLo, t0 + oDur);
    var og = ctx.createGain();
    og.gain.setValueAtTime(0.0001, t0);
    og.gain.linearRampToValueAtTime(oPeak, t0 + 0.002);
    og.gain.exponentialRampToValueAtTime(0.0001, t0 + oDur);
    osc.connect(og); og.connect(ctx.destination);

    var nOff = Math.random() * 1.2;
    src.start(t0, nOff); src.stop(t0 + dur + 0.01);
    osc.start(t0); osc.stop(t0 + oDur + 0.01);
  }catch(e){}
}
/* 2. Explosions, grenade launch, cooldown/no-biomass blip */
function playExplosionSound(big){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime;
    var dur = big ? 0.56 : 0.42;
    var sub = ctx.createOscillator(), punch = ctx.createOscillator();
    var gSub = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(big ? 88 : 96, t0);
    sub.frequency.exponentialRampToValueAtTime(26, t0 + dur * 0.78);
    punch.type = 'triangle';
    punch.frequency.setValueAtTime(big ? 58 : 66, t0);
    punch.frequency.exponentialRampToValueAtTime(24, t0 + dur * 0.65);
    gSub.gain.setValueAtTime(0.0001, t0);
    gSub.gain.linearRampToValueAtTime(big ? 0.092 : 0.074, t0 + 0.012);
    gSub.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * 0.85);
    sub.connect(gSub); punch.connect(gSub); gSub.connect(ctx.destination);

    var noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuf(ctx);
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.Q.setValueAtTime(1.1, t0);
    lp.frequency.setValueAtTime(big ? 960 : 880, t0);
    lp.frequency.exponentialRampToValueAtTime(125, t0 + dur);
    var gNoise = ctx.createGain();
    gNoise.gain.setValueAtTime(0.0001, t0);
    gNoise.gain.linearRampToValueAtTime(big ? 0.068 : 0.055, t0 + 0.016);
    gNoise.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    noise.connect(lp); lp.connect(gNoise); gNoise.connect(ctx.destination);

    sub.start(t0); punch.start(t0); noise.start(t0);
    sub.stop(t0 + dur + 0.02); punch.stop(t0 + dur + 0.02); noise.stop(t0 + dur + 0.02);
  }catch(e){}
}
function playGrenadeLaunchSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime, dur = 0.16;
    var osc = ctx.createOscillator(), og = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(155, t0);
    osc.frequency.exponentialRampToValueAtTime(58, t0 + 0.11);
    og.gain.setValueAtTime(0.0001, t0);
    og.gain.linearRampToValueAtTime(0.038, t0 + 0.012);
    og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
    osc.connect(og); og.connect(ctx.destination);

    var noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuf(ctx);
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.Q.setValueAtTime(1.6, t0);
    bp.frequency.setValueAtTime(360, t0);
    bp.frequency.exponentialRampToValueAtTime(980, t0 + 0.06);
    bp.frequency.exponentialRampToValueAtTime(420, t0 + dur);
    var ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, t0);
    ng.gain.linearRampToValueAtTime(0.025, t0 + 0.03);
    ng.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    noise.connect(bp); bp.connect(ng); ng.connect(ctx.destination);

    osc.start(t0); noise.start(t0);
    osc.stop(t0 + dur + 0.02); noise.stop(t0 + dur + 0.02);
  }catch(e){}
}
function playDenyBlipSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime, dur = 0.085;
    var osc = ctx.createOscillator(), lp = ctx.createBiquadFilter(), gn = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(132, t0);
    osc.frequency.exponentialRampToValueAtTime(88, t0 + dur);
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(300, t0);
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.linearRampToValueAtTime(0.034, t0 + 0.01);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(lp); lp.connect(gn); gn.connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }catch(e){}
}
/* Infect whiff: short soft swish */
function playInfectWhiffSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime, dur = 0.095;
    var noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuf(ctx);
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.Q.setValueAtTime(2.2, t0);
    bp.frequency.setValueAtTime(920, t0);
    bp.frequency.exponentialRampToValueAtTime(380, t0 + dur);
    var gn = ctx.createGain();
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.linearRampToValueAtTime(0.026, t0 + 0.015);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    noise.connect(bp); bp.connect(gn); gn.connect(ctx.destination);
    noise.start(t0); noise.stop(t0 + dur + 0.02);
  }catch(e){}
}
/* 3. Brute smash: wind-up & impact */
function playBruteWindupSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime, dur = 0.36;
    var growl = ctx.createOscillator(), sub = ctx.createOscillator();
    var lp = ctx.createBiquadFilter(), gn = ctx.createGain();
    growl.type = 'sawtooth';
    growl.frequency.setValueAtTime(56, t0);
    growl.frequency.exponentialRampToValueAtTime(114, t0 + dur * 0.85);
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(40, t0);
    sub.frequency.exponentialRampToValueAtTime(76, t0 + dur * 0.85);
    lp.type = 'lowpass'; lp.Q.setValueAtTime(2.6, t0);
    lp.frequency.setValueAtTime(170, t0);
    lp.frequency.exponentialRampToValueAtTime(520, t0 + dur * 0.85);
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.linearRampToValueAtTime(0.048, t0 + 0.24);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    growl.connect(lp); sub.connect(lp); lp.connect(gn); gn.connect(ctx.destination);

    var noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuf(ctx);
    var bp = ctx.createBiquadFilter(), ng = ctx.createGain();
    bp.type = 'bandpass'; bp.Q.setValueAtTime(2.0, t0);
    bp.frequency.setValueAtTime(200, t0);
    bp.frequency.exponentialRampToValueAtTime(480, t0 + dur * 0.85);
    ng.gain.setValueAtTime(0.0001, t0);
    ng.gain.linearRampToValueAtTime(0.018, t0 + 0.22);
    ng.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    noise.connect(bp); bp.connect(ng); ng.connect(ctx.destination);

    growl.start(t0); sub.start(t0); noise.start(t0);
    growl.stop(t0 + dur + 0.02); sub.stop(t0 + dur + 0.02); noise.stop(t0 + dur + 0.02);
  }catch(e){}
}
function playBruteImpactSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime, dur = 0.36;
    var sub = ctx.createOscillator(), body = ctx.createOscillator(), gSub = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(92, t0);
    sub.frequency.exponentialRampToValueAtTime(28, t0 + dur * 0.9);
    body.type = 'triangle';
    body.frequency.setValueAtTime(58, t0);
    body.frequency.exponentialRampToValueAtTime(24, t0 + dur * 0.75);
    gSub.gain.setValueAtTime(0.0001, t0);
    gSub.gain.linearRampToValueAtTime(0.090, t0 + 0.01);
    gSub.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    sub.connect(gSub); body.connect(gSub); gSub.connect(ctx.destination);

    var noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuf(ctx);
    var bp = ctx.createBiquadFilter(), ng = ctx.createGain();
    bp.type = 'bandpass'; bp.Q.setValueAtTime(1.2, t0);
    bp.frequency.setValueAtTime(1400, t0);
    bp.frequency.exponentialRampToValueAtTime(240, t0 + 0.24);
    ng.gain.setValueAtTime(0.0001, t0);
    ng.gain.linearRampToValueAtTime(0.056, t0 + 0.008);
    ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.25);
    noise.connect(bp); bp.connect(ng); ng.connect(ctx.destination);

    sub.start(t0); body.start(t0); noise.start(t0);
    sub.stop(t0 + dur + 0.02); body.stop(t0 + dur + 0.02); noise.stop(t0 + 0.27);
  }catch(e){}
}
/* 4. Mutations: rising transformation swell pitched by type + denied thud */
function playMutateSound(cls, isAI){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime;
    var dur = isAI ? 0.28 : 0.36;
    /* Pitch order: Brute lowest < Mutator < Runner < Infector highest */
    var f0 = cls === 'brutal' ? 92 : cls === 'mutator' ? 142 : cls === 'runner' ? 196 : 254;
    var f1 = cls === 'brutal' ? 190 : cls === 'mutator' ? 305 : cls === 'runner' ? 420 : 540;
    var baseGain = isAI ? 0.034 : 0.050;

    var main = ctx.createOscillator(), lp = ctx.createBiquadFilter(), gm = ctx.createGain();
    main.type = 'sawtooth';
    main.frequency.setValueAtTime(f0, t0);
    main.frequency.exponentialRampToValueAtTime(f1, t0 + dur * 0.88);
    lp.type = 'lowpass'; lp.Q.setValueAtTime(2.4, t0);
    lp.frequency.setValueAtTime(f0 * 2.2, t0);
    lp.frequency.exponentialRampToValueAtTime(f1 * 3.4, t0 + dur * 0.88);
    gm.gain.setValueAtTime(0.0001, t0);
    gm.gain.linearRampToValueAtTime(baseGain, t0 + dur * 0.35);
    gm.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    main.connect(lp); lp.connect(gm); gm.connect(ctx.destination);

    var shim = ctx.createOscillator(), shim2 = ctx.createOscillator(), gs = ctx.createGain();
    shim.type = 'sine';
    shim.frequency.setValueAtTime(f0 * 2.0, t0);
    shim.frequency.exponentialRampToValueAtTime(f1 * 2.5, t0 + dur * 0.9);
    shim2.type = 'triangle';
    shim2.frequency.setValueAtTime(f0 * 3.01, t0);
    shim2.frequency.exponentialRampToValueAtTime(f1 * 3.02, t0 + dur * 0.9);
    gs.gain.setValueAtTime(0.0001, t0);
    gs.gain.linearRampToValueAtTime(baseGain * 0.48, t0 + dur * 0.48);
    gs.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    shim.connect(gs); shim2.connect(gs); gs.connect(ctx.destination);

    var noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuf(ctx);
    var bp = ctx.createBiquadFilter(), gn = ctx.createGain();
    bp.type = 'bandpass'; bp.Q.setValueAtTime(2.5, t0);
    bp.frequency.setValueAtTime(f0 * 2.2, t0);
    bp.frequency.exponentialRampToValueAtTime(f1 * 2.4, t0 + dur * 0.9);
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.linearRampToValueAtTime(baseGain * 0.34, t0 + dur * 0.42);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    noise.connect(bp); bp.connect(gn); gn.connect(ctx.destination);

    main.start(t0); shim.start(t0); shim2.start(t0); noise.start(t0);
    main.stop(t0 + dur + 0.02); shim.stop(t0 + dur + 0.02); shim2.stop(t0 + dur + 0.02); noise.stop(t0 + dur + 0.02);
  }catch(e){}
}
function playMutateDeniedSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime, dur = 0.14;
    var osc = ctx.createOscillator(), sub = ctx.createOscillator();
    var lp = ctx.createBiquadFilter(), gn = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(92, t0);
    osc.frequency.exponentialRampToValueAtTime(48, t0 + dur);
    sub.type = 'sine';
    sub.frequency.setValueAtTime(64, t0);
    sub.frequency.exponentialRampToValueAtTime(36, t0 + dur);
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(210, t0);
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.linearRampToValueAtTime(0.048, t0 + 0.012);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(lp); sub.connect(lp); lp.connect(gn); gn.connect(ctx.destination);
    osc.start(t0); sub.start(t0);
    osc.stop(t0 + dur + 0.02); sub.stop(t0 + dur + 0.02);
  }catch(e){}
}
/* 5. Alarms: outbreak descending siren sweep, threat rise sequence, Severe sting */
function playOutbreakAlarmSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime, dur = 0.70;
    var o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
    var lp = ctx.createBiquadFilter(), gn = ctx.createGain();
    o1.type = 'sawtooth';
    o1.frequency.setValueAtTime(840, t0);
    o1.frequency.exponentialRampToValueAtTime(520, t0 + 0.30);
    o1.frequency.exponentialRampToValueAtTime(290, t0 + dur);
    o2.type = 'triangle';
    o2.frequency.setValueAtTime(420, t0);
    o2.frequency.exponentialRampToValueAtTime(260, t0 + 0.30);
    o2.frequency.exponentialRampToValueAtTime(145, t0 + dur);
    lp.type = 'lowpass'; lp.Q.setValueAtTime(2.0, t0);
    lp.frequency.setValueAtTime(1800, t0);
    lp.frequency.exponentialRampToValueAtTime(460, t0 + dur);
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.linearRampToValueAtTime(0.046, t0 + 0.04);
    gn.gain.setValueAtTime(0.040, t0 + 0.42);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o1.connect(lp); o2.connect(lp); lp.connect(gn); gn.connect(ctx.destination);
    o1.start(t0); o2.start(t0);
    o1.stop(t0 + dur + 0.02); o2.stop(t0 + dur + 0.02);
  }catch(e){}
}
function playThreatRiseSound(lvl){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime;
    var base = 370 + Math.max(0, (lvl || 1) - 1) * 40;
    var notes = [base, base * 1.24, base * 1.50];
    for (var i = 0; i < notes.length; i++){
      var st = t0 + i * 0.105, nd = 0.095;
      var o = ctx.createOscillator(), o2 = ctx.createOscillator();
      var lp = ctx.createBiquadFilter(), gn = ctx.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(notes[i], st);
      o2.type = 'sawtooth'; o2.frequency.setValueAtTime(notes[i] * 0.5, st);
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(1500, st);
      gn.gain.setValueAtTime(0.0001, st);
      gn.gain.linearRampToValueAtTime(0.040, st + 0.012);
      gn.gain.exponentialRampToValueAtTime(0.0001, st + nd);
      o.connect(lp); o2.connect(lp); lp.connect(gn); gn.connect(ctx.destination);
      o.start(st); o2.start(st);
      o.stop(st + nd + 0.02); o2.stop(st + nd + 0.02);
    }
  }catch(e){}
}
function playSevereAlarmSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime, dur = 0.96;
    /* Low ominous horn bed */
    var low1 = ctx.createOscillator(), low2 = ctx.createOscillator();
    var lp = ctx.createBiquadFilter(), gLow = ctx.createGain();
    low1.type = 'sawtooth'; low1.frequency.setValueAtTime(130, t0);
    low2.type = 'sawtooth'; low2.frequency.setValueAtTime(195, t0);
    lp.type = 'lowpass'; lp.Q.setValueAtTime(2.2, t0);
    lp.frequency.setValueAtTime(760, t0);
    lp.frequency.exponentialRampToValueAtTime(320, t0 + dur);
    gLow.gain.setValueAtTime(0.0001, t0);
    gLow.gain.linearRampToValueAtTime(0.052, t0 + 0.06);
    gLow.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    low1.connect(lp); low2.connect(lp); lp.connect(gLow); gLow.connect(ctx.destination);
    low1.start(t0); low2.start(t0);
    low1.stop(t0 + dur + 0.02); low2.stop(t0 + dur + 0.02);

    /* Urgent double klaxon sting */
    var hits = [
      { off: 0.00, fStart: 440, fEnd: 660, len: 0.24 },
      { off: 0.26, fStart: 523, fEnd: 698, len: 0.64 }
    ];
    for (var i = 0; i < hits.length; i++){
      var h = hits[i], st = t0 + h.off;
      var k1 = ctx.createOscillator(), k2 = ctx.createOscillator();
      var klp = ctx.createBiquadFilter(), kg = ctx.createGain();
      k1.type = 'sawtooth';
      k1.frequency.setValueAtTime(h.fStart, st);
      k1.frequency.linearRampToValueAtTime(h.fEnd, st + Math.min(0.16, h.len));
      k2.type = 'triangle';
      k2.frequency.setValueAtTime(h.fStart * 0.75, st);
      k2.frequency.linearRampToValueAtTime(h.fEnd * 0.75, st + Math.min(0.16, h.len));
      klp.type = 'lowpass'; klp.frequency.setValueAtTime(1600, st);
      kg.gain.setValueAtTime(0.0001, st);
      kg.gain.linearRampToValueAtTime(0.044, st + 0.025);
      kg.gain.exponentialRampToValueAtTime(0.0001, st + h.len);
      k1.connect(klp); k2.connect(klp); klp.connect(kg); kg.connect(ctx.destination);
      k1.start(st); k2.start(st);
      k1.stop(st + h.len + 0.02); k2.stop(st + h.len + 0.02);
    }
  }catch(e){}
}
/* 6. Sirens & spawns + deployment door thumps */
function playVehicleSpawnSound(kind){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime;
    if (kind === 'squad' || kind === 'swatvan'){
      /* Two-tone alternating siren whoop (~1s) */
      var dur = 1.02;
      var hi = kind === 'swatvan' ? 680 : 780;
      var lo = kind === 'swatvan' ? 470 : 540;
      var o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
      var lp = ctx.createBiquadFilter(), gn = ctx.createGain();
      o1.type = 'triangle';
      o2.type = 'sawtooth';
      o1.frequency.setValueAtTime(lo, t0);
      o1.frequency.linearRampToValueAtTime(hi, t0 + 0.24);
      o1.frequency.linearRampToValueAtTime(lo, t0 + 0.50);
      o1.frequency.linearRampToValueAtTime(hi, t0 + 0.74);
      o1.frequency.linearRampToValueAtTime(lo * 0.92, t0 + dur);
      o2.frequency.setValueAtTime(lo * 0.5, t0);
      o2.frequency.linearRampToValueAtTime(hi * 0.5, t0 + 0.24);
      o2.frequency.linearRampToValueAtTime(lo * 0.5, t0 + 0.50);
      o2.frequency.linearRampToValueAtTime(hi * 0.5, t0 + 0.74);
      o2.frequency.linearRampToValueAtTime(lo * 0.46, t0 + dur);
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(1500, t0);
      gn.gain.setValueAtTime(0.0001, t0);
      gn.gain.linearRampToValueAtTime(0.036, t0 + 0.045);
      gn.gain.setValueAtTime(0.032, t0 + 0.80);
      gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o1.connect(lp); o2.connect(lp); lp.connect(gn); gn.connect(ctx.destination);
      o1.start(t0); o2.start(t0);
      o1.stop(t0 + dur + 0.02); o2.stop(t0 + dur + 0.02);
    } else {
      /* Jeep: low engine-start rumble */
      var jDur = 0.58;
      var eng = ctx.createOscillator(), sub = ctx.createOscillator();
      var lfo = ctx.createOscillator(), lfoG = ctx.createGain();
      var lpj = ctx.createBiquadFilter(), gj = ctx.createGain();
      eng.type = 'sawtooth';
      eng.frequency.setValueAtTime(44, t0);
      eng.frequency.linearRampToValueAtTime(82, t0 + 0.18);
      eng.frequency.exponentialRampToValueAtTime(56, t0 + jDur);
      sub.type = 'triangle';
      sub.frequency.setValueAtTime(88, t0);
      sub.frequency.linearRampToValueAtTime(132, t0 + 0.18);
      sub.frequency.exponentialRampToValueAtTime(88, t0 + jDur);
      lfo.type = 'sine'; lfo.frequency.setValueAtTime(18, t0);
      lfoG.gain.setValueAtTime(12, t0);
      lfo.connect(lfoG); lfoG.connect(eng.frequency);
      lpj.type = 'lowpass'; lpj.Q.setValueAtTime(1.8, t0);
      lpj.frequency.setValueAtTime(260, t0);
      gj.gain.setValueAtTime(0.0001, t0);
      gj.gain.linearRampToValueAtTime(0.055, t0 + 0.06);
      gj.gain.exponentialRampToValueAtTime(0.0001, t0 + jDur);
      eng.connect(lpj); sub.connect(lpj); lpj.connect(gj); gj.connect(ctx.destination);

      var noise = ctx.createBufferSource();
      noise.buffer = getNoiseBuf(ctx);
      var lpn = ctx.createBiquadFilter(), gn2 = ctx.createGain();
      lpn.type = 'lowpass'; lpn.frequency.setValueAtTime(230, t0);
      gn2.gain.setValueAtTime(0.0001, t0);
      gn2.gain.linearRampToValueAtTime(0.032, t0 + 0.05);
      gn2.gain.exponentialRampToValueAtTime(0.0001, t0 + jDur);
      noise.connect(lpn); lpn.connect(gn2); gn2.connect(ctx.destination);

      eng.start(t0); sub.start(t0); lfo.start(t0); noise.start(t0);
      eng.stop(t0 + jDur + 0.02); sub.stop(t0 + jDur + 0.02);
      lfo.stop(t0 + jDur + 0.02); noise.stop(t0 + jDur + 0.02);
    }
  }catch(e){}
}
function playDeploySound(kind){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime;
    var dur = kind === 'swat' ? 0.12 : 0.095;
    var tone = ctx.createOscillator(), gt = ctx.createGain();
    tone.type = 'sine';
    tone.frequency.setValueAtTime(kind === 'swat' ? 96 : 116, t0);
    tone.frequency.exponentialRampToValueAtTime(42, t0 + dur);
    gt.gain.setValueAtTime(0.0001, t0);
    gt.gain.linearRampToValueAtTime(0.050, t0 + 0.008);
    gt.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    tone.connect(gt); gt.connect(ctx.destination);

    var noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuf(ctx);
    var bp = ctx.createBiquadFilter(), gn = ctx.createGain();
    bp.type = 'bandpass'; bp.Q.setValueAtTime(1.4, t0);
    bp.frequency.setValueAtTime(kind === 'swat' ? 480 : 620, t0);
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.linearRampToValueAtTime(0.034, t0 + 0.006);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.065);
    noise.connect(bp); bp.connect(gn); gn.connect(ctx.destination);

    tone.start(t0); noise.start(t0);
    tone.stop(t0 + dur + 0.02); noise.stop(t0 + 0.08);
  }catch(e){}
}
/* 7. Two-tone car horn */
function playCarHonkSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime;
    if (!sfxThrottle('honk', 0.14, t0)) return;
    var dur = 0.18;
    var f1 = 340 + Math.random() * 45, f2 = f1 * 1.24;
    var o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
    var lp = ctx.createBiquadFilter(), gn = ctx.createGain();
    o1.type = 'sawtooth'; o1.frequency.setValueAtTime(f1, t0);
    o2.type = 'sawtooth'; o2.frequency.setValueAtTime(f2, t0);
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(1350, t0);
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.linearRampToValueAtTime(0.017, t0 + 0.015);
    gn.gain.setValueAtTime(0.016, t0 + 0.125);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o1.connect(lp); o2.connect(lp); lp.connect(gn); gn.connect(ctx.destination);
    o1.start(t0); o2.start(t0);
    o1.stop(t0 + dur + 0.02); o2.stop(t0 + dur + 0.02);
  }catch(e){}
}
/* 8. Human killed: short subtle low thud */
function playHumanKilledSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime, dur = 0.11;
    var osc = ctx.createOscillator(), gn = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(108, t0);
    osc.frequency.exponentialRampToValueAtTime(42, t0 + dur);
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.linearRampToValueAtTime(0.042, t0 + 0.008);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gn); gn.connect(ctx.destination);

    var noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuf(ctx);
    var lp = ctx.createBiquadFilter(), ng = ctx.createGain();
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(260, t0);
    ng.gain.setValueAtTime(0.0001, t0);
    ng.gain.linearRampToValueAtTime(0.016, t0 + 0.006);
    ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.06);
    noise.connect(lp); lp.connect(ng); ng.connect(ctx.destination);

    osc.start(t0); noise.start(t0);
    osc.stop(t0 + dur + 0.02); noise.stop(t0 + 0.08);
  }catch(e){}
}
/* 9. UI clicks: softer, shorter, rounded envelope */
function playUiClickSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime, dur = 0.045;
    var osc = ctx.createOscillator(), gn = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, t0);
    osc.frequency.exponentialRampToValueAtTime(430, t0 + dur);
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.linearRampToValueAtTime(0.018, t0 + 0.008);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gn); gn.connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }catch(e){}
}
/* 10. Win & lose stings */
function playWinSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime;
    var seq = [
      { off: 0.00, f: 261.6, len: 0.16, g: 0.042 },
      { off: 0.13, f: 329.6, len: 0.16, g: 0.044 },
      { off: 0.26, f: 392.0, len: 0.16, g: 0.046 },
      { off: 0.40, f: 523.3, len: 0.65, g: 0.052 }
    ];
    for (var i = 0; i < seq.length; i++){
      var n = seq[i], st = t0 + n.off;
      var o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
      var lp = ctx.createBiquadFilter(), gn = ctx.createGain();
      o1.type = 'triangle'; o1.frequency.setValueAtTime(n.f, st);
      o2.type = 'sawtooth'; o2.frequency.setValueAtTime(i === 3 ? 392.0 : n.f * 0.5, st);
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(1850, st);
      gn.gain.setValueAtTime(0.0001, st);
      gn.gain.linearRampToValueAtTime(n.g, st + 0.018);
      gn.gain.exponentialRampToValueAtTime(0.0001, st + n.len);
      o1.connect(lp); o2.connect(lp); lp.connect(gn); gn.connect(ctx.destination);
      o1.start(st); o2.start(st);
      o1.stop(st + n.len + 0.02); o2.stop(st + n.len + 0.02);
    }
  }catch(e){}
}
function playLoseSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime;
    var seq = [
      { off: 0.00, f0: 196.0, f1: 185.0, len: 0.22, g: 0.044 },
      { off: 0.20, f0: 155.6, f1: 146.8, len: 0.24, g: 0.046 },
      { off: 0.42, f0: 123.5, f1: 82.4,  len: 0.52, g: 0.050 }
    ];
    for (var i = 0; i < seq.length; i++){
      var n = seq[i], st = t0 + n.off;
      var o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
      var lp = ctx.createBiquadFilter(), gn = ctx.createGain();
      o1.type = 'sawtooth';
      o1.frequency.setValueAtTime(n.f0, st);
      o1.frequency.exponentialRampToValueAtTime(n.f1, st + n.len);
      o2.type = 'triangle';
      o2.frequency.setValueAtTime(n.f0 * 0.5, st);
      o2.frequency.exponentialRampToValueAtTime(n.f1 * 0.5, st + n.len);
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(620 - i * 110, st);
      gn.gain.setValueAtTime(0.0001, st);
      gn.gain.linearRampToValueAtTime(n.g, st + 0.02);
      gn.gain.exponentialRampToValueAtTime(0.0001, st + n.len);
      o1.connect(lp); o2.connect(lp); lp.connect(gn); gn.connect(ctx.destination);
      o1.start(st); o2.start(st);
      o1.stop(st + n.len + 0.02); o2.stop(st + n.len + 0.02);
    }
  }catch(e){}
}
/* 11. Ambient city bed: very quiet distant traffic hum in real gameplay only */
function startAmbientBed(){
  if (_ambientBed) return;
  if (!soundOn || !S || !S.running || S.demo || S.over) return;
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime;
    var master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, t0);
    master.gain.linearRampToValueAtTime(1.0, t0 + 0.8);
    master.connect(ctx.destination);

    var noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuf(ctx);
    noise.loop = true;
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(165, t0); lp.Q.setValueAtTime(0.7, t0);
    var ng = ctx.createGain();
    ng.gain.setValueAtTime(0.011, t0);
    noise.connect(lp); lp.connect(ng); ng.connect(master);

    var osc = ctx.createOscillator();
    osc.type = 'sine'; osc.frequency.setValueAtTime(58, t0);
    var og = ctx.createGain();
    og.gain.setValueAtTime(0.005, t0);
    osc.connect(og); og.connect(master);

    noise.start(t0); osc.start(t0);
    _ambientBed = { ctx: ctx, master: master, noise: noise, osc: osc };
  }catch(e){}
}
function stopAmbientBed(){
  if (!_ambientBed) return;
  var bed = _ambientBed;
  _ambientBed = null;
  try{
    var t = bed.ctx.currentTime;
    bed.master.gain.cancelScheduledValues(t);
    bed.master.gain.setValueAtTime(Math.max(0.0001, bed.master.gain.value), t);
    bed.master.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    bed.noise.stop(t + 0.10);
    bed.osc.stop(t + 0.10);
    setTimeout(function(){
      try{ bed.noise.disconnect(); bed.osc.disconnect(); bed.master.disconnect(); }catch(e){}
    }, 140);
  }catch(e){}
}
function syncAmbientBed(){
  if (soundOn && S && S.running && !S.demo && !S.over) startAmbientBed();
  else stopAmbientBed();
}
function playInfectSound(){
  if (!soundOn || (S && S.demo)) return;
  try{
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    var t0 = AC.currentTime;
    if (t0 - _lastInfectSfx < 0.055) return;
    _lastInfectSfx = t0;
    var dur = 0.42;

    /* Low growling snarl oscillator + sub layer with FM vocal grit */
    var growl = AC.createOscillator();
    growl.type = 'sawtooth';
    growl.frequency.setValueAtTime(92, t0);
    growl.frequency.linearRampToValueAtTime(126, t0 + 0.11);
    growl.frequency.exponentialRampToValueAtTime(56, t0 + dur);

    var sub = AC.createOscillator();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(52, t0);
    sub.frequency.linearRampToValueAtTime(68, t0 + 0.10);
    sub.frequency.exponentialRampToValueAtTime(36, t0 + dur);

    var lfo = AC.createOscillator();
    var lfoGain = AC.createGain();
    lfo.type = 'sawtooth';
    lfo.frequency.setValueAtTime(29, t0);
    lfo.frequency.linearRampToValueAtTime(21, t0 + dur);
    lfoGain.gain.setValueAtTime(14, t0);
    lfoGain.gain.linearRampToValueAtTime(22, t0 + 0.12);
    lfoGain.gain.linearRampToValueAtTime(6, t0 + dur);
    lfo.connect(lfoGain);
    lfoGain.connect(growl.frequency);

    var lp = AC.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.setValueAtTime(3.6, t0);
    lp.frequency.setValueAtTime(160, t0);
    lp.frequency.exponentialRampToValueAtTime(640, t0 + 0.13);
    lp.frequency.exponentialRampToValueAtTime(140, t0 + dur);

    var gBody = AC.createGain();
    gBody.gain.setValueAtTime(0.0001, t0);
    gBody.gain.linearRampToValueAtTime(0.055, t0 + 0.10);
    gBody.gain.exponentialRampToValueAtTime(0.036, t0 + 0.24);
    gBody.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    growl.connect(lp);
    sub.connect(lp);
    lp.connect(gBody);
    gBody.connect(AC.destination);

    /* Breathy whoosh/snarl swell using a cached white-noise buffer */
    if (!_infectNoiseBuf || _infectNoiseBuf.sampleRate !== AC.sampleRate){
      var len = Math.floor(AC.sampleRate * 0.45);
      _infectNoiseBuf = AC.createBuffer(1, len, AC.sampleRate);
      var ch = _infectNoiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    }
    var noise = AC.createBufferSource();
    noise.buffer = _infectNoiseBuf;
    var bp = AC.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.setValueAtTime(2.0, t0);
    bp.frequency.setValueAtTime(260, t0);
    bp.frequency.exponentialRampToValueAtTime(920, t0 + 0.13);
    bp.frequency.exponentialRampToValueAtTime(290, t0 + dur);

    var gNoise = AC.createGain();
    gNoise.gain.setValueAtTime(0.0001, t0);
    gNoise.gain.linearRampToValueAtTime(0.038, t0 + 0.11);
    gNoise.gain.exponentialRampToValueAtTime(0.018, t0 + 0.25);
    gNoise.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    noise.connect(bp);
    bp.connect(gNoise);
    gNoise.connect(AC.destination);

    growl.start(t0); sub.start(t0); lfo.start(t0); noise.start(t0);
    growl.stop(t0 + dur + 0.02); sub.stop(t0 + dur + 0.02);
    lfo.stop(t0 + dur + 0.02); noise.stop(t0 + dur + 0.02);
  }catch(e){}
}

/* ============================================================
   THREE.JS SCENE
   ============================================================ */
var renderer, scene, camera, cityGroup;
var dayHemi = null, daySun = null;
var SKY_CALM = null, SKY_OUTBREAK = null; /* set in initThree once THREE is ready */
var buildingMeshes = [];
var playerOccluded = false;
var viewMode = 'third'; /* 'third' = follow camera · 'fp' = first person at the character's eyes */
var fpYaw = -Math.PI/2;
function angleLerp(a, b, t){
  var d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}
function setViewMode(mode){
  viewMode = mode;
  if (S) fpYaw = S.player.dir;
  if (camera){ camera.fov = viewMode === 'fp' ? 70 : 55; camera.updateProjectionMatrix(); }
  var btn = document.getElementById('btnView');
  if (btn) btn.textContent = viewMode === 'fp' ? '🎥 3rd Person' : '🎥 1st Person';
}
var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Does the segment (x1,z1)->(x2,z2) cross this rect before reaching the end point? */
function segHitsRect(x1, z1, x2, z2, minX, maxX, minZ, maxZ){
  var dx = x2 - x1, dz = z2 - z1, tmin = 0, tmax = 1, i, t1, t2, tmp;
  if (Math.abs(dx) < 1e-6){ if (x1 < minX || x1 > maxX) return false; }
  else { t1 = (minX - x1) / dx; t2 = (maxX - x1) / dx; if (t1 > t2){ tmp = t1; t1 = t2; t2 = tmp; } tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2); if (tmin > tmax) return false; }
  if (Math.abs(dz) < 1e-6){ if (z1 < minZ || z1 > maxZ) return false; }
  else { t1 = (minZ - z1) / dz; t2 = (maxZ - z1) / dz; if (t1 > t2){ tmp = t1; t1 = t2; t2 = tmp; } tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2); if (tmin > tmax) return false; }
  /* Only counts if the building is genuinely between camera and target, not past it */
  return tmin < 0.96;
}
function _segHitsBox2D(x1, y1, x2, y2, minX, maxX, minY, maxY){
  var dx = x2 - x1, dy = y2 - y1, tmin = 0, tmax = 1, t1, t2, tmp;
  if (Math.abs(dx) < 1e-6){ if (x1 < minX || x1 > maxX) return false; }
  else {
    t1 = (minX - x1) / dx; t2 = (maxX - x1) / dx;
    if (t1 > t2){ tmp = t1; t1 = t2; t2 = tmp; }
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
    if (tmin > tmax) return false;
  }
  if (Math.abs(dy) < 1e-6){ if (y1 < minY || y1 > maxY) return false; }
  else {
    t1 = (minY - y1) / dy; t2 = (maxY - y1) / dy;
    if (t1 > t2){ tmp = t1; t1 = t2; t2 = tmp; }
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
    if (tmin > tmax) return false;
  }
  return tmin <= tmax && tmax >= 0 && tmin <= 1;
}
function hasBuildingLOS(x1, y1, x2, y2){
  if (!buildings || !buildings.length) return true;
  if (_bGrid && _bGridCols > 0 && _bGridRows > 0){
    var minX = Math.min(x1, x2), maxX = Math.max(x1, x2);
    var minY = Math.min(y1, y2), maxY = Math.max(y1, y2);
    var gx0 = Math.max(0, Math.min(_bGridCols - 1, (minX / _bGridCell) | 0));
    var gx1 = Math.max(0, Math.min(_bGridCols - 1, (maxX / _bGridCell) | 0));
    var gy0 = Math.max(0, Math.min(_bGridRows - 1, (minY / _bGridCell) | 0));
    var gy1 = Math.max(0, Math.min(_bGridRows - 1, (maxY / _bGridCell) | 0));
    var stamp = ++_bQueryStamp;
    for (var gy = gy0; gy <= gy1; gy++){
      for (var gx = gx0; gx <= gx1; gx++){
        var cell = _bGrid[gy * _bGridCols + gx];
        if (!cell) continue;
        for (var i = 0; i < cell.length; i++){
          var b = cell[i];
          if (b._losStamp === stamp) continue;
          b._losStamp = stamp;
          if (_segHitsBox2D(x1, y1, x2, y2, b.x, b.x + b.w, b.y, b.y + b.h)) return false;
        }
      }
    }
    return true;
  }
  for (var j = 0; j < buildings.length; j++){
    var bj = buildings[j];
    if (_segHitsBox2D(x1, y1, x2, y2, bj.x, bj.x + bj.w, bj.y, bj.y + bj.h)) return false;
  }
  return true;
}
function distToBuilding(b, x, y){
  var dx = Math.max(b.x - x, 0, x - (b.x + b.w));
  var dy = Math.max(b.y - y, 0, y - (b.y + b.h));
  return Math.sqrt(dx*dx + dy*dy);
}
function applyBuildingOpacity(entry, opacity){
  entry.opacity = opacity;
  var faded = opacity < 0.999;
  if (entry.baseMats){
    if (faded && !entry.fadeMats){
      entry.fadeMats = [
        entry.cloneFadeMat ? entry.cloneFadeMat(entry.baseMats[0]) : entry.baseMats[0].clone(),
        entry.cloneFadeMat ? entry.cloneFadeMat(entry.baseMats[1]) : entry.baseMats[1].clone()
      ];
      entry.fadeMats[0].transparent = true; entry.fadeMats[0].depthWrite = false;
      entry.fadeMats[1].transparent = true; entry.fadeMats[1].depthWrite = false;
    }
    var wantMats = faded ? entry.fadeMats : entry.baseMats;
    if (entry.mesh.material !== wantMats) entry.mesh.material = wantMats;
    if (faded && entry.fadeMats){
      entry.fadeMats[0].opacity = opacity;
      entry.fadeMats[1].opacity = opacity;
    }
    if (entry.acMesh){
      var wantAc = faded ? entry.fadeAcMat : entry.baseAcMat;
      if (entry.acMesh.material !== wantAc) entry.acMesh.material = wantAc;
      if (faded && entry.fadeAcMat) entry.fadeAcMat.opacity = opacity;
    }
  } else if (entry.mats){
    for (var i = 0; i < entry.mats.length; i++){
      var m = entry.mats[i];
      if (m.transparent !== faded){ m.transparent = faded; m.needsUpdate = true; }
      m.opacity = opacity; m.depthWrite = !faded;
    }
    if (entry.acMat){
      if (entry.acMat.transparent !== faded){ entry.acMat.transparent = faded; entry.acMat.needsUpdate = true; }
      entry.acMat.opacity = opacity; entry.acMat.depthWrite = !faded;
    }
  }
  if (entry.extraEntries){
    for (var ei = 0; ei < entry.extraEntries.length; ei++){
      var ex = entry.extraEntries[ei];
      if (faded && !ex.fadeMat){
        ex.fadeMat = ex.baseMat.clone();
        ex.fadeMat.transparent = true; ex.fadeMat.depthWrite = false;
      }
      var wantEx = faded ? ex.fadeMat : ex.baseMat;
      if (ex.mesh.material !== wantEx) ex.mesh.material = wantEx;
      if (faded && ex.fadeMat) ex.fadeMat.opacity = opacity;
      ex.mesh.renderOrder = faded ? 5 : 0;
      if (ex.castsShadow) ex.mesh.castShadow = !faded;
    }
  }
  entry.mesh.renderOrder = faded ? 5 : 0;
  entry.mesh.castShadow = !faded;
  if (entry.acMesh) entry.acMesh.renderOrder = faded ? 5 : 0;
}
/* Building transparency — occlusion is decided by a real 3D raycast from the
   camera to the character, so building HEIGHT counts. */
var fadeRay = null, buildingMeshList = [], _occTick = 0, _lastDayProg = -1, _occDir = null;
var _occNearMeshes = [], _occOthers = [];
function markOccluders(tx, ty, tz, strength, isPlayer, nearList){
  if (!_occDir) _occDir = new THREE.Vector3();
  _occDir.set(tx, ty, tz).sub(camera.position);
  var distT = _occDir.length(); if (distT < 0.001) return;
  _occDir.multiplyScalar(1 / distT);
  fadeRay.set(camera.position, _occDir);
  fadeRay.far = distT * 0.97;
  var hits = fadeRay.intersectObjects(nearList || buildingMeshList, false);
  for (var i = 0; i < hits.length; i++){
    var entry = hits[i].object.userData._bEntry;
    if (entry){
      if (strength < entry.target) entry.target = strength;
      if (isPlayer) playerOccluded = true;
    }
  }
}
function updateBuildingTransparency(){
  if (!S || !camera || !buildingMeshes.length) return;
  if (!fadeRay) fadeRay = new THREE.Raycaster();
  _occTick++;
  var p = S.player;
  var focus = (S.demo && typeof getDemoCamFocus === 'function') ? getDemoCamFocus() : p;
  var px = to3X(focus.x), pz = to3Z(focus.y);
  var cullB = (!S.demo && viewMode === 'fp') ? 68 : 48;
  var i, e, b, mp;
  /* Run raycast occlusion every 2nd frame; smoothly interpolate opacities every frame */
  if ((_occTick & 1) === 0){
    playerOccluded = false;
    _occNearMeshes.length = 0;
    for (i = 0; i < buildingMeshes.length; i++){
      e = buildingMeshes[i];
      e.target = 1;
      mp = e.mesh.position;
      var inView = Math.abs(mp.x - px) < cullB && Math.abs(mp.z - pz) < cullB;
      if (e.mesh.visible !== inView) e.mesh.visible = inView;
      if (e.acMesh){
        var acVis = inView && Math.abs(e.acMesh.position.x - px) < 38 && Math.abs(e.acMesh.position.z - pz) < 34;
        if (e.acMesh.visible !== acVis) e.acMesh.visible = acVis;
      }
      if (e.extraEntries){
        for (var ei = 0; ei < e.extraEntries.length; ei++){
          if (e.extraEntries[ei].mesh.visible !== inView) e.extraEntries[ei].mesh.visible = inView;
        }
      }
      if (inView && Math.abs(mp.x - px) < 40 && Math.abs(mp.z - pz) < 40) _occNearMeshes.push(e.mesh);
    }
    if (!S.demo && viewMode === 'fp'){
      for (var step = 20; step <= 260; step += 20){
        var fx = p.x + Math.cos(p.dir) * step, fy = p.y + Math.sin(p.dir) * step;
        var hitAhead = false;
        for (i = 0; i < buildingMeshes.length; i++){
          b = buildingMeshes[i].building;
          if (fx > b.x - 14 && fx < b.x + b.w + 14 && fy > b.y - 14 && fy < b.y + b.h + 14){
            buildingMeshes[i].target = Math.min(buildingMeshes[i].target, 0.15);
            playerOccluded = true; hitAhead = true;
          }
        }
        if (hitAhead) break;
      }
    } else if (_occNearMeshes.length){
      markOccluders(px, 1.1, pz, 0.10, focus === p, _occNearMeshes);
      markOccluders(px, 2.1, pz, 0.10, focus === p, _occNearMeshes);
      if ((_occTick & 3) === 0){
        var o0 = null, o1 = null, o2 = null, o3 = null;
        var d0 = 1e18, d1 = 1e18, d2 = 1e18, d3 = 1e18;
        var maxD2 = 340 * 340;
        for (i = 0; i < S.zombies.length; i++){
          var zd2 = dist2(S.zombies[i], focus);
          if (zd2 < maxD2){
            if (zd2 < d0){ o3 = o2; d3 = d2; o2 = o1; d2 = d1; o1 = o0; d1 = d0; o0 = S.zombies[i]; d0 = zd2; }
            else if (zd2 < d1){ o3 = o2; d3 = d2; o2 = o1; d2 = d1; o1 = S.zombies[i]; d1 = zd2; }
            else if (zd2 < d2){ o3 = o2; d3 = d2; o2 = S.zombies[i]; d2 = zd2; }
            else if (zd2 < d3){ o3 = S.zombies[i]; d3 = zd2; }
          }
        }
        for (i = 0; i < S.humans.length; i++){
          var hd2 = dist2(S.humans[i], focus);
          if (hd2 < maxD2){
            if (hd2 < d0){ o3 = o2; d3 = d2; o2 = o1; d2 = d1; o1 = o0; d1 = d0; o0 = S.humans[i]; d0 = hd2; }
            else if (hd2 < d1){ o3 = o2; d3 = d2; o2 = o1; d2 = d1; o1 = S.humans[i]; d1 = hd2; }
            else if (hd2 < d2){ o3 = o2; d3 = d2; o2 = S.humans[i]; d2 = hd2; }
            else if (hd2 < d3){ o3 = S.humans[i]; d3 = hd2; }
          }
        }
        if (o0) markOccluders(to3X(o0.x), 1.1, to3Z(o0.y), 0.35, false, _occNearMeshes);
        if (o1) markOccluders(to3X(o1.x), 1.1, to3Z(o1.y), 0.35, false, _occNearMeshes);
        if (o2) markOccluders(to3X(o2.x), 1.1, to3Z(o2.y), 0.35, false, _occNearMeshes);
        if (o3) markOccluders(to3X(o3.x), 1.1, to3Z(o3.y), 0.35, false, _occNearMeshes);
      }
    }
    for (i = 0; i < _occNearMeshes.length; i++){
      e = _occNearMeshes[i].userData._bEntry;
      b = e.building;
      var nd = distToBuilding(b, focus.x, focus.y);
      if (nd < 45) e.target = Math.min(e.target, 0.20);
      else if (nd < 115) e.target = Math.min(e.target, 0.42);
    }
  }
  for (i = 0; i < buildingMeshes.length; i++){
    e = buildingMeshes[i];
    if (e.opacity === 1 && e.target === 1) continue;
    var cur = (e.opacity === undefined ? 1 : e.opacity);
    var next = cur + (e.target - cur) * 0.35;
    if (Math.abs(e.target - next) < 0.01) next = e.target;
    if (Math.abs(next - cur) > 0.001 || fadedStateChanged(e, next)) applyBuildingOpacity(e, next);
  }
}
function fadedStateChanged(e, next){ return (next < 0.999) !== ((e.opacity || 1) < 0.999); }
/* Whole zone stays in warm sunset / late afternoon lighting */
function updateDayLighting(){
  if (!scene || !SKY_CALM) return;
  var prog = 0;
  if (S && S.outbreakStarted) prog = Math.min(1, Math.max(0, (S.t - S.outbreakT) / 12));
  if (_lastDayProg === prog) return;
  _lastDayProg = prog;
  scene.background.copy(SKY_CALM).lerp(SKY_OUTBREAK, prog);
  if (scene.fog) scene.fog.color.copy(scene.background);
  if (dayHemi) dayHemi.intensity = 1.55 + (1.42 - 1.55) * prog;
  if (daySun) daySun.intensity = 3.55 + (3.30 - 3.55) * prog;
  if (renderer) renderer.toneMappingExposure = 1.24 - 0.04 * prog;
}
var _labelMatCache = {};
function getLabelMat(text, color, isFloat){
  var key = text + '|' + color;
  if (_labelMatCache[key]){
    return isFloat ? _labelMatCache[key].clone() : _labelMatCache[key];
  }
  var c = document.createElement('canvas'); c.width = 256; c.height = 64;
  var g = c.getContext('2d');
  g.font = '800 30px "Segoe UI", sans-serif';
  var tw = g.measureText(text).width;
  if (tw > 224) c.width = Math.ceil(tw + 48);
  g.font = '800 30px "Segoe UI", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 8;
  g.fillStyle = color; g.fillText(text, c.width * 0.5, 32);
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  var mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  mat.userData.aspect = c.width / c.height;
  _labelMatCache[key] = mat;
  return isFloat ? mat.clone() : mat;
}
function makeLabelSprite(text, color, isFloat){
  var mat = getLabelMat(text, color, isFloat);
  var sp = new THREE.Sprite(mat);
  var asp = mat.userData.aspect || 4;
  sp.scale.set(0.85 * asp, 0.85, 1);
  return sp;
}
var _hpBgMat = null, _hpFgMats = null;
function getHpBarMats(){
  if (_hpBgMat) return;
  _hpBgMat = new THREE.SpriteMaterial({ color: 0x111111, transparent: true, opacity: .75, depthWrite: false });
  _hpFgMats = {
    0x57e389: new THREE.SpriteMaterial({ color: 0x57e389, transparent: true, depthWrite: false }),
    0xff5a4e: new THREE.SpriteMaterial({ color: 0xff5a4e, transparent: true, depthWrite: false }),
    0x9fc2ff: new THREE.SpriteMaterial({ color: 0x9fc2ff, transparent: true, depthWrite: false }),
    0xffd166: new THREE.SpriteMaterial({ color: 0xffd166, transparent: true, depthWrite: false })
  };
}
function makeHpBar(w){
  getHpBarMats();
  var grp = new THREE.Group();
  var bg = new THREE.Sprite(_hpBgMat);
  bg.scale.set(w, 0.22, 1);
  var fg = new THREE.Sprite(_hpFgMats[0x57e389]);
  fg.scale.set(w, 0.14, 1);
  grp.add(bg); grp.add(fg); grp.userData.fg = fg; grp.userData.w = w; grp.userData.col = 0x57e389;
  grp.visible = false;
  return grp;
}
function setHpBar(grp, frac, color){
  var vis = frac < 0.999;
  if (grp.visible !== vis) grp.visible = vis;
  if (!vis) return;
  var fg = grp.userData.fg, w = grp.userData.w;
  fg.scale.x = Math.max(0.01, w * Math.max(0, frac));
  fg.position.x = -(w - fg.scale.x) / 2;
  if (color && grp.userData.col !== color){
    grp.userData.col = color;
    getHpBarMats();
    fg.material = _hpFgMats[color] || (_hpFgMats[color] = new THREE.SpriteMaterial({ color: color, transparent: true, depthWrite: false }));
  }
}
function groundTexture(){
  var c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
  var g = c.getContext('2d');
  /* Lush green suburban lawn grass with subtle mowed lawn stripes & natural turf variation */
  g.fillStyle = '#538241'; g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = 'rgba(104, 152, 72, 0.24)';
  for (var st = 0; st < 16; st += 2) g.fillRect(0, st * 64, 1024, 32);
  g.fillStyle = '#5f8f4b';
  for (var i = 0; i < 48; i++) g.fillRect(Math.random() * 1024, Math.random() * 1024, 55 + Math.random() * 110, 55 + Math.random() * 110);
  g.fillStyle = 'rgba(205, 224, 128, 0.08)';
  for (var j = 0; j < 2200; j++) g.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 3);
  g.fillStyle = 'rgba(34, 60, 24, 0.10)';
  for (var k = 0; k < 1400; k++) g.fillRect(Math.random() * 1024, Math.random() * 1024, 3, 3);
  var tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(11, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
function alleyGravelTexture(){
  var c = document.createElement('canvas'); c.width = 256; c.height = 256;
  var g = c.getContext('2d');
  var rng = mulberry(5150);
  g.fillStyle = '#c2b49a'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(164, 146, 118, 0.24)';
  g.fillRect(0, 32, 256, 48);
  g.fillRect(0, 176, 256, 48);
  g.fillStyle = 'rgba(222, 210, 188, 0.22)';
  g.fillRect(0, 96, 256, 64);
  for (var i = 0; i < 650; i++){
    var gx = rng() * 256, gy = rng() * 256, sz = 1 + rng() * 2.5;
    var roll = rng();
    g.fillStyle = roll < 0.35 ? '#9e8f75' : (roll < 0.72 ? '#dcd0b8' : '#857760');
    g.fillRect(gx, gy, sz, sz);
  }
  var tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
function houseWallTexture(colorHex, bKind){
  var c = document.createElement('canvas');
  c.width = (bKind === 'school_wide') ? 256 : 128;
  c.height = 128;
  var g = c.getContext('2d');
  var baseCol = '#' + ('000000' + (colorHex || 0xe5d3b3).toString(16)).slice(-6);
  g.fillStyle = baseCol; g.fillRect(0, 0, c.width, 128);
  if (bKind === 'school' || bKind === 'school_wide'){
    g.fillStyle = 'rgba(0,0,0,0.16)';
    for (var by = 8; by < 128; by += 8) g.fillRect(0, by, c.width, 1.5);
    g.fillStyle = '#ddd6c7'; g.fillRect(0, 0, c.width, 9); g.fillRect(0, 88, c.width, 7);
    var numCols = (bKind === 'school_wide') ? 8 : 4;
    for (var col = 0; col < numCols; col++){
      var wx = 8 + col * 31;
      if (bKind !== 'school_wide') wx = 8 + col * 29;
      g.fillStyle = '#ece6d9'; g.fillRect(wx - 2, 26, 23, 48);
      g.fillStyle = (col === 1 || col === 2 || col === 5 || col === 6) ? '#f0b868' : '#354b5e'; g.fillRect(wx, 28, 19, 44);
      g.fillStyle = '#ece6d9'; g.fillRect(wx, 49, 19, 2); g.fillRect(wx + 8, 28, 2, 44);
    }
  } else if (bKind === 'firestation'){
    g.fillStyle = 'rgba(0,0,0,0.22)';
    for (var fy = 8; fy < 128; fy += 8) g.fillRect(0, fy, 128, 2);
    g.fillStyle = '#e5dfd3'; g.fillRect(0, 0, 128, 10); g.fillRect(0, 56, 128, 5);
    for (var fc = 0; fc < 3; fc++){
      var fwx = 14 + fc * 38;
      g.fillStyle = '#e5e0d5'; g.fillRect(fwx - 2, 18, 24, 24);
      g.fillStyle = '#ffd178'; g.fillRect(fwx, 20, 20, 20);
    }
  } else if (bKind === 'cornerstore'){
    /* Boarded-up corner store with horizontal/diagonal wooden planks across windows */
    g.fillStyle = 'rgba(0,0,0,0.16)';
    for (var cy = 12; cy < 128; cy += 12) g.fillRect(0, cy, 128, 2);
    g.fillStyle = '#332924'; g.fillRect(0, 0, 128, 14);
    [[10, 40, 44, 54], [66, 40, 50, 54]].forEach(function(wn){
      g.fillStyle = '#1b2024'; g.fillRect(wn[0], wn[1], wn[2], wn[3]);
      g.fillStyle = '#a88354';
      g.fillRect(wn[0] - 2, wn[1] + 5, wn[2] + 4, 10);
      g.fillRect(wn[0] - 2, wn[1] + 22, wn[2] + 4, 10);
      g.fillRect(wn[0] - 2, wn[1] + 39, wn[2] + 4, 10);
      g.save();
      g.translate(wn[0] + wn[2] * 0.5, wn[1] + wn[3] * 0.5);
      g.rotate(0.45);
      g.fillStyle = '#7d5b36'; g.fillRect(-wn[2] * 0.55, -4, wn[2] * 1.1, 8);
      g.restore();
    });
  } else {
    /* Single-story residential clapboard siding + ONE row of warm windows with white trim */
    g.fillStyle = 'rgba(0,0,0,0.08)';
    for (var sy = 6; sy < 128; sy += 8) g.fillRect(0, sy, 128, 1);
    g.fillStyle = '#efeae0'; g.fillRect(0, 0, 128, 6);
    g.fillStyle = '#6f6b64'; g.fillRect(0, 114, 128, 14);
    for (var wx2 = 14; wx2 <= 90; wx2 += 38){
      var wy2 = 38;
      g.fillStyle = '#f2eee4'; g.fillRect(wx2 - 2, wy2 - 2, 24, 38);
      var warmLit = ((wx2 + (colorHex || 0)) % 3) === 0;
      g.fillStyle = warmLit ? '#ffca78' : '#3d5163';
      g.fillRect(wx2, wy2, 20, 34);
      g.fillStyle = '#f2eee4'; g.fillRect(wx2 + 9, wy2, 2, 34); g.fillRect(wx2, wy2 + 16, 20, 2);
    }
  }
  var tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
function makeGableRoofGeo(w, d, ridgeH, ridgeAlongX){
  var hw = w * 0.5 + 0.14, hd = d * 0.5 + 0.14;
  var pos = [], uvs = [];
  function tri(ax, ay, az, bx, by, bz, cx, cy, cz){
    pos.push(ax, ay, az, bx, by, bz, cx, cy, cz);
    uvs.push(0, 0, 1, 0, 0.5, 1);
  }
  function quad(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz){
    tri(ax, ay, az, bx, by, bz, cx, cy, cz);
    tri(ax, ay, az, cx, cy, cz, dx, dy, dz);
  }
  if (ridgeAlongX){
    quad(-hw, 0,  hd,  hw, 0,  hd,  hw, ridgeH, 0, -hw, ridgeH, 0);
    quad( hw, 0, -hd, -hw, 0, -hd, -hw, ridgeH, 0,  hw, ridgeH, 0);
    tri(-hw, 0, -hd, -hw, 0, hd, -hw, ridgeH, 0);
    tri( hw, 0,  hd,  hw, 0, -hd, hw, ridgeH, 0);
  } else {
    quad(-hw, 0, -hd, -hw, 0,  hd, 0, ridgeH,  hd, 0, ridgeH, -hd);
    quad( hw, 0,  hd,  hw, 0, -hd, 0, ridgeH, -hd, 0, ridgeH,  hd);
    tri(-hw, 0,  hd,  hw, 0,  hd, 0, ridgeH,  hd);
    tri( hw, 0, -hd, -hw, 0, -hd, 0, ridgeH, -hd);
  }
  var g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.computeVertexNormals();
  return g;
}
var _chalkTexCache = {};
function makeChalkTexture(seed){
  var key = seed % 5;
  if (_chalkTexCache[key]) return _chalkTexCache[key];
  var c = document.createElement('canvas'); c.width = 128; c.height = 128;
  var g = c.getContext('2d');
  g.clearRect(0, 0, 128, 128);
  var cols = ['#ff9ebb', '#ffd966', '#8be4ff', '#a8f59b', '#d9a7ff'];
  /* Hopscotch squares + chalk stars/sun */
  g.lineWidth = 3;
  var boxCols = [cols[key], cols[(seed + 1) % 5], cols[(seed + 2) % 5]];
  for (var r = 0; r < 4; r++){
    g.strokeStyle = boxCols[r % 3];
    if (r % 2 === 0){
      g.strokeRect(50, 14 + r * 24, 26, 22);
    } else {
      g.strokeRect(36, 14 + r * 24, 25, 22);
      g.strokeRect(65, 14 + r * 24, 25, 22);
    }
  }
  g.fillStyle = cols[(seed + 3) % 5];
  g.beginPath(); g.arc(24, 34, 10, 0, Math.PI * 2); g.fill();
  g.strokeStyle = cols[(seed + 4) % 5];
  g.beginPath(); g.arc(104, 86, 11, 0, Math.PI * 2); g.stroke();
  var tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  _chalkTexCache[key] = tex;
  return tex;
}
function initThree(){
  if (!THREE.BufferGeometryUtils){
    THREE.BufferGeometryUtils = {
      mergeGeometries: function(list){
        if (!list || !list.length) return null;
        var norm = [];
        for (var i = 0; i < list.length; i++){
          norm.push(list[i].index ? list[i].toNonIndexed() : list[i]);
        }
        var keys = Object.keys(norm[0].attributes).filter(function(k){
          for (var j = 1; j < norm.length; j++) if (!norm[j].attributes[k]) return false;
          return true;
        });
        var merged = new THREE.BufferGeometry();
        for (var ki = 0; ki < keys.length; ki++){
          var key = keys[ki], itemSize = norm[0].attributes[key].itemSize, total = 0;
          for (var gi = 0; gi < norm.length; gi++) total += norm[gi].attributes[key].count;
          var arr = new Float32Array(total * itemSize), offset = 0;
          for (var gj = 0; gj < norm.length; gj++){
            var src = norm[gj].attributes[key].array;
            arr.set(src, offset);
            offset += src.length;
          }
          merged.setAttribute(key, new THREE.BufferAttribute(arr, itemSize));
        }
        merged.computeBoundingSphere();
        return merged;
      }
    };
  }
  var isSoftwareGl = (function(){
    try{
      var pgl = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
      if (!pgl) return true;
      var ext = pgl.getExtension('WEBGL_debug_renderer_info');
      var param = ext ? ext.UNMASKED_RENDERER_WEBGL : pgl.RENDERER;
      var gpu = String(pgl.getParameter(param) || '');
      var lc = pgl.getExtension('WEBGL_lose_context');
      if (lc) lc.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    }catch(e){ return false; }
  })();
  var isMobilePerf = (function(){
    try {
      return (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
        ((navigator.maxTouchPoints || 0) > 0 && Math.min(window.innerWidth, window.innerHeight) < 920);
    } catch(e){ return false; }
  })();
  window.__isSoftwareGl = isSoftwareGl;
  window.__isMobilePerf = isMobilePerf;
  var holder = document.getElementById('gl');
  renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl && !isMobilePerf, powerPreference: 'high-performance' });
  renderer.setPixelRatio(isSoftwareGl ? 1 : (isMobilePerf ? 1 : Math.min(window.devicePixelRatio || 1, 1.25)));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = !isSoftwareGl;
  renderer.shadowMap.type = THREE.BasicShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  holder.appendChild(renderer.domElement);

  /* Sunset / late afternoon sky, warm orange toning & long low-sun shadows */
  SKY_CALM = new THREE.Color(0xe69156);
  SKY_OUTBREAK = new THREE.Color(0xd27544);
  scene = new THREE.Scene();
  scene.background = new THREE.Color().copy(SKY_CALM);
  scene.fog = new THREE.Fog(SKY_CALM.getHex(), 95, 225);

  camera = new THREE.PerspectiveCamera(55, window.innerWidth/window.innerHeight, 0.4, 230);

  // (No PMREM environment pass: it stalls software-WebGL loads.)
  var hemi = new THREE.HemisphereLight(0xffcda3, 0x5c4f3d, 1.55); scene.add(hemi); dayHemi = hemi;
  var sun = new THREE.DirectionalLight(0xff9b48, 3.55); daySun = sun;
  sun.position.set(68, 22, 40); sun.castShadow = true;
  var smSize = isSoftwareGl ? 512 : (isMobilePerf ? 768 : 1024);
  sun.shadow.mapSize.set(smSize, smSize);
  sun.shadow.camera.left = -30; sun.shadow.camera.right = 30;
  sun.shadow.camera.top = 30; sun.shadow.camera.bottom = -30;
  sun.shadow.camera.far = 155; sun.shadow.bias = -0.0005;
  sun.name = 'sun'; scene.add(sun); scene.add(sun.target);
  var fill = new THREE.DirectionalLight(0xa385bd, 0.85); fill.position.set(-40, 26, -30); scene.add(fill);

  cityGroup = new THREE.Group(); scene.add(cityGroup);
  var CHUNK_COLS = 4, CHUNK_ROWS = 3;
  var CHUNK_W = WORLD.w / CHUNK_COLS, CHUNK_H = WORLD.h / CHUNK_ROWS;
  var cityChunkGroups = [];
  for (var cr = 0; cr < CHUNK_ROWS; cr++){
    for (var cc = 0; cc < CHUNK_COLS; cc++){
      var cg = new THREE.Group();
      cityGroup.add(cg);
      cityChunkGroups.push({
        grp: cg,
        cx3: to3X((cc + 0.5) * CHUNK_W),
        cz3: to3Z((cr + 0.5) * CHUNK_H),
        hw3: CHUNK_W * 0.5 * SCALE + 4,
        hh3: CHUNK_H * 0.5 * SCALE + 4
      });
    }
  }
  window.__cityChunkGroups = cityChunkGroups;
  function chunkIndexAtWorld(wx, wy){
    var cc = Math.max(0, Math.min(CHUNK_COLS - 1, (wx / CHUNK_W) | 0));
    var cr = Math.max(0, Math.min(CHUNK_ROWS - 1, (wy / CHUNK_H) | 0));
    return cr * CHUNK_COLS + cc;
  }
  function makeChunkGeoBuckets(){
    var arr = new Array(CHUNK_COLS * CHUNK_ROWS);
    for (var i = 0; i < arr.length; i++) arr[i] = [];
    return arr;
  }
  function pushChunkGeo(buckets, wx, wy, geo){
    buckets[chunkIndexAtWorld(wx, wy)].push(geo);
  }
  function flushChunkBuckets(buckets, mat, opts){
    if (!THREE.BufferGeometryUtils) return;
    opts = opts || {};
    for (var i = 0; i < buckets.length; i++){
      if (!buckets[i].length) continue;
      var m = new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(buckets[i]), mat);
      if (opts.receiveShadow) m.receiveShadow = true;
      if (opts.castShadow) m.castShadow = true;
      if (opts.renderOrder) m.renderOrder = opts.renderOrder;
      cityGroup.add(m);
    }
  }
  window.__pushChunkGeo = pushChunkGeo;
  window.__makeChunkGeoBuckets = makeChunkGeoBuckets;
  window.__flushChunkBuckets = flushChunkBuckets;
  window.__chunkIndexAtWorld = chunkIndexAtWorld;

  // Lush neighborhood green lawn ground
  var ground = new THREE.Mesh(
    new THREE.PlaneGeometry(WORLD.w*SCALE + 60, WORLD.h*SCALE + 60),
    new THREE.MeshLambertMaterial({ map: groundTexture() })
  );
  ground.rotation.x = -Math.PI/2; ground.receiveShadow = true; cityGroup.add(ground);

  // Roads: segment-based so Pond Park path and the 3 cul-de-sacs stay clear
  var roadMat = new THREE.MeshLambertMaterial({ color: 0x3b4046 });
  var lineMat = new THREE.MeshBasicMaterial({ color: 0xecd468 });
  var roadW3D = ROAD_HALF * 2 * SCALE;
  var roadBuckets = makeChunkGeoBuckets(), dashBuckets = makeChunkGeoBuckets();
  function addRoadSegment(vertical, at, startWorld, endWorld, noDash, worldAt){
    var len = (endWorld - startWorld) * SCALE;
    if (len <= 0) return;
    var midW = (startWorld + endWorld) * 0.5;
    var mid3 = vertical ? to3Z(midW) : to3X(midW);
    var rg = new THREE.PlaneGeometry(vertical ? roadW3D : len, vertical ? len : roadW3D);
    rg.rotateX(-Math.PI/2);
    if (vertical) rg.translate(at, 0.02, mid3); else rg.translate(mid3, 0.02, at);
    pushChunkGeo(roadBuckets, vertical ? worldAt : midW, vertical ? midW : worldAt, rg);
    if (!noDash){
      var half = len / 2;
      for (var s = -half + 2; s < half - 2; s += 3.6){
        var dg = new THREE.PlaneGeometry(vertical?0.18:1.6, vertical?1.6:0.18);
        dg.rotateX(-Math.PI/2);
        if (vertical) dg.translate(at, 0.04, mid3 + s); else dg.translate(mid3 + s, 0.04, at);
        var dw = midW + s / SCALE;
        pushChunkGeo(dashBuckets, vertical ? worldAt : dw, vertical ? dw : worldAt, dg);
      }
    }
  }
  var yPts = [28].concat(ROAD_YS).concat([WORLD.h - 28]);
  ROAD_XS.forEach(function(gx){
    for (var yi = 0; yi < yPts.length - 1; yi++){
      var s0 = yPts[yi], s1 = yPts[yi + 1];
      if (isClosedSegmentSpan('V', gx, s0, s1)) continue;
      var pad0 = yi > 0 ? -ROAD_HALF * 0.5 : 0;
      var pad1 = yi < yPts.length - 2 ? ROAD_HALF * 0.5 : 0;
      addRoadSegment(true, to3X(gx), s0 + pad0, s1 + pad1, false, gx);
    }
  });
  var xPts = [28].concat(ROAD_XS).concat([WORLD.w - 28]);
  ROAD_YS.forEach(function(gy){
    for (var xi = 0; xi < xPts.length - 1; xi++){
      var a0 = xPts[xi], a1 = xPts[xi + 1];
      if (isClosedSegmentSpan('H', gy, a0, a1)) continue;
      var pad0 = xi > 0 ? -ROAD_HALF * 0.5 : 0;
      var pad1 = xi < xPts.length - 2 ? ROAD_HALF * 0.5 : 0;
      addRoadSegment(false, to3Z(gy), a0 + pad0, a1 + pad1, false, gy);
    }
  });
  /* 3 Cul-de-Sac stems & circular asphalt bulbs */
  CUL_DE_SACS.forEach(function(cds){
    var sw3 = cds.stemHW * 2 * SCALE;
    if (cds.axis === 'H'){
      var x0 = Math.min(cds.entry, cds.bulbX), x1 = Math.max(cds.entry, cds.bulbX);
      var sg = new THREE.PlaneGeometry((x1 - x0) * SCALE, sw3);
      sg.rotateX(-Math.PI / 2); sg.translate(to3X((x0 + x1) * 0.5), 0.021, to3Z(cds.fixed));
      pushChunkGeo(roadBuckets, (x0 + x1) * 0.5, cds.fixed, sg);
    } else {
      var y0 = Math.min(cds.entry, cds.bulbY), y1 = Math.max(cds.entry, cds.bulbY);
      var sgv = new THREE.PlaneGeometry(sw3, (y1 - y0) * SCALE);
      sgv.rotateX(-Math.PI / 2); sgv.translate(to3X(cds.fixed), 0.021, to3Z((y0 + y1) * 0.5));
      pushChunkGeo(roadBuckets, cds.fixed, (y0 + y1) * 0.5, sgv);
    }
    var bg = new THREE.CircleGeometry(cds.bulbR * SCALE, 32);
    bg.rotateX(-Math.PI / 2); bg.translate(to3X(cds.bulbX), 0.022, to3Z(cds.bulbY));
    pushChunkGeo(roadBuckets, cds.bulbX, cds.bulbY, bg);
    var cLine = new THREE.RingGeometry((cds.bulbR - 5) * SCALE, (cds.bulbR - 2.5) * SCALE, 32);
    cLine.rotateX(-Math.PI / 2); cLine.translate(to3X(cds.bulbX), 0.036, to3Z(cds.bulbY));
    pushChunkGeo(dashBuckets, cds.bulbX, cds.bulbY, cLine);
  });
  /* School U-shaped asphalt bus loop (entering from x=1500 at y=1000, past curb x=1295, exiting at y=1250) */
  addRoadSegment(false, to3Z(1000), 1295, 1500 - ROAD_HALF * 0.5, true, 1000);
  addRoadSegment(false, to3Z(1250), 1295, 1500 - ROAD_HALF * 0.5, true, 1250);
  addRoadSegment(true,  to3X(1295), 968, 1282, true, 1295);
  flushChunkBuckets(roadBuckets, roadMat, { receiveShadow: true });
  flushChunkBuckets(dashBuckets, lineMat);

  /* Concrete Driveways, School Plaza/Bus Curb, Storefront Plazas & Fire Station Apron */
  var driveBuckets = makeChunkGeoBuckets();
  window.__drivewaySpecs.forEach(function(ds){
    var dg = new THREE.PlaneGeometry(ds.w * SCALE, ds.h * SCALE);
    dg.rotateX(-Math.PI / 2);
    dg.translate(to3X(ds.x + ds.w * 0.5), 0.024, to3Z(ds.y + ds.h * 0.5));
    pushChunkGeo(driveBuckets, ds.x + ds.w * 0.5, ds.y + ds.h * 0.5, dg);
  });
  /* School front entrance courtyard + front walkway + east bike plaza + bus drop-off sidewalk curb */
  var schCourtyard = new THREE.PlaneGeometry(230 * SCALE, 170 * SCALE);
  schCourtyard.rotateX(-Math.PI / 2); schCourtyard.translate(to3X(790), 0.024, to3Z(1175)); pushChunkGeo(driveBuckets, 790, 1175, schCourtyard);
  var schFrontWalk = new THREE.PlaneGeometry(54 * SCALE, 60 * SCALE);
  schFrontWalk.rotateX(-Math.PI / 2); schFrontWalk.translate(to3X(790), 0.024, to3Z(1285)); pushChunkGeo(driveBuckets, 790, 1285, schFrontWalk);
  var schEastPlaza = new THREE.PlaneGeometry(210 * SCALE, 185 * SCALE);
  schEastPlaza.rotateX(-Math.PI / 2); schEastPlaza.translate(to3X(1125), 0.024, to3Z(1175)); pushChunkGeo(driveBuckets, 1125, 1175, schEastPlaza);
  var schCurb = new THREE.PlaneGeometry(40 * SCALE, 305 * SCALE);
  schCurb.rotateX(-Math.PI / 2); schCurb.translate(to3X(1235), 0.026, to3Z(1125)); pushChunkGeo(driveBuckets, 1235, 1125, schCurb);
  /* Fire station wide concrete apparatus apron reaching x=860 sidewalk */
  var fireApron = new THREE.PlaneGeometry(162 * SCALE, 250 * SCALE);
  fireApron.rotateX(-Math.PI / 2); fireApron.translate(to3X(666), 0.024, to3Z(1680)); pushChunkGeo(driveBuckets, 666, 1680, fireApron);
  /* Boarded-up corner store front concrete sidewalk aprons */
  window.__cornerStores.forEach(function(sb){
    var stApron = new THREE.PlaneGeometry((sb.w + 26) * SCALE, 96 * SCALE);
    stApron.rotateX(-Math.PI / 2);
    stApron.translate(to3X(sb.x + sb.w * 0.5), 0.024, to3Z(sb.y + sb.h + 44));
    pushChunkGeo(driveBuckets, sb.x + sb.w * 0.5, sb.y + sb.h + 44, stApron);
  });
  flushChunkBuckets(driveBuckets, new THREE.MeshLambertMaterial({ color: 0xc2bfb5 }), { receiveShadow: true });

  /* Narrow light gravel/dirt rear alleys between back-to-back residential house rows */
  if (window.__alleySpecs && window.__alleySpecs.length){
    var alleyBuckets = makeChunkGeoBuckets();
    window.__alleySpecs.forEach(function(al){
      var ag = new THREE.PlaneGeometry(al.w * SCALE, al.h * SCALE);
      var auv = ag.attributes.uv;
      for (var ui = 0; ui < auv.count; ui++){
        auv.setXY(ui, auv.getX(ui) * (al.w / 48), auv.getY(ui) * (al.h / 48));
      }
      ag.rotateX(-Math.PI / 2);
      ag.translate(to3X(al.x + al.w * 0.5), 0.018, to3Z(al.y + al.h * 0.5));
      pushChunkGeo(alleyBuckets, al.x + al.w * 0.5, al.y + al.h * 0.5, ag);
    });
    flushChunkBuckets(alleyBuckets, new THREE.MeshLambertMaterial({ map: alleyGravelTexture() }), { receiveShadow: true });
  }

  /* Residential Houses, Elementary School, Dark-Red Fire Station & Boarded-Up Corner Stores */
  var sharedWallMats = {};
  var sharedRoofMatCache = {};
  var garageDoorMat = new THREE.MeshLambertMaterial({ color: 0xebe8e0 });
  var fireDoorMat = new THREE.MeshLambertMaterial({ color: 0xd93529 });
  var fireGlassMat = new THREE.MeshStandardMaterial({ color: 0x8fc7e8, roughness: .2, emissive: 0x244860, emissiveIntensity: 0.4 });
  var awningMat = new THREE.MeshLambertMaterial({ color: 0x4f3b2e });
  var plywoodMat = new THREE.MeshLambertMaterial({ color: 0xa67f4d });
  var trimConcreteMat = new THREE.MeshLambertMaterial({ color: 0xb6bac0 });
  var schoolBuiltExtras = false;
  buildingMeshes = [];
  function makeBuildingBoxGeo(w, h, d){
    var g = new THREE.BoxGeometry(w, h, d);
    var idx = g.getIndex();
    if (idx && idx.count === 36){
      var src = idx.array, dst = new Uint16Array(36);
      dst.set(src.subarray(0, 12), 0);
      dst.set(src.subarray(24, 36), 12);
      dst.set(src.subarray(12, 24), 24);
      g.setIndex(new THREE.BufferAttribute(dst, 1));
      g.clearGroups();
      g.addGroup(0, 24, 0);
      g.addGroup(24, 12, 1);
    }
    return g;
  }
  buildings.forEach(function(b){
    var wallKey = b.bKind + '|' + b.colorHex;
    var baseSide = sharedWallMats[wallKey];
    if (!baseSide){
      baseSide = new THREE.MeshLambertMaterial({ map: houseWallTexture(b.colorHex, b.bKind) });
      sharedWallMats[wallKey] = baseSide;
    }
    var roofKey = String(b.roofHex || 0x45494e);
    var baseRoof = sharedRoofMatCache[roofKey];
    if (!baseRoof){
      baseRoof = new THREE.MeshLambertMaterial({ color: b.roofHex || 0x45494e });
      sharedRoofMatCache[roofKey] = baseRoof;
    }
    var baseMats = [baseSide, baseRoof];
    var w3 = b.w * SCALE, d3 = b.h * SCALE, h3 = b.height;
    var m = new THREE.Mesh(makeBuildingBoxGeo(w3, h3, d3), baseMats);
    m.position.set(to3X(b.x + b.w * 0.5), h3 * 0.5, to3Z(b.y + b.h * 0.5));
    m.castShadow = true; m.receiveShadow = true; cityGroup.add(m);

    var extraEntries = [];
    function addExtra(mesh, baseM, skipCast){
      mesh.castShadow = !skipCast;
      mesh.receiveShadow = true;
      cityGroup.add(mesh);
      extraEntries.push({ mesh: mesh, baseMat: baseM, fadeMat: null, castsShadow: !skipCast });
    }

    if (b.bKind === 'house'){
      /* Pitched gable roof on single-story house */
      var ridgeH = 1.25 + (b.win * 0.35);
      var ridgeAlongX = b.w >= b.h;
      var roofGeo = makeGableRoofGeo(w3, d3, ridgeH, ridgeAlongX);
      var roofMesh = new THREE.Mesh(roofGeo, baseRoof);
      roofMesh.position.set(m.position.x, h3, m.position.z);
      addExtra(roofMesh, baseRoof);

      /* Attached single-story garage tucked tightly onto the front wall facing driveway */
      var fs = b.faceSide;
      var gOffX = 0, gOffZ = 0, gw3 = 2.05, gd3 = 1.18, gh3 = 2.05;
      var doorW = 1.55, doorD = 0.08, dxOff = 0, dzOff = 0;
      if (fs === 'S'){
        gOffX = w3 * 0.13; gOffZ = d3 * 0.5 - 0.16;
        dxOff = gOffX; dzOff = gOffZ + gd3 * 0.5 + 0.02;
      } else if (fs === 'N'){
        gOffX = -w3 * 0.13; gOffZ = -d3 * 0.5 + 0.16;
        dxOff = gOffX; dzOff = gOffZ - gd3 * 0.5 - 0.02;
      } else if (fs === 'E'){
        gw3 = 1.18; gd3 = 2.05;
        gOffX = w3 * 0.5 - 0.16; gOffZ = d3 * 0.13;
        dxOff = gOffX + gw3 * 0.5 + 0.02; dzOff = gOffZ;
      } else {
        gw3 = 1.18; gd3 = 2.05;
        gOffX = -w3 * 0.5 + 0.16; gOffZ = -d3 * 0.13;
        dxOff = gOffX - gw3 * 0.5 - 0.02; dzOff = gOffZ;
      }
      var garBody = new THREE.Mesh(new THREE.BoxGeometry(gw3, gh3, gd3), baseSide);
      garBody.position.set(m.position.x + gOffX, gh3 * 0.5, m.position.z + gOffZ);
      addExtra(garBody, baseSide);
      var garRoof = new THREE.Mesh(makeGableRoofGeo(gw3, gd3, 0.62, (fs === 'E' || fs === 'W')), baseRoof);
      garRoof.position.set(garBody.position.x, gh3, garBody.position.z);
      addExtra(garRoof, baseRoof);
      var gDoor = new THREE.Mesh(
        new THREE.BoxGeometry((fs === 'N' || fs === 'S') ? doorW : doorD, 1.50, (fs === 'N' || fs === 'S') ? doorD : doorW),
        garageDoorMat
      );
      gDoor.position.set(m.position.x + dxOff, 0.78, m.position.z + dzOff);
      addExtra(gDoor, garageDoorMat, true);
    } else if (b.bKind === 'school' || b.bKind === 'school_wide'){
      /* Flat institutional parapet + rooftop HVAC + main entrance portico, flagpole & full ELEMENTARY SCHOOL facade sign */
      var parapet = new THREE.Mesh(new THREE.BoxGeometry(w3 + 0.25, 0.42, d3 + 0.25), trimConcreteMat);
      parapet.position.set(m.position.x, h3 + 0.18, m.position.z);
      addExtra(parapet, trimConcreteMat, true);
      var hvac = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.65, 1.1), trimConcreteMat);
      hvac.position.set(m.position.x - 0.8, h3 + 0.55, m.position.z);
      addExtra(hvac, trimConcreteMat, true);
      if (!schoolBuiltExtras){
        schoolBuiltExtras = true;
        var entX = to3X(790), entZ = to3Z(1090);
        var canopy = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.35, 1.5), trimConcreteMat);
        canopy.position.set(entX, 2.75, entZ + 0.75);
        addExtra(canopy, trimConcreteMat);
        [-1.6, 1.6].forEach(function(px){
          var colM = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.65, 8), trimConcreteMat);
          colM.position.set(entX + px, 1.32, entZ + 1.35);
          addExtra(colM, trimConcreteMat);
        });
        var entDoors = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.1, 0.14), fireGlassMat);
        entDoors.position.set(entX, 1.05, entZ + 0.08);
        addExtra(entDoors, fireGlassMat);
        var clockFace = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 16), garageDoorMat);
        clockFace.rotation.x = Math.PI / 2;
        clockFace.position.set(entX, 4.55, entZ + 0.10);
        addExtra(clockFace, garageDoorMat);
        var schSignBg = new THREE.Mesh(new THREE.BoxGeometry(9.0, 1.02, 0.14), baseRoof);
        schSignBg.position.set(entX, 3.60, entZ + 0.12);
        addExtra(schSignBg, baseRoof);
        var schSprite = makeLabelSprite('ELEMENTARY SCHOOL', '#ffe9a3');
        var schAsp = (schSprite.material && schSprite.material.userData && schSprite.material.userData.aspect) || 6.0;
        schSprite.scale.set(1.30 * schAsp, 1.30, 1);
        schSprite.position.set(entX, 3.62, entZ + 0.45);
        cityGroup.add(schSprite);
        /* Flagpole in front courtyard + red/white/blue school flag */
        var fpX = to3X(790), fpZ = to3Z(1185);
        var fpBase = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.28, 12), trimConcreteMat);
        fpBase.position.set(fpX, 0.14, fpZ); cityGroup.add(fpBase);
        var fpPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 6.2, 8),
          new THREE.MeshStandardMaterial({ color: 0xd0d6dc, roughness: .35, metalness: .75 }));
        fpPole.position.set(fpX, 3.1, fpZ); fpPole.castShadow = true; cityGroup.add(fpPole);
        var flagCloth = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.68, 0.06), fireDoorMat);
        flagCloth.position.set(fpX + 0.60, 5.75, fpZ); cityGroup.add(flagCloth);
        var flagCanton = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.34, 0.08),
          new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: .5 }));
        flagCanton.position.set(fpX + 0.28, 5.91, fpZ); cityGroup.add(flagCanton);
        addStaticPropCircle(790, 1185, 14);
        /* School marquee monument sign centered on the grass strip behind the bike racks (grass x1020-1215, y942-1082; center 1118,1012) (Aaron Dec 17 direction) */
        var msX = to3X(1118), msZ = to3Z(1012); /* centered on grass strip behind bike racks (grass x1020-1215 y942-1082, center 1118,1012), Aaron 2026-12-17 */
        var msBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 0.55), baseSide);
        msBase.position.set(msX, 0.45, msZ); msBase.castShadow = true; cityGroup.add(msBase);
        var msBoard = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.85, 0.38),
          new THREE.MeshStandardMaterial({ color: 0x202830, roughness: .5 }));
        msBoard.position.set(msX, 1.32, msZ); msBoard.castShadow = true; cityGroup.add(msBoard);
        var msCap = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.18, 0.62), trimConcreteMat);
        msCap.position.set(msX, 1.82, msZ); cityGroup.add(msCap);
        var msSprite = makeLabelSprite('SCHOOL', '#ffd966');
        msSprite.scale.set(3.4, 0.85, 1);
        msSprite.position.set(msX, 2.35, msZ); cityGroup.add(msSprite);
        addStaticPropBox(1118 - 29, 1012 - 7, 58, 14);
      }
    } else if (b.bKind === 'firestation'){
      /* Dark red fire station: limestone parapet, hose tower, red beacon, 3 framed bay doors w/ windows + FIRE STATION sign */
      var fsPara = new THREE.Mesh(new THREE.BoxGeometry(w3 + 0.25, 0.38, d3 + 0.25), trimConcreteMat);
      fsPara.position.set(m.position.x, h3 + 0.19, m.position.z);
      addExtra(fsPara, trimConcreteMat);
      var fsTower = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.9, 2.1), baseSide);
      fsTower.position.set(m.position.x - w3 * 0.28, h3 + 1.45, m.position.z - d3 * 0.28);
      addExtra(fsTower, baseSide);
      var fsCap = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.32, 2.35), trimConcreteMat);
      fsCap.position.set(fsTower.position.x, h3 + 2.95, fsTower.position.z);
      addExtra(fsCap, trimConcreteMat);
      var fsBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6),
        new THREE.MeshBasicMaterial({ color: 0xff3b2f }));
      fsBeacon.position.set(fsTower.position.x, h3 + 3.25, fsTower.position.z);
      cityGroup.add(fsBeacon);
      [-3.3, 0.0, 3.3].forEach(function(bz){
        var bFrame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.05, 2.75), trimConcreteMat);
        bFrame.position.set(m.position.x + w3 * 0.5 + 0.02, 1.54, m.position.z + bz);
        addExtra(bFrame, trimConcreteMat);
        var bDoor = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.75, 2.40), fireDoorMat);
        bDoor.position.set(m.position.x + w3 * 0.5 + 0.06, 1.40, m.position.z + bz);
        addExtra(bDoor, fireDoorMat);
        var bWin = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.45, 2.05), fireGlassMat);
        bWin.position.set(m.position.x + w3 * 0.5 + 0.08, 2.15, m.position.z + bz);
        addExtra(bWin, fireGlassMat);
      });
      var fsSign = makeLabelSprite('FIRE STATION', '#ffdfb8');
      fsSign.scale.set(5.0, 1.25, 1);
      fsSign.position.set(m.position.x + w3 * 0.5 + 0.4, h3 - 0.5, m.position.z);
      cityGroup.add(fsSign);
      var fsSignS = makeLabelSprite('FIRE STATION', '#ffdfb8');
      fsSignS.scale.set(4.8, 1.2, 1);
      fsSignS.position.set(m.position.x, h3 - 0.4, m.position.z + d3 * 0.5 + 0.5);
      cityGroup.add(fsSignS);
    } else if (b.bKind === 'cornerstore'){
      /* Boarded-up corner store: tall stepped commercial parapet + AC + CLOSED sign + awning + X-boarded front & side windows */
      var csPara = new THREE.Mesh(new THREE.BoxGeometry(w3 + 0.2, 0.95, d3 * 0.28), trimConcreteMat);
      csPara.position.set(m.position.x, h3 + 0.42, m.position.z + d3 * 0.36);
      addExtra(csPara, trimConcreteMat);
      var csAc = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.52, 0.95), trimConcreteMat);
      csAc.position.set(m.position.x - 0.8, h3 + 0.26, m.position.z - 0.4);
      addExtra(csAc, trimConcreteMat);
      var awZ = b.faceSide === 'S' ? (d3 * 0.5 + 0.55) : (-d3 * 0.5 - 0.55);
      var awn = new THREE.Mesh(new THREE.BoxGeometry(w3 * 0.90, 0.30, 1.15), awningMat);
      awn.position.set(m.position.x, 2.95, m.position.z + awZ);
      awn.rotation.x = b.faceSide === 'S' ? 0.22 : -0.22;
      addExtra(awn, awningMat);
      var bdZ = b.faceSide === 'S' ? (d3 * 0.5 + 0.08) : (-d3 * 0.5 - 0.08);
      [-1.55, 1.55].forEach(function(bx){
        var plank = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.75, 0.12), plywoodMat);
        plank.position.set(m.position.x + bx, 1.38, m.position.z + bdZ);
        addExtra(plank, plywoodMat);
      });
      [-1, 1].forEach(function(sx){
        var sPlank = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.65, 1.8), plywoodMat);
        sPlank.position.set(m.position.x + sx * (w3 * 0.5 + 0.07), 1.45, m.position.z + 0.3);
        addExtra(sPlank, plywoodMat);
      });
      var csSign = makeLabelSprite('CLOSED STORE', '#ffd699');
      csSign.scale.set(4.2, 1.05, 1);
      csSign.position.set(m.position.x, h3 + 1.05, m.position.z + d3 * 0.5 + 0.3);
      cityGroup.add(csSign);
    }

    var bEntry = {
      building: b, mesh: m, baseMats: baseMats, fadeMats: null, mats: null,
      acMesh: null, extraEntries: extraEntries, opacity: 1, target: 1
    };
    m.userData._bEntry = bEntry;
    buildingMeshes.push(bEntry);
  });
  buildingMeshList = buildingMeshes.map(function(e){ return e.mesh; });

  /* Street lamps along residential streets (skipping Pond Park & cul-de-sac interiors) */
  var lampPole = new THREE.CylinderGeometry(0.07, 0.09, 3.4, 6);
  var lampMat = new THREE.MeshLambertMaterial({ color: 0x30363a });
  var bulbGeo = new THREE.SphereGeometry(0.22, 6, 5);
  var sharedBulbMat = new THREE.MeshStandardMaterial({ color: 0xffd98a, emissive: 0xffc45e, emissiveIntensity: 1.75 });
  window.__lampBulbMat = sharedBulbMat;
  window.__lampBulbs = [sharedBulbMat];
  window.__lampSpots = [];
  var lampPoleBuckets = makeChunkGeoBuckets(), lampBulbBuckets = makeChunkGeoBuckets();
  for (var li = 0; li < ROAD_XS.length; li += 2){
    var rx = ROAD_XS[li];
    for (var lj = 0; lj < ROAD_YS.length - 1; lj++){
      var ly = (ROAD_YS[lj] + ROAD_YS[lj + 1]) * 0.5;
      var lx = rx + ROAD_HALF + 5;
      if (isClosedSegmentSpan('V', rx, ROAD_YS[lj], ROAD_YS[lj + 1])) continue;
      if (isPointInCulDeSac(lx, ly, 20) || isInPark2(lx, ly, 20) || isInPark(lx, ly, 20)) continue;
      var pg = lampPole.clone(); pg.translate(to3X(lx), 1.7, to3Z(ly)); pushChunkGeo(lampPoleBuckets, lx, ly, pg);
      var bg = bulbGeo.clone(); bg.translate(to3X(lx), 3.5, to3Z(ly)); pushChunkGeo(lampBulbBuckets, lx, ly, bg);
      window.__lampSpots.push({ x: lx, y: ly });
      addStaticPropCircle(lx, ly, 4);
    }
  }
  flushChunkBuckets(lampPoleBuckets, lampMat);
  flushChunkBuckets(lampBulbBuckets, sharedBulbMat);

  /* Static driveway cars, 3 school buses & fire engine (excluded from Severe conversion) */
  window.__parkedSpots = [];
  window.__parkedSpecs = [];
  window.__parkedExtras = [];
  window.__parkedExcluded = null;
  window.__drivewaySpecs.forEach(function(ds){
    var cm = makeTrafficVehicleMesh(ds.vKind, ds.carCol);
    cm.position.set(to3X(ds.carX), 0, to3Z(ds.carY));
    cm.rotation.y = -ds.carAng;
    cityChunkGroups[chunkIndexAtWorld(ds.carX, ds.carY)].grp.add(cm);
    var vext = VEH_HALF_EXTENTS[ds.vKind] || VEH_HALF_EXTENTS.car;
    window.__parkedExtras.push({ x: ds.carX, y: ds.carY, angle: ds.carAng, hl: vext.hl, hw: vext.hw });
    window.__parkedSpots.push({ x: ds.carX, y: ds.carY });
  });
  window.__schoolBuses.forEach(function(sb){
    var bm = makeSchoolBusMesh();
    bm.position.set(to3X(sb.x), 0, to3Z(sb.y));
    bm.rotation.y = -sb.angle;
    cityGroup.add(bm);
    window.__parkedExtras.push({ x: sb.x, y: sb.y, angle: sb.angle, hl: 36, hw: 14 });
    window.__parkedSpots.push({ x: sb.x, y: sb.y });
  });
  window.__fireStationTrucks.forEach(function(ft){
    var fm = makeFireEngineMesh();
    fm.position.set(to3X(ft.x), 0, to3Z(ft.y));
    fm.rotation.y = -ft.angle;
    cityGroup.add(fm);
    window.__parkedExtras.push({ x: ft.x, y: ft.y, angle: ft.angle, hl: 34, hw: 14.5 });
    window.__parkedSpots.push({ x: ft.x, y: ft.y });
  });
  _buildParkedGrid();

  var parkedCarsGroup = new THREE.Group();
  cityGroup.add(parkedCarsGroup);
  window.__parkedCarsGroup = parkedCarsGroup;
  window.__rebuildParkedCarsMesh = function(excludeSet){
    window.__parkedExcluded = excludeSet || null;
    while (parkedCarsGroup.children.length){
      var ch = parkedCarsGroup.children[0];
      parkedCarsGroup.remove(ch);
      if (ch.geometry) ch.geometry.dispose();
    }
  };
  window.__rebuildParkedCarsMesh(null);
  buildSidewalks(); buildCrosswalks(); buildTrafficLights(); buildStopSigns(); buildFurniture(); buildNeighborhoodBoundary(); buildPark(); buildPark2();
  buildPropCollisionGrids();
  prewarmMutatorShaders();
  window.addEventListener('resize', function(){
    camera.aspect = window.innerWidth/window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

/* ============================================================
   NEIGHBORHOOD SIDEWALKS, CROSSWALKS, POWERLINES + BIRDS,
   BACKYARD FENCES, BINS, CHALK, BIKE RACKS, HOOPS & BBQ SMOKE
   ============================================================ */
function buildSidewalks(){
  var geosBuckets = window.__makeChunkGeoBuckets(), curbBuckets = window.__makeChunkGeoBuckets();
  function slab(cx, cz, w, d){
    var g = new THREE.BoxGeometry(w * SCALE, 0.1, d * SCALE); g.translate(to3X(cx), 0.05, to3Z(cz));
    window.__pushChunkGeo(geosBuckets, cx, cz, g);
    var cg = new THREE.BoxGeometry((w + 3) * SCALE, 0.05, (d + 3) * SCALE); cg.translate(to3X(cx), 0.025, to3Z(cz));
    window.__pushChunkGeo(curbBuckets, cx, cz, cg);
  }
  function addArcRing(cx, cy, rIn, rOut, aStart, aEnd, segs, yTop){
    var pos = [], nrm = [], uvs = [];
    for (var s = 0; s < segs; s++){
      var a0 = aStart + (aEnd - aStart) * (s / segs);
      var a1 = aStart + (aEnd - aStart) * ((s + 1) / segs);
      var c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      var ix0 = to3X(cx + c0 * rIn), iz0 = to3Z(cy + s0 * rIn);
      var ox0 = to3X(cx + c0 * rOut), oz0 = to3Z(cy + s0 * rOut);
      var ix1 = to3X(cx + c1 * rIn), iz1 = to3Z(cy + s1 * rIn);
      var ox1 = to3X(cx + c1 * rOut), oz1 = to3Z(cy + s1 * rOut);
      pos.push(ix0, yTop, iz0, ox0, yTop, oz0, ox1, yTop, oz1);
      pos.push(ix0, yTop, iz0, ox1, yTop, oz1, ix1, yTop, iz1);
      for (var k = 0; k < 6; k++){ nrm.push(0, 1, 0); uvs.push(0, 0); }
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    return g;
  }
  var i, j, side, a, b;
  var yBounds = [30].concat(ROAD_YS).concat([WORLD.h - 30]);
  for (i = 0; i < ROAD_XS.length; i++) for (side = -1; side <= 1; side += 2){
    for (j = 0; j < yBounds.length - 1; j++){
      if (isClosedSegmentSpan('V', ROAD_XS[i], yBounds[j], yBounds[j + 1])) continue;
      a = yBounds[j] + (j === 0 ? 0 : SW_OFF + SW_W / 2);
      b = yBounds[j + 1] - (j === yBounds.length - 2 ? 0 : SW_OFF + SW_W / 2);
      if (b - a > 12) slab(ROAD_XS[i] + side * SW_OFF, (a + b) / 2, SW_W, b - a);
    }
  }
  /* Continuous curb sidewalks bordering expanded School, Pond Park & closed cul-de-sac T-junctions */
  slab(860, 820 + SW_OFF, SW_OFF * 2 - SW_W, SW_W);
  slab(860, 1420 - SW_OFF, SW_OFF * 2 - SW_W, SW_W);
  slab(3420, 2020 + SW_OFF, SW_OFF * 2 - SW_W, SW_W);
  slab(3420, 3220 - SW_OFF, SW_OFF * 2 - SW_W, SW_W);
  slab(2780 + SW_OFF, 2620, SW_W, SW_OFF * 2 - SW_W);
  slab(4060 - SW_OFF, 2620, SW_W, SW_OFF * 2 - SW_W);
  slab(2780 - SW_OFF, 820, SW_W, SW_OFF * 2 - SW_W);
  slab(860 + SW_OFF, 2620, SW_W, SW_OFF * 2 - SW_W);
  slab(4060, 1420 + SW_OFF, SW_OFF * 2 - SW_W, SW_W);
  var xBounds = [30].concat(ROAD_XS).concat([WORLD.w - 30]);
  for (i = 0; i < ROAD_YS.length; i++) for (side = -1; side <= 1; side += 2){
    for (j = 0; j < xBounds.length - 1; j++){
      if (isClosedSegmentSpan('H', ROAD_YS[i], xBounds[j], xBounds[j + 1])) continue;
      a = xBounds[j] + (j === 0 ? 0 : SW_OFF + SW_W / 2);
      b = xBounds[j + 1] - (j === xBounds.length - 2 ? 0 : SW_OFF + SW_W / 2);
      if (b - a > 12) slab((a + b) / 2, ROAD_YS[i] + side * SW_OFF, b - a, SW_W);
    }
  }
  INT.forEach(function(it){
    for (var sx = -1; sx <= 1; sx += 2) for (var sz = -1; sz <= 1; sz += 2){
      var cx = it.x + sx * SW_OFF, cz = it.y + sz * SW_OFF;
      if (isPointInCulDeSac(cx, cz, -12)) continue;
      if (it.x === 3420 && it.y === 2620) continue;
      slab(cx, cz, SW_W, SW_W);
    }
  });
  /* Sidewalks along the 3 cul-de-sac stems and open-mouth turnaround bulb arcs */
  CUL_DE_SACS.forEach(function(cds){
    var swOffC = cds.stemHW + 17;
    var gapHalf = Math.asin(Math.min(0.95, cds.stemHW / cds.bulbR));
    var neckD = Math.sqrt(Math.max(0, cds.bulbR * cds.bulbR - cds.stemHW * cds.stemHW));
    var aStem = cds.axis === 'H' ? (cds.dir > 0 ? Math.PI : 0) : (cds.dir > 0 ? -Math.PI / 2 : Math.PI / 2);
    if (cds.axis === 'H'){
      var sx0 = cds.dir > 0 ? cds.entry + ROAD_HALF : cds.bulbX + neckD;
      var sx1 = cds.dir > 0 ? cds.bulbX - neckD : cds.entry - ROAD_HALF;
      if (sx1 - sx0 > 12){
        slab((sx0 + sx1) * 0.5, cds.fixed - swOffC, sx1 - sx0, 34);
        slab((sx0 + sx1) * 0.5, cds.fixed + swOffC, sx1 - sx0, 34);
      }
    } else {
      var sy0 = cds.dir > 0 ? cds.entry + ROAD_HALF : cds.bulbY + neckD;
      var sy1 = cds.dir > 0 ? cds.bulbY - neckD : cds.entry - ROAD_HALF;
      if (sy1 - sy0 > 12){
        slab(cds.fixed - swOffC, (sy0 + sy1) * 0.5, 34, sy1 - sy0);
        slab(cds.fixed + swOffC, (sy0 + sy1) * 0.5, 34, sy1 - sy0);
      }
    }
    window.__pushChunkGeo(curbBuckets, cds.bulbX, cds.bulbY, addArcRing(cds.bulbX, cds.bulbY, cds.bulbR - 2, cds.swR + 2, aStem + gapHalf, aStem + Math.PI * 2 - gapHalf, 28, 0.032));
    window.__pushChunkGeo(geosBuckets, cds.bulbX, cds.bulbY, addArcRing(cds.bulbX, cds.bulbY, cds.bulbR, cds.swR, aStem + gapHalf, aStem + Math.PI * 2 - gapHalf, 28, 0.056));
  });
  window.__flushChunkBuckets(curbBuckets, new THREE.MeshLambertMaterial({ color: 0x747b72 }), { receiveShadow: true });
  window.__flushChunkBuckets(geosBuckets, new THREE.MeshLambertMaterial({ color: 0xbabcb2 }), { receiveShadow: true });
}
function buildCrosswalks(){
  var cwBuckets = window.__makeChunkGeoBuckets(), yellowGeos = [];
  function stripe(cx, cz, w, d, isSchool){
    var g = new THREE.PlaneGeometry(w * SCALE, d * SCALE);
    g.rotateX(-Math.PI / 2); g.translate(to3X(cx), 0.045, to3Z(cz));
    if (isSchool) yellowGeos.push(g);
    else window.__pushChunkGeo(cwBuckets, cx, cz, g);
  }
  var stopOff = SW_OFF + SW_W / 2 + 6;
  var barDepth = SW_W - 10;
  INT.forEach(function(it){
    var skipN = isClosedSegmentSpan('V', it.x, it.y - 600, it.y);
    var skipS = isClosedSegmentSpan('V', it.x, it.y, it.y + 600);
    var skipW = isClosedSegmentSpan('H', it.y, it.x - 640, it.x);
    var skipE = isClosedSegmentSpan('H', it.y, it.x, it.x + 640);
    var offs = [-54, -42, -30, -18, -6, 6, 18, 30, 42, 54], k;
    for (k = 0; k < offs.length; k++){
      if (!skipN) stripe(it.x + offs[k], it.y - SW_OFF, 7, barDepth);
      if (!skipS) stripe(it.x + offs[k], it.y + SW_OFF, 7, barDepth);
      if (!skipW) stripe(it.x - SW_OFF, it.y + offs[k], barDepth, 7);
      if (!skipE) stripe(it.x + SW_OFF, it.y + offs[k], barDepth, 7);
    }
    if (!skipN) stripe(it.x, it.y - stopOff, ROAD_HALF * 2 - 12, 4);
    if (!skipS) stripe(it.x, it.y + stopOff, ROAD_HALF * 2 - 12, 4);
    if (!skipW) stripe(it.x - stopOff, it.y, 4, ROAD_HALF * 2 - 12);
    if (!skipE) stripe(it.x + stopOff, it.y, 4, ROAD_HALF * 2 - 12);
  });
  /* Yellow school crosswalk across x=1500 at y=1120 beside the crossing guard */
  for (var sy = -36; sy <= 36; sy += 18){
    stripe(1500, 1120 + sy, ROAD_HALF * 2 - 10, 8, true);
  }
  window.__flushChunkBuckets(cwBuckets, new THREE.MeshBasicMaterial({ color: 0xe8eee8, transparent: true, opacity: .82 }), { renderOrder: 1 });
  if (THREE.BufferGeometryUtils && yellowGeos.length){
    var ym = new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(yellowGeos),
      new THREE.MeshBasicMaterial({ color: 0xffd147, transparent: true, opacity: .90 }));
    ym.renderOrder = 1; cityGroup.add(ym);
  }
}
function buildTrafficLights(){
  var poleGeo = new THREE.CylinderGeometry(0.06, 0.09, 4.4, 6);
  var headGeo = new THREE.BoxGeometry(0.36, 1.0, 0.36);
  var nsBulbGeo = new THREE.BoxGeometry(0.20, 0.20, 0.44);
  var ewBulbGeo = new THREE.BoxGeometry(0.44, 0.20, 0.20);
  var poleMat = new THREE.MeshStandardMaterial({ color: 0x22262a, roughness: .5, metalness: .6 });
  var headMat = new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: .6 });
  function bm(){ return new THREE.MeshBasicMaterial({ color: 0x2a2d2a }); }
  var cornerOff = ROAD_HALF + 5;
  var poleGeos = [], headGeos = [];
  INT.forEach(function(it){
    if (it.type !== 'light') return;
    var viz = { nsR: bm(), nsY: bm(), nsG: bm(), ewR: bm(), ewY: bm(), ewG: bm() };
    it.viz = viz;
    var gx = to3X(it.x + cornerOff), gz = to3Z(it.y + cornerOff);
    var pg = poleGeo.clone(); pg.translate(gx, 2.2, gz); poleGeos.push(pg);
    addStaticPropCircle(it.x + cornerOff, it.y + cornerOff, 5);
    var grp = new THREE.Group();
    grp.position.set(gx, 0, gz);
    [['ns', -0.32, 0, viz.nsR, viz.nsY, viz.nsG, nsBulbGeo], ['ew', 0, -0.32, viz.ewR, viz.ewY, viz.ewG, ewBulbGeo]].forEach(function(cfg){
      var hg = headGeo.clone(); hg.translate(gx + cfg[1], 4.15, gz + cfg[2]); headGeos.push(hg);
      var mats = [cfg[3], cfg[4], cfg[5]];
      for (var b = 0; b < 3; b++){
        var bulb = new THREE.Mesh(cfg[6], mats[b]);
        bulb.position.set(cfg[1], 4.43 - b * 0.28, cfg[2]);
        grp.add(bulb);
      }
    });
    it.x3 = gx; it.z3 = gz;
    it.lightGrp = grp;
    it._visPhase = -1;
    cityGroup.add(grp);
  });
  if (THREE.BufferGeometryUtils && poleGeos.length){
    cityGroup.add(new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(poleGeos), poleMat));
    cityGroup.add(new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(headGeos), headMat));
  }
}
function setBulb(mat, hex){ if (mat && mat.color.getHex() !== hex) mat.color.setHex(hex); }
var _lastLightPhase = -1;
function updateLightVisuals(cullX, cullZ, cxLim, czLim){
  var ph = Math.floor(cityTime * 4);
  var phaseChanged = ph !== _lastLightPhase;
  _lastLightPhase = ph;
  var hasCull = cullX !== undefined;
  for (var i = 0; i < INT.length; i++){
    var it = INT[i]; if (!it.viz) continue;
    var vis = !hasCull || (Math.abs(it.x3 - cullX) <= cxLim && Math.abs(it.z3 - cullZ) <= czLim);
    if (it.lightGrp && it.lightGrp.visible !== vis) it.lightGrp.visible = vis;
    if (!vis) continue;
    if (!phaseChanged && it._visPhase === ph) continue;
    it._visPhase = ph;
    var ns = lightState('NS', it), ew = lightState('EW', it), v = it.viz;
    setBulb(v.nsR, ns === 'red' ? 0xff2d20 : 0x401512);
    setBulb(v.nsY, ns === 'yellow' ? 0xffc21f : 0x40360f);
    setBulb(v.nsG, ns === 'green' ? 0x2eff6a : 0x0f3a1c);
    setBulb(v.ewR, ew === 'red' ? 0xff2d20 : 0x401512);
    setBulb(v.ewY, ew === 'yellow' ? 0xffc21f : 0x40360f);
    setBulb(v.ewG, ew === 'green' ? 0x2eff6a : 0x0f3a1c);
  }
}
function buildStopSigns(){
  var poleGeo = new THREE.CylinderGeometry(0.05, 0.06, 2.6, 6);
  var octGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.06, 8);
  var poleMat = new THREE.MeshStandardMaterial({ color: 0x3a3f45, roughness: .5, metalness: .6 });
  var signMat = new THREE.MeshStandardMaterial({ color: 0xb3231b, roughness: .45 });
  /* Place stop signs at intersection corners on the verge right at the road edge */
  var cornerOff = ROAD_HALF + 5;
  var poleGeos = [], octGeos = [];
  INT.forEach(function(it){
    if (it.type !== 'stop') return;
    if (it.x === 3420 && it.y === 2620) return;
    [[1, 1], [-1, -1]].forEach(function(cn){
      var wx = it.x + cn[0] * cornerOff, wy = it.y + cn[1] * cornerOff;
      if (isPointInCulDeSac(wx, wy, 6) || isInPark(wx, wy, 4) || isInPark2(wx, wy, 4)) return;
      if (collide(wx, wy, 8)) return;
      var sx = to3X(wx), sz = to3Z(wy);
      var pg = poleGeo.clone(); pg.translate(sx, 1.3, sz); poleGeos.push(pg);
      var og = octGeo.clone(); og.rotateX(Math.PI / 2); og.translate(sx, 2.75, sz); octGeos.push(og);
      addStaticPropCircle(wx, wy, 4);
    });
  });
  if (THREE.BufferGeometryUtils && poleGeos.length){
    cityGroup.add(new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(poleGeos), poleMat));
    cityGroup.add(new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(octGeos), signMat));
  }
}
function isPointOnPavementOrRoad(x, y, pad){
  pad = pad || 0;
  var yi, xi, j, a, b;
  var yPts = [0].concat(ROAD_YS).concat([WORLD.h]);
  var yBounds = [30].concat(ROAD_YS).concat([WORLD.h - 30]);
  for (var gi = 0; gi < ROAD_XS.length; gi++){
    var gx = ROAD_XS[gi];
    for (yi = 0; yi < yPts.length - 1; yi++){
      var s0 = yPts[yi], s1 = yPts[yi + 1];
      if (isClosedSegmentSpan('V', gx, s0, s1)) continue;
      var vp0 = yi > 0 ? -ROAD_HALF * 0.5 : 0;
      var vp1 = yi < yPts.length - 2 ? ROAD_HALF * 0.5 : 0;
      if (Math.abs(x - gx) <= ROAD_HALF + pad && y >= s0 + vp0 - pad && y <= s1 + vp1 + pad) return true;
    }
    for (j = 0; j < yBounds.length - 1; j++){
      if (isClosedSegmentSpan('V', gx, yBounds[j], yBounds[j + 1])) continue;
      a = yBounds[j] + (j === 0 ? 0 : SW_OFF + SW_W * 0.5);
      b = yBounds[j + 1] - (j === yBounds.length - 2 ? 0 : SW_OFF + SW_W * 0.5);
      if (b - a > 12 && y >= a - pad && y <= b + pad){
        if (Math.abs(x - (gx - SW_OFF)) <= SW_W * 0.5 + pad || Math.abs(x - (gx + SW_OFF)) <= SW_W * 0.5 + pad) return true;
      }
    }
  }
  var xPts = [0].concat(ROAD_XS).concat([WORLD.w]);
  var xBounds = [30].concat(ROAD_XS).concat([WORLD.w - 30]);
  for (var ri = 0; ri < ROAD_YS.length; ri++){
    var gy = ROAD_YS[ri];
    for (xi = 0; xi < xPts.length - 1; xi++){
      var a0 = xPts[xi], a1 = xPts[xi + 1];
      if (isClosedSegmentSpan('H', gy, a0, a1)) continue;
      var hp0 = xi > 0 ? -ROAD_HALF * 0.5 : 0;
      var hp1 = xi < xPts.length - 2 ? ROAD_HALF * 0.5 : 0;
      if (Math.abs(y - gy) <= ROAD_HALF + pad && x >= a0 + hp0 - pad && x <= a1 + hp1 + pad) return true;
    }
    for (j = 0; j < xBounds.length - 1; j++){
      if (isClosedSegmentSpan('H', gy, xBounds[j], xBounds[j + 1])) continue;
      a = xBounds[j] + (j === 0 ? 0 : SW_OFF + SW_W * 0.5);
      b = xBounds[j + 1] - (j === xBounds.length - 2 ? 0 : SW_OFF + SW_W * 0.5);
      if (b - a > 12 && x >= a - pad && x <= b + pad){
        if (Math.abs(y - (gy - SW_OFF)) <= SW_W * 0.5 + pad || Math.abs(y - (gy + SW_OFF)) <= SW_W * 0.5 + pad) return true;
      }
    }
  }
  var extraSlabs = [
    [860, 820 + SW_OFF, SW_OFF * 2 - SW_W, SW_W],
    [860, 1420 - SW_OFF, SW_OFF * 2 - SW_W, SW_W],
    [3420, 2020 + SW_OFF, SW_OFF * 2 - SW_W, SW_W],
    [3420, 3220 - SW_OFF, SW_OFF * 2 - SW_W, SW_W],
    [2780 + SW_OFF, 2620, SW_W, SW_OFF * 2 - SW_W],
    [4060 - SW_OFF, 2620, SW_W, SW_OFF * 2 - SW_W],
    [2780 - SW_OFF, 820, SW_W, SW_OFF * 2 - SW_W],
    [860 + SW_OFF, 2620, SW_W, SW_OFF * 2 - SW_W],
    [4060, 1420 + SW_OFF, SW_OFF * 2 - SW_W, SW_W]
  ];
  for (var ei = 0; ei < extraSlabs.length; ei++){
    var es = extraSlabs[ei];
    if (Math.abs(x - es[0]) <= es[2] * 0.5 + pad && Math.abs(y - es[1]) <= es[3] * 0.5 + pad) return true;
  }
  for (var ii = 0; ii < INT.length; ii++){
    var it = INT[ii];
    if (it.x === 3420 && it.y === 2620) continue;
    for (var sx = -1; sx <= 1; sx += 2) for (var sz = -1; sz <= 1; sz += 2){
      var cx = it.x + sx * SW_OFF, cz = it.y + sz * SW_OFF;
      if (isPointInCulDeSac(cx, cz, -12)) continue;
      if (Math.abs(x - cx) <= SW_W * 0.5 + pad && Math.abs(y - cz) <= SW_W * 0.5 + pad) return true;
    }
  }
  if (isPointInCulDeSac(x, y, pad)) return true;
  /* School bus loop asphalt */
  if (Math.abs(y - 1000) <= ROAD_HALF + pad && x >= 1295 - pad && x <= 1500 - ROAD_HALF * 0.5 + pad) return true;
  if (Math.abs(y - 1250) <= ROAD_HALF + pad && x >= 1295 - pad && x <= 1500 - ROAD_HALF * 0.5 + pad) return true;
  if (Math.abs(x - 1295) <= ROAD_HALF + pad && y >= 968 - pad && y <= 1282 + pad) return true;
  /* Concrete driveways */
  if (window.__drivewaySpecs){
    for (var di = 0; di < window.__drivewaySpecs.length; di++){
      var ds = window.__drivewaySpecs[di];
      if (x >= ds.x - pad && x <= ds.x + ds.w + pad && y >= ds.y - pad && y <= ds.y + ds.h + pad) return true;
    }
  }
  /* School courtyard, front walk, east bike plaza, bus curb & fire station / corner store aprons */
  var rects = [
    [675, 1090, 230, 170],
    [763, 1255, 54, 60],
    [1020, 1082, 210, 185],
    [1215, 972, 40, 305],
    [585, 1555, 162, 250]
  ];
  if (window.__cornerStores){
    for (var ci = 0; ci < window.__cornerStores.length; ci++){
      var sb = window.__cornerStores[ci];
      rects.push([sb.x - 13, sb.y + sb.h - 4, sb.w + 26, 96]);
    }
  }
  for (var qi = 0; qi < rects.length; qi++){
    var r = rects[qi];
    if (x >= r[0] - pad && x <= r[0] + r[2] + pad && y >= r[1] - pad && y <= r[1] + r[3] + pad) return true;
  }
  /* Narrow rear alleys between back-to-back houses (keep clear of trees, grills & poles) */
  if (window.__alleySpecs){
    for (var ai = 0; ai < window.__alleySpecs.length; ai++){
      var al = window.__alleySpecs[ai];
      if (x >= al.x - pad && x <= al.x + al.w + pad && y >= al.y - pad && y <= al.y + al.h + pad) return true;
    }
  }
  return false;
}
function buildFurniture(){
  var rng = mulberry(777);
  var trunkBuckets = window.__makeChunkGeoBuckets(), leafBuckets = window.__makeChunkGeoBuckets();
  var spots = [], placedTrees = [];
  var treeOff = ROAD_HALF + SW_W + 10;
  function tooCloseTo(list, x, y, minD){
    if (!list) return false;
    var m2 = minD * minD;
    for (var i = 0; i < list.length; i++){
      var dx = x - list[i].x, dy = y - list[i].y;
      if (dx * dx + dy * dy < m2) return true;
    }
    return false;
  }
  ROAD_XS.forEach(function(rx){ for (var y = 140; y < WORLD.h - 100; y += 260 + rng() * 80) spots.push({ x: rx + (rng() < .5 ? -1 : 1) * treeOff, y: y + (rng() * 32 - 16) }); });
  ROAD_YS.forEach(function(ry){ for (var x = 140; x < WORLD.w - 100; x += 280 + rng() * 90) spots.push({ x: x + (rng() * 32 - 16), y: ry + (rng() < .5 ? -1 : 1) * treeOff }); });
  /* Perimeter greenbelt trees along West, North, East & South map edges (inside boundary hedge/fence, clear of roads/sidewalks) */
  for (var ey = 58; ey <= WORLD.h - 58; ey += 95 + rng() * 30){
    spots.push({ x: 50 + rng() * 24, y: ey });
    spots.push({ x: WORLD.w - 74 + rng() * 24, y: ey });
  }
  for (var ex = 110; ex <= WORLD.w - 110; ex += 105 + rng() * 30){
    spots.push({ x: ex, y: 50 + rng() * 24 });
    spots.push({ x: ex, y: WORLD.h - 74 + rng() * 24 });
  }
  /* Yard shade trees on open grass side yards (tested against sidewalks/driveways) */
  buildings.forEach(function(b, bi){
    if (b.bKind === 'house' && (bi % 2 === 0)){
      var cands = (b.faceSide === 'E' || b.faceSide === 'W')
        ? [{ x: b.faceSide === 'E' ? b.x - 26 : b.x + b.w + 26, y: b.y + b.h * 0.5 }, { x: b.x + b.w * 0.5, y: b.y - 26 }, { x: b.x + b.w * 0.5, y: b.y + b.h + 26 }]
        : [{ x: b.x - 26, y: b.y + b.h * 0.5 }, { x: b.x + b.w + 26, y: b.y + b.h * 0.5 }];
      for (var ci = 0; ci < cands.length; ci++){
        if (!isPointOnPavementOrRoad(cands[ci].x, cands[ci].y, 12)){ spots.push(cands[ci]); break; }
      }
    }
  });
  spots.forEach(function(sp){
    if (sp.x < 18 || sp.x > WORLD.w - 18 || sp.y < 18 || sp.y > WORLD.h - 18) return;
    if (isInPark(sp.x, sp.y, 16) || isInPark2(sp.x, sp.y, 16)) return;
    /* Clear school courtyard, school field south edge, entrance route, and ELEMENTARY SCHOOL sign sightline */
    if (sp.x > 545 && sp.x < 1390 && sp.y > 940 && sp.y < 1300) return;
    if (sp.x >= 320 && sp.x <= 1410 && sp.y >= 1200 && sp.y <= 1365) return;
    if (sp.x >= 550 && sp.x <= 1030 && sp.y >= 1080 && sp.y <= 1590) return;
    if (isPointOnPavementOrRoad(sp.x, sp.y, 10)) return;
    if (tooCloseTo(INT, sp.x, sp.y, 146)) return;
    if (tooCloseTo(window.__lampSpots, sp.x, sp.y, 40)) return;
    if (tooCloseTo(window.__parkedSpots, sp.x, sp.y, 52)) return;
    if (tooCloseTo(placedTrees, sp.x, sp.y, 56)) return;
    if (collide(sp.x, sp.y, 26)) return;
    placedTrees.push(sp);
    var sc = 0.90 + rng() * 0.55;
    var tg = new THREE.CylinderGeometry(0.10 * sc, 0.14 * sc, 1.05 * sc, 5); tg.translate(to3X(sp.x), 0.52 * sc, to3Z(sp.y));
    window.__pushChunkGeo(trunkBuckets, sp.x, sp.y, tg);
    var lg = new THREE.IcosahedronGeometry(1.0 * sc, 1); lg.scale(1, 1.15, 1); lg.translate(to3X(sp.x), 1.9 * sc, to3Z(sp.y));
    window.__pushChunkGeo(leafBuckets, sp.x, sp.y, lg);
    addStaticPropCircle(sp.x, sp.y, Math.max(7, Math.round(7.5 * sc)));
  });
  window.__flushChunkBuckets(trunkBuckets, new THREE.MeshLambertMaterial({ color: 0x6b523b }));
  window.__flushChunkBuckets(leafBuckets, new THREE.MeshLambertMaterial({ color: 0x4f7d3a }), { castShadow: true });

  /* Powerline poles along residential avenues with sagging lines & birds perched on the lines */
  var pPoleBuckets = window.__makeChunkGeoBuckets(), pWireBuckets = window.__makeChunkGeoBuckets();
  var birdBodyBuckets = window.__makeChunkGeoBuckets(), birdWingBuckets = window.__makeChunkGeoBuckets();
  var poleH = 6.2, armY = 5.75;
  function addPoleAndSpan(x1, y1, x2, y2, alongX){
    var x3a = to3X(x1), z3a = to3Z(y1);
    var mp = new THREE.CylinderGeometry(0.09, 0.13, poleH, 6);
    mp.translate(x3a, poleH * 0.5, z3a); window.__pushChunkGeo(pPoleBuckets, x1, y1, mp);
    var ca = new THREE.BoxGeometry(alongX ? 0.14 : 1.5, 0.12, alongX ? 1.5 : 0.14);
    ca.translate(x3a, armY, z3a); window.__pushChunkGeo(pPoleBuckets, x1, y1, ca);
    addStaticPropCircle(x1, y1, 5);
    if (x2 === null) return;
    var x3b = to3X(x2), z3b = to3Z(y2);
    var midWX = (x1 + x2) * 0.5, midWY = (y1 + y2) * 0.5;
    [-0.58, 0.58].forEach(function(lat, li){
      var ax = x3a + (alongX ? 0 : lat), az = z3a + (alongX ? lat : 0);
      var bx = x3b + (alongX ? 0 : lat), bz = z3b + (alongX ? lat : 0);
      var segs = 6;
      for (var si = 0; si < segs; si++){
        var t0 = si / segs, t1 = (si + 1) / segs;
        var sx0 = ax + (bx - ax) * t0, sz0 = az + (bz - az) * t0;
        var sx1 = ax + (bx - ax) * t1, sz1 = az + (bz - az) * t1;
        var sy0 = armY - Math.sin(t0 * Math.PI) * 0.65;
        var sy1 = armY - Math.sin(t1 * Math.PI) * 0.65;
        var dx = sx1 - sx0, dy = sy1 - sy0, dz = sz1 - sz0;
        var slen = Math.sqrt(dx * dx + dy * dy + dz * dz);
        var wg = new THREE.CylinderGeometry(0.02, 0.02, slen, 4);
        var dirV = new THREE.Vector3(dx, dy, dz).normalize();
        var q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirV);
        wg.applyQuaternion(q);
        wg.translate((sx0 + sx1) * 0.5, (sy0 + sy1) * 0.5, (sz0 + sz1) * 0.5);
        window.__pushChunkGeo(pWireBuckets, midWX, midWY, wg);
      }
      /* Birds perched along the sagging powerline */
      var birdTs = li === 0 ? [0.28, 0.48, 0.72] : [0.38, 0.62];
      birdTs.forEach(function(bt, bi){
        if ((bi + Math.round(x1 + y1)) % 3 === 0) return;
        var bpx = ax + (bx - ax) * bt, bpz = az + (bz - az) * bt;
        var bpy = armY - Math.sin(bt * Math.PI) * 0.65 + 0.08;
        var bb = new THREE.SphereGeometry(0.085, 5, 4);
        bb.scale(1.2, 0.9, 0.85);
        bb.rotateY((bt * 9 + bi) % 3);
        bb.translate(bpx, bpy, bpz);
        window.__pushChunkGeo(birdBodyBuckets, midWX, midWY, bb);
        var btail = new THREE.ConeGeometry(0.04, 0.14, 4);
        btail.rotateX(Math.PI * 0.65);
        btail.translate(bpx, bpy + 0.02, bpz - 0.08);
        window.__pushChunkGeo(birdWingBuckets, midWX, midWY, btail);
      });
    });
  }
  var poleVergeOff = ROAD_HALF + SW_W + 7;
  function isPoleSpotClear(x, y){
    if (x < 40 || x > WORLD.w - 40 || y < 40 || y > WORLD.h - 40) return false;
    if (isPointOnPavementOrRoad(x, y, 6)) return false;
    if (isPointInCulDeSac(x, y, 16) || isInPark(x, y, 12) || isInPark2(x, y, 12)) return false;
    if (tooCloseTo(placedTrees, x, y, 18)) return false;
    if (tooCloseTo(window.__lampSpots, x, y, 14)) return false;
    if (tooCloseTo(window.__parkedSpots, x, y, 22)) return false;
    if (tooCloseTo(_propCircles, x, y, 12)) return false;
    if (collide(x, y, 8)) return false;
    return true;
  }
  [820, 1420, 2020, 2620, 3220].forEach(function(py){
    var pOffY = py - poleVergeOff;
    var pxs = [];
    for (var px = 340; px <= WORLD.w - 340; px += 320){
      if (isPointInCulDeSac(px, pOffY, 20) || isInPark(px, pOffY, 16) || isInPark2(px, pOffY, 16)) continue;
      var nearRoad = false;
      for (var ri = 0; ri < ROAD_XS.length; ri++) if (Math.abs(px - ROAD_XS[ri]) < ROAD_HALF + 36) nearRoad = true;
      if (nearRoad) continue;
      var adjX = px;
      for (var rj = 0; rj < ROAD_XS.length; rj++){
        var rx = ROAD_XS[rj];
        if (adjX >= rx + ROAD_HALF && adjX < rx + poleVergeOff) adjX = rx + poleVergeOff;
        else if (adjX <= rx - ROAD_HALF && adjX > rx - poleVergeOff) adjX = rx - poleVergeOff;
      }
      if (!isPoleSpotClear(adjX, pOffY)){
        for (var d = 4; d <= 200; d += 4){
          if (isPoleSpotClear(adjX + d, pOffY)){ adjX += d; break; }
          if (isPoleSpotClear(adjX - d, pOffY)){ adjX -= d; break; }
        }
      }
      pxs.push(adjX);
    }
    pxs.sort(function(a, b){ return a - b; });
    for (var pi = 0; pi < pxs.length; pi++){
      var nxt = (pi + 1 < pxs.length && (pxs[pi + 1] - pxs[pi]) < 690) ? pxs[pi + 1] : null;
      addPoleAndSpan(pxs[pi], pOffY, nxt, nxt !== null ? pOffY : null, true);
    }
  });
  window.__flushChunkBuckets(pPoleBuckets, new THREE.MeshLambertMaterial({ color: 0x5d4531 }));
  window.__flushChunkBuckets(pWireBuckets, new THREE.MeshBasicMaterial({ color: 0x222528 }));
  window.__flushChunkBuckets(birdBodyBuckets, new THREE.MeshLambertMaterial({ color: 0x23252a }));
  window.__flushChunkBuckets(birdWingBuckets, new THREE.MeshLambertMaterial({ color: 0x383b42 }));

  /* Curbside wheeled garbage bins out by the street for the garbage truck */
  if (window.__binSpots && window.__binSpots.length){
    var binBuckets = window.__makeChunkGeoBuckets(), binLidBuckets = window.__makeChunkGeoBuckets();
    window.__binSpots.forEach(function(bs){
      var bx3 = to3X(bs.x), bz3 = to3Z(bs.y);
      var bg = new THREE.BoxGeometry(0.44, 0.76, 0.44);
      bg.translate(bx3, 0.38, bz3); window.__pushChunkGeo(binBuckets, bs.x, bs.y, bg);
      var lg = new THREE.BoxGeometry(0.48, 0.09, 0.48);
      lg.translate(bx3, 0.78, bz3); window.__pushChunkGeo(binLidBuckets, bs.x, bs.y, lg);
    });
    window.__flushChunkBuckets(binBuckets, new THREE.MeshLambertMaterial({ color: 0x2c5c3b }));
    window.__flushChunkBuckets(binLidBuckets, new THREE.MeshLambertMaterial({ color: 0x1e2226 }));
  }

  /* Pastel chalk drawings on open bare concrete half of driveways (5 cached textures/materials) */
  if (window.__chalkSpecs && window.__chalkSpecs.length){
    var chalkGeo = new THREE.PlaneGeometry(1.45, 1.85);
    var chalkMatCache = {};
    window.__chalkSpecs.forEach(function(cs){
      var mkey = cs.seed % 5;
      var cmat = chalkMatCache[mkey] || (chalkMatCache[mkey] = new THREE.MeshBasicMaterial({
        map: makeChalkTexture(cs.seed), transparent: true, opacity: 0.94, depthWrite: false
      }));
      var cm = new THREE.Mesh(chalkGeo, cmat);
      cm.rotation.x = -Math.PI / 2;
      cm.position.set(to3X(cs.x), 0.036, to3Z(cs.y));
      cm.renderOrder = 2;
      window.__cityChunkGroups[window.__chunkIndexAtWorld(cs.x, cs.y)].grp.add(cm);
    });
  }

  /* School full bike racks + 3 tipped bikes clearly visible on schoolyard grass */
  if (window.__schoolBikeRacks && window.__schoolBikeRacks.length){
    var rackMat = new THREE.MeshStandardMaterial({ color: 0xaab4be, roughness: .35, metalness: .7 });
    var bikeCols = [0xd94f4f, 0x3b82f6, 0x22c55e, 0xf59e0b, 0xa855f7, 0xec4899];
    window.__schoolBikeRacks.forEach(function(rk, rki){
      var rGrp = new THREE.Group();
      rGrp.position.set(to3X(rk.x), 0, to3Z(rk.y));
      var baseRail = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 0.55), rackMat);
      baseRail.position.y = 0.04; rGrp.add(baseRail);
      for (var bi = 0; bi < rk.count; bi++){
        var ox = -1.05 + bi * 0.52;
        var hoop = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.03, 5, 10, Math.PI), rackMat);
        hoop.position.set(ox, 0.14, 0); hoop.rotation.y = Math.PI / 2; rGrp.add(hoop);
        var bMesh = makeBikeMesh(bikeCols[(bi + rki * 2) % bikeCols.length], 0.94);
        bMesh.position.set(ox + 0.08, 0, 0.14);
        bMesh.rotation.y = Math.PI * 0.5;
        rGrp.add(bMesh);
      }
      cityGroup.add(rGrp);
      addStaticPropBox(rk.x - 31, rk.y - 8, 62, 16);
    });
    /* 3 Tipped bikes lying flat on the open school grass beside the racks */
    [[1108, 1235, 0.45, 0xef4444], [1135, 1245, -1.15, 0x38bdf8], [1050, 1238, 1.75, 0xfacc15]].forEach(function(tb){
      var tBike = makeBikeMesh(tb[3], 0.94);
      tBike.position.set(to3X(tb[0]), 0.15, to3Z(tb[1]));
      tBike.rotation.set(Math.PI / 2 - 0.10, tb[2], 0);
      cityGroup.add(tBike);
    });
  }

  /* 3 Cul-de-Sac Basketball Hoops facing INTO the street */
  if (window.__basketballHoops && window.__basketballHoops.length){
    var hPoleMat = new THREE.MeshStandardMaterial({ color: 0x2a2e33, roughness: .5, metalness: .6 });
    var hBoardMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: .4 });
    var hRimMat = new THREE.MeshStandardMaterial({ color: 0xe85d1a, roughness: .4 });
    window.__basketballHoops.forEach(function(hp){
      var hg = new THREE.Group();
      hg.position.set(to3X(hp.x), 0, to3Z(hp.y));
      hg.rotation.y = hp.rot;
      var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.8, 6), hPoleMat);
      pole.position.y = 1.4; hg.add(pole);
      var board = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.78, 0.07), hBoardMat);
      board.position.set(0, 2.7, 0.18); hg.add(board);
      var rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 6, 12), hRimMat);
      rim.rotation.x = Math.PI / 2; rim.position.set(0, 2.52, 0.46); hg.add(rim);
      cityGroup.add(hg);
      addStaticPropCircle(hp.x, hp.y, 5);
    });
  }
  /* Front-yard Barbecue Grills + visible rising BBQ smoke wisps (on open front lawns only, clear of houses/garages/roofs/sidewalks/driveways) */
  (function buildFrontYardBbqGrills(){
    var bbqRng = mulberry(9183);
    var bbqDarkBuckets = window.__makeChunkGeoBuckets();
    var bbqRedLidBuckets = window.__makeChunkGeoBuckets();
    var bbqTrimBuckets = window.__makeChunkGeoBuckets();
    var bbqEmberBuckets = window.__makeChunkGeoBuckets();
    var bbqSmokeGeo = new THREE.SphereGeometry(0.19, 7, 5);
    var placedGrills = [];
    window.__bbqSmokes = [];

    function isClearOfHousesAndGarages(gx, gy){
      for (var i = 0; i < buildings.length; i++){
        var b = buildings[i];
        /* Keep well outside building walls and roof overhang */
        if (gx >= b.x - 22 && gx <= b.x + b.w + 22 && gy >= b.y - 22 && gy <= b.y + b.h + 22) return false;
        if (b.bKind === 'house'){
          var fs = b.faceSide;
          var w3 = b.w * SCALE, d3 = b.h * SCALE;
          var gw3 = 2.05, gd3 = 1.18, gOffX = 0, gOffZ = 0;
          if (fs === 'S'){ gOffX = w3 * 0.13; gOffZ = d3 * 0.5 - 0.16; }
          else if (fs === 'N'){ gOffX = -w3 * 0.13; gOffZ = -d3 * 0.5 + 0.16; }
          else if (fs === 'E'){ gw3 = 1.18; gd3 = 2.05; gOffX = w3 * 0.5 - 0.16; gOffZ = d3 * 0.13; }
          else { gw3 = 1.18; gd3 = 2.05; gOffX = -w3 * 0.5 + 0.16; gOffZ = -d3 * 0.13; }
          var gcx = b.x + b.w * 0.5 + gOffX / SCALE;
          var gcy = b.y + b.h * 0.5 + gOffZ / SCALE;
          var ghw = (gw3 * 0.5 + 0.14) / SCALE + 18;
          var ghh = (gd3 * 0.5 + 0.14) / SCALE + 18;
          if (Math.abs(gx - gcx) <= ghw && Math.abs(gy - gcy) <= ghh) return false;
        }
      }
      return true;
    }

    function isSpotClearForGrill(gx, gy){
      if (gx < 46 || gx > WORLD.w - 46 || gy < 46 || gy > WORLD.h - 46) return false;
      if (isPointOnPavementOrRoad(gx, gy, 14)) return false;
      if (isPointInCulDeSac(gx, gy, 16)) return false;
      if (isInPark(gx, gy, 14) || isInPark2(gx, gy, 14) || isInSchool(gx, gy, 14)) return false;
      if (!isClearOfHousesAndGarages(gx, gy)) return false;
      if (collide(gx, gy, 14)) return false;
      if (tooCloseTo(placedTrees, gx, gy, 18)) return false;
      if (tooCloseTo(window.__lampSpots, gx, gy, 16)) return false;
      if (tooCloseTo(window.__parkedSpots, gx, gy, 24)) return false;
      if (tooCloseTo(window.__binSpots, gx, gy, 18)) return false;
      if (tooCloseTo(placedGrills, gx, gy, 22)) return false;
      return true;
    }

    for (var bi = 0; bi < buildings.length; bi++){
      var b = buildings[bi];
      if (b.bKind !== 'house') continue;
      if (bbqRng() > 0.56) continue;

      var fs = b.faceSide;
      var cands = [];
      /* Place squarely in the open front grass lawn (~38-50 units in front of house wall, away from porch/roof/garage edges and clear of sidewalk) */
      if (fs === 'S'){
        var leftSpanS = b.w * 0.52 - 34;
        var rightSpanS = b.w * 0.48 - 34;
        cands.push({ x: b.x + Math.max(14, leftSpanS * 0.44), y: b.y + b.h + 38 + bbqRng() * 12, rot: (bbqRng() - 0.5) * 0.8 });
        cands.push({ x: b.x + b.w - Math.max(14, rightSpanS * 0.44), y: b.y + b.h + 40 + bbqRng() * 10, rot: (bbqRng() - 0.5) * 0.8 });
      } else if (fs === 'N'){
        var rightSpanN = b.w * 0.52 - 34;
        var leftSpanN = b.w * 0.48 - 34;
        cands.push({ x: b.x + b.w - Math.max(14, rightSpanN * 0.44), y: b.y - (38 + bbqRng() * 12), rot: Math.PI + (bbqRng() - 0.5) * 0.8 });
        cands.push({ x: b.x + Math.max(14, leftSpanN * 0.44), y: b.y - (40 + bbqRng() * 10), rot: Math.PI + (bbqRng() - 0.5) * 0.8 });
      } else if (fs === 'E'){
        var topSpanE = b.h * 0.52 - 34;
        var botSpanE = b.h * 0.48 - 34;
        cands.push({ x: b.x + b.w + 38 + bbqRng() * 12, y: b.y + Math.max(14, topSpanE * 0.44), rot: -Math.PI * 0.5 + (bbqRng() - 0.5) * 0.8 });
        cands.push({ x: b.x + b.w + 40 + bbqRng() * 10, y: b.y + b.h - Math.max(14, botSpanE * 0.44), rot: -Math.PI * 0.5 + (bbqRng() - 0.5) * 0.8 });
      } else {
        var botSpanW = b.h * 0.52 - 34;
        var topSpanW = b.h * 0.48 - 34;
        cands.push({ x: b.x - (38 + bbqRng() * 12), y: b.y + b.h - Math.max(14, botSpanW * 0.44), rot: Math.PI * 0.5 + (bbqRng() - 0.5) * 0.8 });
        cands.push({ x: b.x - (40 + bbqRng() * 10), y: b.y + Math.max(14, topSpanW * 0.44), rot: Math.PI * 0.5 + (bbqRng() - 0.5) * 0.8 });
      }

      var chosen = null;
      for (var ci = 0; ci < cands.length; ci++){
        if (isSpotClearForGrill(cands[ci].x, cands[ci].y)){ chosen = cands[ci]; break; }
      }
      if (!chosen) continue;

      var gx = chosen.x, gy = chosen.y, rot = chosen.rot;
      var gx3 = to3X(gx), gz3 = to3Z(gy);
      placedGrills.push({ x: gx, y: gy });
      addStaticPropCircle(gx, gy, 7);

      function pushPart(buckets, geo){
        if (rot) geo.rotateY(rot);
        geo.translate(gx3, 0, gz3);
        window.__pushChunkGeo(buckets, gx, gy, geo);
      }

      /* 3 splayed legs + ash catcher tray + lower kettle bowl + side utility shelf */
      var lF = new THREE.CylinderGeometry(0.022, 0.018, 0.56, 5);
      lF.rotateX(0.14); lF.translate(0, 0.27, 0.14); pushPart(bbqDarkBuckets, lF);
      var lBL = new THREE.CylinderGeometry(0.022, 0.018, 0.56, 5);
      lBL.rotateX(-0.10); lBL.rotateZ(0.10); lBL.translate(-0.13, 0.27, -0.12); pushPart(bbqDarkBuckets, lBL);
      var lBR = new THREE.CylinderGeometry(0.022, 0.018, 0.56, 5);
      lBR.rotateX(-0.10); lBR.rotateZ(-0.10); lBR.translate(0.13, 0.27, -0.12); pushPart(bbqDarkBuckets, lBR);

      var ashTray = new THREE.CylinderGeometry(0.17, 0.15, 0.028, 8);
      ashTray.translate(0, 0.19, 0); pushPart(bbqDarkBuckets, ashTray);

      var bowl = new THREE.SphereGeometry(0.28, 10, 5, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5);
      bowl.translate(0, 0.74, 0); pushPart(bbqDarkBuckets, bowl);

      var sideShelf = new THREE.BoxGeometry(0.18, 0.03, 0.24);
      sideShelf.translate(-0.35, 0.71, 0); pushPart(bbqDarkBuckets, sideShelf);

      /* Domed kettle lid (classic red enamel or matte charcoal) */
      var lid = new THREE.SphereGeometry(0.285, 10, 5, 0, Math.PI * 2, 0, Math.PI * 0.5);
      lid.translate(0, 0.76, 0);
      pushPart(bbqRng() < 0.65 ? bbqRedLidBuckets : bbqDarkBuckets, lid);

      /* Metallic rim, lid handle, top vent & 2 rear wheels */
      var rim = new THREE.CylinderGeometry(0.292, 0.292, 0.03, 10);
      rim.translate(0, 0.75, 0); pushPart(bbqTrimBuckets, rim);

      var topHandle = new THREE.BoxGeometry(0.14, 0.035, 0.042);
      topHandle.translate(0, 1.065, 0); pushPart(bbqTrimBuckets, topHandle);

      var vent = new THREE.CylinderGeometry(0.055, 0.055, 0.02, 6);
      vent.translate(0.10, 1.01, 0.06); pushPart(bbqTrimBuckets, vent);

      [-0.17, 0.17].forEach(function(wx){
        var wh = new THREE.CylinderGeometry(0.065, 0.065, 0.035, 8);
        wh.rotateZ(Math.PI * 0.5); wh.translate(wx, 0.065, -0.15); pushPart(bbqTrimBuckets, wh);
      });

      /* Subtle warm charcoal ember glow line between bowl and lid */
      var ember = new THREE.CylinderGeometry(0.245, 0.245, 0.02, 8);
      ember.translate(0, 0.75, 0); pushPart(bbqEmberBuckets, ember);

      /* Visible rising BBQ smoke wisps above the grill */
      var sGrp = new THREE.Group();
      sGrp.position.set(gx3, 1.08, gz3);
      var puffs = [];
      for (var pi = 0; pi < 6; pi++){
        var pMat = new THREE.MeshBasicMaterial({ color: 0xeef2f6, transparent: true, opacity: 0.48, depthWrite: false });
        var pMesh = new THREE.Mesh(bbqSmokeGeo, pMat);
        var ph0 = pi / 6;
        var seed0 = bi * 1.37 + pi * 1.9;
        var sc0 = 0.70 + ph0 * 1.45;
        pMesh.scale.set(sc0 * 0.90, sc0 * 1.15, sc0 * 0.90);
        pMesh.position.set(
          Math.sin(ph0 * 5.2 + seed0) * (0.06 + ph0 * 0.22) + ph0 * 0.34,
          ph0 * 2.65,
          Math.cos(ph0 * 4.4 + seed0 * 1.3) * (0.05 + ph0 * 0.16) + ph0 * 0.12
        );
        sGrp.add(pMesh);
        puffs.push({ mesh: pMesh, mat: pMat, phase: ph0, speed: 0.36 + (pi % 3) * 0.04, seed: seed0 });
      }
      window.__cityChunkGroups[window.__chunkIndexAtWorld(gx, gy)].grp.add(sGrp);
      window.__bbqSmokes.push({ x3: gx3, z3: gz3, group: sGrp, puffs: puffs });
    }

    window.__flushChunkBuckets(bbqDarkBuckets, new THREE.MeshLambertMaterial({ color: 0x24282d }), { castShadow: true });
    window.__flushChunkBuckets(bbqRedLidBuckets, new THREE.MeshLambertMaterial({ color: 0xb8352a }), { castShadow: true });
    window.__flushChunkBuckets(bbqTrimBuckets, new THREE.MeshStandardMaterial({ color: 0xc2cad2, roughness: 0.35, metalness: 0.65 }));
    window.__flushChunkBuckets(bbqEmberBuckets, new THREE.MeshBasicMaterial({ color: 0xff6a1f }));
  })();
}

/* Perimeter neighborhood boundary (trimmed hedge + wood fence posts & road-end bollards) at world edge */
function buildNeighborhoodBoundary(){
  var hedgeBuckets = window.__makeChunkGeoBuckets();
  var postBuckets = window.__makeChunkGeoBuckets();
  var barrierBuckets = window.__makeChunkGeoBuckets();
  var B = 24; /* visual boundary center just outside walkable EDGE_BOUND = 28 */

  function nearRoadCenter(coord, roads){
    for (var i = 0; i < roads.length; i++){
      if (Math.abs(coord - roads[i]) < ROAD_HALF + 8) return true;
    }
    return false;
  }

  function addHedgeSegment(x0, y0, x1, y1){
    var len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 12) return;
    var horiz = Math.abs(x1 - x0) >= Math.abs(y1 - y0);
    var mx = (x0 + x1) * 0.5, my = (y0 + y1) * 0.5;
    var w3 = (horiz ? len : 14) * SCALE, d3 = (horiz ? 14 : len) * SCALE;
    var hg = new THREE.BoxGeometry(w3, 1.35, d3);
    hg.translate(to3X(mx), 0.675, to3Z(my));
    window.__pushChunkGeo(hedgeBuckets, mx, my, hg);
    var steps = Math.max(1, Math.floor(len / 95));
    for (var si = 0; si <= steps; si++){
      var t = si / steps;
      var px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t;
      var pg = new THREE.BoxGeometry(0.32, 1.55, 0.32);
      pg.translate(to3X(px), 0.775, to3Z(py));
      window.__pushChunkGeo(postBuckets, px, py, pg);
    }
  }

  function addRoadBarrier(cx, cy, horiz){
    /* Row of crisp yellow/orange steel bollards across road mouth at boundary */
    for (var off = -50; off <= 50; off += 25){
      var bx = horiz ? cx + off : cx;
      var by = horiz ? cy : cy + off;
      var bg = new THREE.CylinderGeometry(0.14, 0.16, 0.92, 6);
      bg.translate(to3X(bx), 0.46, to3Z(by));
      window.__pushChunkGeo(barrierBuckets, bx, by, bg);
    }
  }

  /* North & South edges */
  [B, WORLD.h - B].forEach(function(ey){
    var segStart = B;
    for (var ri = 0; ri < ROAD_XS.length; ri++){
      var rx = ROAD_XS[ri];
      var rMin = rx - ROAD_HALF - 4, rMax = rx + ROAD_HALF + 4;
      if (rMin > segStart) addHedgeSegment(segStart, ey, rMin, ey);
      addRoadBarrier(rx, ey, true);
      segStart = rMax;
    }
    if (WORLD.w - B > segStart) addHedgeSegment(segStart, ey, WORLD.w - B, ey);
  });

  /* West & East edges */
  [B, WORLD.w - B].forEach(function(ex){
    var segStartY = B;
    for (var yi = 0; yi < ROAD_YS.length; yi++){
      var ry = ROAD_YS[yi];
      var rMinY = ry - ROAD_HALF - 4, rMaxY = ry + ROAD_HALF + 4;
      if (rMinY > segStartY) addHedgeSegment(ex, segStartY, ex, rMinY);
      addRoadBarrier(ex, ry, false);
      segStartY = rMaxY;
    }
    if (WORLD.h - B > segStartY) addHedgeSegment(ex, segStartY, ex, WORLD.h - B);
  });

  window.__flushChunkBuckets(hedgeBuckets, new THREE.MeshLambertMaterial({ color: 0x355c2b }), { castShadow: true, receiveShadow: true });
  window.__flushChunkBuckets(postBuckets, new THREE.MeshLambertMaterial({ color: 0x5d4531 }), { castShadow: true });
  window.__flushChunkBuckets(barrierBuckets, new THREE.MeshStandardMaterial({ color: 0xe8a825, roughness: 0.45, metalness: 0.35 }), { castShadow: true });
}

/* ============================================================
   PLAYGROUND PARK (near school) — slides, swings, climbing dome,
   seesaw, paths, trees & benches (no pond/fountain).
   ============================================================ */
var _parkGroup = null;
function buildPark(){
  var parkGroup = new THREE.Group();
  _parkGroup = parkGroup;
  cityGroup.add(parkGroup);
  var grass = new THREE.Mesh(new THREE.BoxGeometry(PARK.w * SCALE, 0.09, PARK.h * SCALE),
    new THREE.MeshLambertMaterial({ color: 0x5e9649 }));
  grass.position.set(to3X(PARK.cx), 0.045, to3Z(PARK.cy)); grass.receiveShadow = true; parkGroup.add(grass);
  var pathMat = new THREE.MeshLambertMaterial({ color: 0xd4c5a5 });
  var pathH = new THREE.Mesh(new THREE.BoxGeometry(PARK.w * SCALE, 0.05, 32 * SCALE), pathMat);
  pathH.position.set(to3X(PARK.cx), 0.1, to3Z(PARK.cy)); pathH.receiveShadow = true; parkGroup.add(pathH);
  var pathV = new THREE.Mesh(new THREE.BoxGeometry(32 * SCALE, 0.05, PARK.h * SCALE), pathMat);
  pathV.position.set(to3X(PARK.cx), 0.1, to3Z(PARK.cy)); pathV.receiveShadow = true; parkGroup.add(pathV);

  /* Central rubber/mulch play pad */
  var pad = new THREE.Mesh(new THREE.BoxGeometry(220 * SCALE, 0.04, 190 * SCALE),
    new THREE.MeshLambertMaterial({ color: 0xb88b5a }));
  pad.position.set(to3X(PARK.cx), 0.095, to3Z(PARK.cy)); pad.receiveShadow = true; parkGroup.add(pad);

  /* Play structure + bright yellow slide */
  var redMat = new THREE.MeshLambertMaterial({ color: 0xd94b38 });
  var yelMat = new THREE.MeshLambertMaterial({ color: 0xffc847 });
  var bluMat = new THREE.MeshLambertMaterial({ color: 0x3b82f6 });
  var steelMat = new THREE.MeshStandardMaterial({ color: 0x7a828c, roughness: .4, metalness: .6 });

  var pgx = PARK.cx - 56, pgy = PARK.cy - 44;
  var pgx3 = to3X(pgx), pgz3 = to3Z(pgy);
  var plat = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.15, 1.6), redMat);
  plat.position.set(pgx3, 0.65, pgz3); plat.castShadow = true; parkGroup.add(plat);
  [[-0.72, -0.72], [0.72, -0.72], [-0.72, 0.72], [0.72, 0.72]].forEach(function(cp){
    var post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.56, 0.08), bluMat);
    post.position.set(pgx3 + cp[0], 2.00, pgz3 + cp[1]); post.castShadow = true; parkGroup.add(post);
  });
  var roof = new THREE.Mesh(new THREE.ConeGeometry(1.32, 0.85, 4), bluMat);
  roof.rotation.y = Math.PI / 4; roof.position.set(pgx3, 3.12, pgz3); roof.castShadow = true; parkGroup.add(roof);

  /* Platform guardrails (East/West closed, North open for ladder, South open for slide) */
  [1.78, 1.50].forEach(function(ry){
    [-0.75, 0.75].forEach(function(rx){
      var sr = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 1.48), steelMat);
      sr.position.set(pgx3 + rx, ry, pgz3); parkGroup.add(sr);
    });
    [-0.52, 0.52].forEach(function(rx){
      var nr = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.055, 0.055), steelMat);
      nr.position.set(pgx3 + rx, ry, pgz3 - 0.75); parkGroup.add(nr);
    });
    [-0.54, 0.54].forEach(function(rx){
      var fr = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.055, 0.055), steelMat);
      fr.position.set(pgx3 + rx, ry, pgz3 + 0.75); parkGroup.add(fr);
    });
  });
  [[-0.75, -0.35], [-0.75, 0.35], [0.75, -0.35], [0.75, 0.35], [-0.29, -0.75], [0.29, -0.75], [-0.33, 0.75], [0.33, 0.75]].forEach(function(bp){
    var bal = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.58, 0.05), steelMat);
    bal.position.set(pgx3 + bp[0], 1.515, pgz3 + bp[1]); parkGroup.add(bal);
  });

  /* North ladder (-Z) leading cleanly onto the platform */
  var ladTilt = Math.atan2(0.47, 1.125);
  [-0.24, 0.24].forEach(function(lx){
    var lrail = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.24, 6), steelMat);
    lrail.position.set(pgx3 + lx, 0.68, pgz3 - 1.005);
    lrail.rotation.x = ladTilt;
    lrail.castShadow = true;
    parkGroup.add(lrail);
  });
  [0.20, 0.42, 0.64, 0.86].forEach(function(ru){
    var rung = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.48, 6), yelMat);
    rung.rotation.z = Math.PI / 2;
    rung.position.set(pgx3, 0.115 + ru * 1.125, pgz3 - 1.24 + ru * 0.47);
    parkGroup.add(rung);
  });

  /* South slide chute (+Z) flush with platform top at y=1.225 down to ground y=0.14 */
  var chuteAng = Math.atan2(1.085, 2.10);
  var slideGrp = new THREE.Group();
  slideGrp.position.set(pgx3, 0.638, pgz3 + 1.807);
  slideGrp.rotation.x = chuteAng;
  var slideBed = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.10, 2.38), yelMat);
  slideBed.castShadow = true; slideGrp.add(slideBed);
  [-0.30, 0.30].forEach(function(cx){
    var curb = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 2.38), yelMat);
    curb.position.set(cx, 0.07, 0); slideGrp.add(curb);
  });
  parkGroup.add(slideGrp);
  addStaticPropBox(pgx - 18, pgy - 28, 36, 46);
  addStaticPropBox(pgx - 7, pgy + 18, 14, 52);

  /* Swing set (north-east corner of playground) with articulated top-bar pivots & chains */
  var swx = PARK.cx + 68, swy = PARK.cy - 48;
  var swx3 = to3X(swx), swz3 = to3Z(swy);
  var swBar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 6), steelMat);
  swBar.rotation.z = Math.PI / 2; swBar.position.set(swx3, 2.15, swz3); swBar.castShadow = true; parkGroup.add(swBar);
  [-1.5, 1.5].forEach(function(ox){
    [-0.55, 0.55].forEach(function(oz){
      var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.25, 5), steelMat);
      leg.position.set(swx3 + ox, 1.08, swz3 + oz * 0.5);
      leg.rotation.x = oz > 0 ? -0.25 : 0.25; leg.castShadow = true; parkGroup.add(leg);
    });
  });
  var swingPivots = [];
  [-0.65, 0.65].forEach(function(sx){
    var piv = new THREE.Group();
    piv.position.set(swx3 + sx, 2.15, swz3);
    [-0.19, 0.19].forEach(function(cx){
      var chain = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.53, 5), steelMat);
      chain.position.set(cx, -0.765, 0); piv.add(chain);
    });
    var seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.24), redMat);
    seat.position.set(0, -1.53, 0); seat.castShadow = true; piv.add(seat);
    parkGroup.add(piv);
    swingPivots.push(piv);
  });
  addStaticPropBox(swx - 36, swy - 12, 72, 24);

  /* Seesaw (south-west) & Climbing dome (south-east) */
  var ssx = PARK.cx - 60, ssy = PARK.cy + 58;
  var ssx3 = to3X(ssx), ssz3 = to3Z(ssy);
  var fulc = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.48, 4), steelMat);
  fulc.position.set(ssx3, 0.34, ssz3); fulc.castShadow = true; parkGroup.add(fulc);
  var seesawPivot = new THREE.Group();
  seesawPivot.position.set(ssx3, 0.58, ssz3);
  var plank = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.09, 0.32), yelMat);
  plank.castShadow = true; seesawPivot.add(plank);
  [-0.96, 0.96].forEach(function(sx){
    var spad = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.30), redMat);
    spad.position.set(sx, 0.055, 0); seesawPivot.add(spad);
  });
  [-0.66, 0.66].forEach(function(hx){
    var hStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.23, 5), steelMat);
    hStem.position.set(hx, 0.16, 0); seesawPivot.add(hStem);
    var hBar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 5), steelMat);
    hBar.rotation.x = Math.PI / 2; hBar.position.set(hx, 0.275, 0); seesawPivot.add(hBar);
  });
  parkGroup.add(seesawPivot);
  addStaticPropBox(ssx - 27, ssy - 6, 54, 12);

  var cdx = PARK.cx + 64, cdy = PARK.cy + 54;
  var dome = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 1),
    new THREE.MeshBasicMaterial({ color: 0x22c55e, wireframe: true }));
  dome.position.set(to3X(cdx), 0.35, to3Z(cdy)); parkGroup.add(dome);
  addStaticPropCircle(cdx, cdy, 25);

  window.__pgEquipRefs = {
    swingPivots: swingPivots,
    seesawPivot: seesawPivot,
    pgx: pgx, pgy: pgy,
    swx: swx, swy: swy,
    ssx: ssx, ssy: ssy,
    cdx: cdx, cdy: cdy
  };

  /* Benches & thinned-out perimeter trees (kept clear of play pad, paths & benches) */
  var benchMat = new THREE.MeshLambertMaterial({ color: 0x7a5a38 });
  var parkBenchGeos = [];
  var park1Benches = [
    [PARK.cx - 125, PARK.cy - 28, Math.PI / 2], [PARK.cx + 125, PARK.cy - 28, -Math.PI / 2],
    [PARK.cx - 42, PARK.cy + 128, Math.PI], [PARK.cx + 42, PARK.cy + 128, Math.PI]
  ];
  park1Benches.forEach(function(bp){
    var bparts = [[1.5, 0.09, 0.45, 0, 0.5, 0], [1.5, 0.5, 0.08, 0, 0.85, -0.22], [0.09, 0.5, 0.4, -0.6, 0.25, 0], [0.09, 0.5, 0.4, 0.6, 0.25, 0]];
    for (var q = 0; q < bparts.length; q++){
      var pp = bparts[q];
      var g = new THREE.BoxGeometry(pp[0], pp[1], pp[2]);
      g.translate(pp[3], pp[4], pp[5]); g.rotateY(bp[2]); g.translate(to3X(bp[0]), 0.09, to3Z(bp[1]));
      parkBenchGeos.push(g);
    }
    if (Math.abs(Math.sin(bp[2])) > 0.5) addStaticPropBox(bp[0] - 6, bp[1] - 17, 12, 34);
    else addStaticPropBox(bp[0] - 17, bp[1] - 6, 34, 12);
  });
  if (THREE.BufferGeometryUtils && parkBenchGeos.length){
    parkGroup.add(new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(parkBenchGeos), benchMat));
  }
  var rng = mulberry(2024);
  var trunkGeos = [], leafGeos = [], park1Trees = [], planted = 0, guard = 0;
  while (planted < 8 && guard++ < 180){
    var tx = PARK.x + 28 + rng() * (PARK.w - 56), ty = PARK.y + 28 + rng() * (PARK.h - 56);
    if (Math.abs(tx - PARK.cx) < 126 && Math.abs(ty - PARK.cy) < 112) continue;
    if (Math.abs(tx - PARK.cx) < 34 || Math.abs(ty - PARK.cy) < 34) continue;
    var nearB = false;
    for (var bi = 0; bi < park1Benches.length; bi++){
      var bdx = tx - park1Benches[bi][0], bdy = ty - park1Benches[bi][1];
      if (bdx * bdx + bdy * bdy < 36 * 36){ nearB = true; break; }
    }
    if (nearB) continue;
    var nearT = false;
    for (var ti = 0; ti < park1Trees.length; ti++){
      var tdx = tx - park1Trees[ti].x, tdy = ty - park1Trees[ti].y;
      if (tdx * tdx + tdy * tdy < 68 * 68){ nearT = true; break; }
    }
    if (nearT) continue;
    park1Trees.push({ x: tx, y: ty });
    var sc = 0.95 + rng() * 0.45;
    var tg = new THREE.CylinderGeometry(0.1 * sc, 0.15 * sc, 1.1 * sc, 5); tg.translate(to3X(tx), 0.55 * sc, to3Z(ty)); trunkGeos.push(tg);
    var lg = new THREE.IcosahedronGeometry(1.05 * sc, 1); lg.scale(1, 1.18, 1); lg.translate(to3X(tx), 2.0 * sc, to3Z(ty)); leafGeos.push(lg);
    addStaticPropCircle(tx, ty, Math.max(7, Math.round(7.5 * sc)));
    planted++;
  }
  if (THREE.BufferGeometryUtils && trunkGeos.length){
    parkGroup.add(new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(trunkGeos),
      new THREE.MeshLambertMaterial({ color: 0x6b523b })));
    var leaves = new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(leafGeos),
      new THREE.MeshLambertMaterial({ color: 0x498438 }));
    leaves.castShadow = true; parkGroup.add(leaves);
  }
}

/* ============================================================
   POND PARK & FENCED DOG PARK — spans (2780..4060, 2020..3220)
   with large pond, dock, fountain, people fishing, and a fenced
   dog park inside its south-east end with agility ramp & hydrant.
   ============================================================ */
var _park2Group = null;
function buildPark2(){
  var parkGroup = new THREE.Group();
  _park2Group = parkGroup;
  cityGroup.add(parkGroup);
  var grass = new THREE.Mesh(new THREE.BoxGeometry(PARK2.w * SCALE, 0.09, PARK2.h * SCALE),
    new THREE.MeshLambertMaterial({ color: 0x5e9649 }));
  grass.position.set(to3X(PARK2.cx), 0.045, to3Z(PARK2.cy)); grass.receiveShadow = true; parkGroup.add(grass);
  var pathMat = new THREE.MeshLambertMaterial({ color: 0xd4c5a5 });
  var pathH = new THREE.Mesh(new THREE.BoxGeometry(PARK2.w * SCALE, 0.05, 36 * SCALE), pathMat);
  pathH.position.set(to3X(PARK2.cx), 0.1, to3Z(2620)); pathH.receiveShadow = true; parkGroup.add(pathH);
  var pathV = new THREE.Mesh(new THREE.BoxGeometry(36 * SCALE, 0.05, PARK2.h * SCALE), pathMat);
  pathV.position.set(to3X(3420), 0.1, to3Z(PARK2.cy)); pathV.receiveShadow = true; parkGroup.add(pathV);

  /* Large Pond: stone rim + water + pond fountain spray + wooden fishing dock */
  var rim = new THREE.Mesh(new THREE.CircleGeometry(1, 36),
    new THREE.MeshStandardMaterial({ color: 0x8a7a5c, roughness: .9 }));
  rim.rotation.x = -Math.PI / 2; rim.scale.set((PARK2_POND.rx + 12) * SCALE, (PARK2_POND.ry + 12) * SCALE, 1);
  rim.position.set(to3X(PARK2_POND.x), 0.11, to3Z(PARK2_POND.y)); parkGroup.add(rim);
  var water = new THREE.Mesh(new THREE.CircleGeometry(1, 36),
    new THREE.MeshStandardMaterial({ color: 0x367aa3, roughness: .22, metalness: .18, emissive: 0x14384d, emissiveIntensity: .5 }));
  water.rotation.x = -Math.PI / 2; water.scale.set(PARK2_POND.rx * SCALE, PARK2_POND.ry * SCALE, 1);
  water.position.set(to3X(PARK2_POND.x), 0.125, to3Z(PARK2_POND.y)); parkGroup.add(water);
  var dock = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.16, 2.3),
    new THREE.MeshLambertMaterial({ color: 0x7d5a3b }));
  dock.position.set(to3X(PARK2_POND.x), 0.24, to3Z(PARK2_POND.y + PARK2_POND.ry - 6));
  dock.castShadow = true; parkGroup.add(dock);

  /* Tiered Stone Plaza Fountain */
  var stoneMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a2, roughness: .7 });
  var fBase = new THREE.Mesh(new THREE.CylinderGeometry(PARK2_FOUNTAIN.r * SCALE, PARK2_FOUNTAIN.r * SCALE + 0.22, 0.36, 22), stoneMat);
  fBase.position.set(to3X(PARK2_FOUNTAIN.x), 0.27, to3Z(PARK2_FOUNTAIN.y)); fBase.castShadow = true; parkGroup.add(fBase);
  var fWater = new THREE.Mesh(new THREE.CircleGeometry(PARK2_FOUNTAIN.r * SCALE - 0.18, 22),
    new THREE.MeshStandardMaterial({ color: 0x4d90b8, roughness: .2, emissive: 0x14384d, emissiveIntensity: .48 }));
  fWater.rotation.x = -Math.PI / 2; fWater.position.set(to3X(PARK2_FOUNTAIN.x), 0.46, to3Z(PARK2_FOUNTAIN.y)); parkGroup.add(fWater);
  var fPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.15, 10), stoneMat);
  fPillar.position.set(to3X(PARK2_FOUNTAIN.x), 0.96, to3Z(PARK2_FOUNTAIN.y)); parkGroup.add(fPillar);
  var fBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.55, 0.20, 14), stoneMat);
  fBowl.position.set(to3X(PARK2_FOUNTAIN.x), 1.32, to3Z(PARK2_FOUNTAIN.y)); parkGroup.add(fBowl);
  var fTop = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0x8ac9f0, roughness: .15, emissive: 0x225a7a, emissiveIntensity: .65 }));
  fTop.position.set(to3X(PARK2_FOUNTAIN.x), 1.72, to3Z(PARK2_FOUNTAIN.y)); parkGroup.add(fTop);

  /* Fenced Dog Park inside Pond Park (SE quadrant) */
  var dpGrass = new THREE.Mesh(new THREE.BoxGeometry(DOG_PARK.w * SCALE, 0.04, DOG_PARK.h * SCALE),
    new THREE.MeshLambertMaterial({ color: 0x769f55 }));
  dpGrass.position.set(to3X(DOG_PARK.x + DOG_PARK.w * 0.5), 0.105, to3Z(DOG_PARK.y + DOG_PARK.h * 0.5));
  dpGrass.receiveShadow = true; parkGroup.add(dpGrass);

  var dpFenceMat = new THREE.MeshStandardMaterial({ color: 0x626b75, roughness: .6, metalness: .45 });
  var dpFenceGeos = [];
  DOG_FENCE_BOXES.forEach(function(fb){
    var fg = new THREE.BoxGeometry(Math.max(0.16, fb.w * SCALE), 1.05, Math.max(0.16, fb.h * SCALE));
    fg.translate(to3X(fb.x + fb.w * 0.5), 0.55, to3Z(fb.y + fb.h * 0.5));
    dpFenceGeos.push(fg);
  });
  if (THREE.BufferGeometryUtils && dpFenceGeos.length){
    var dpFenceM = new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(dpFenceGeos), dpFenceMat);
    dpFenceM.castShadow = true; parkGroup.add(dpFenceM);
  }
  /* Dog park props: hydrant tucked by fence, agility A-frame ramp */
  var hyd = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.65, 8),
    new THREE.MeshLambertMaterial({ color: 0xd93829 }));
  hyd.position.set(to3X(DOG_PARK.x + 28), 0.42, to3Z(DOG_PARK.y + 34)); parkGroup.add(hyd);
  addStaticPropCircle(DOG_PARK.x + 28, DOG_PARK.y + 34, 5);
  var ramp1 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 1.5),
    new THREE.MeshLambertMaterial({ color: 0xe6a139 }));
  ramp1.position.set(to3X(DOG_PARK.x + 210), 0.52, to3Z(DOG_PARK.y + 110));
  ramp1.rotation.x = 0.48; parkGroup.add(ramp1);
  var ramp2 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 1.5),
    new THREE.MeshLambertMaterial({ color: 0x3b82f6 }));
  ramp2.position.set(to3X(DOG_PARK.x + 210), 0.52, to3Z(DOG_PARK.y + 166));
  ramp2.rotation.x = -0.48; parkGroup.add(ramp2);
  addStaticPropBox(DOG_PARK.x + 199, DOG_PARK.y + 93, 22, 90);
  var dogSign = makeLabelSprite('DOG PARK', '#ffe8a8');
  dogSign.scale.set(3.6, 0.9, 1);
  dogSign.position.set(to3X(DOG_PARK.x + 20), 2.1, to3Z(DOG_PARK.gateY0 - 14));
  parkGroup.add(dogSign);

  /* Park benches facing fountain and pond */
  var benchMat = new THREE.MeshLambertMaterial({ color: 0x7a5a38 });
  var parkBenchGeos = [];
  var park2Benches = [
    [PARK2_FOUNTAIN.x - 54, PARK2_FOUNTAIN.y - 62, 0], [PARK2_FOUNTAIN.x + 54, PARK2_FOUNTAIN.y - 62, 0],
    [PARK2_POND.x - 86, PARK2_POND.y - 138, 0], [PARK2_POND.x + 86, PARK2_POND.y - 138, 0],
    [PARK2_FOUNTAIN.x - 54, PARK2_FOUNTAIN.y + 62, Math.PI],
    [DOG_PARK.x + 150, DOG_PARK.y + 28, 0]
  ];
  park2Benches.forEach(function(bp){
    var bparts = [[1.5, 0.09, 0.45, 0, 0.5, 0], [1.5, 0.5, 0.08, 0, 0.85, -0.22], [0.09, 0.5, 0.4, -0.6, 0.25, 0], [0.09, 0.5, 0.4, 0.6, 0.25, 0]];
    for (var q = 0; q < bparts.length; q++){
      var pp = bparts[q];
      var g = new THREE.BoxGeometry(pp[0], pp[1], pp[2]);
      g.translate(pp[3], pp[4], pp[5]); g.rotateY(bp[2]); g.translate(to3X(bp[0]), 0.09, to3Z(bp[1]));
      parkBenchGeos.push(g);
    }
    addStaticPropBox(bp[0] - 17, bp[1] - 6, 34, 12);
  });
  if (THREE.BufferGeometryUtils && parkBenchGeos.length){
    parkGroup.add(new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(parkBenchGeos), benchMat));
  }

  /* Park trees (kept clear of pond, fountain, dog park interior, benches, and paths) */
  var rng = mulberry(2025);
  var trunkGeos = [], leafGeos = [], park2Trees = [], planted = 0, guard = 0;
  while (planted < 30 && guard++ < 280){
    var tx = PARK2.x + 28 + rng() * (PARK2.w - 56), ty = PARK2.y + 28 + rng() * (PARK2.h - 56);
    if (Math.abs(tx - 3420) < 38 || Math.abs(ty - 2620) < 38) continue;
    var pdx = tx - PARK2_POND.x, pdy = ty - PARK2_POND.y;
    if ((pdx * pdx) / ((PARK2_POND.rx + 46) * (PARK2_POND.rx + 46)) + (pdy * pdy) / ((PARK2_POND.ry + 46) * (PARK2_POND.ry + 46)) < 1) continue;
    var fdx = tx - PARK2_FOUNTAIN.x, fdy = ty - PARK2_FOUNTAIN.y;
    if (fdx * fdx + fdy * fdy < 86 * 86) continue;
    if (tx > DOG_PARK.x - 18 && tx < DOG_PARK.x + DOG_PARK.w + 18 && ty > DOG_PARK.y - 18 && ty < DOG_PARK.y + DOG_PARK.h + 18) continue;
    var nearB2 = false;
    for (var bi2 = 0; bi2 < park2Benches.length; bi2++){
      var b2dx = tx - park2Benches[bi2][0], b2dy = ty - park2Benches[bi2][1];
      if (b2dx * b2dx + b2dy * b2dy < 38 * 38){ nearB2 = true; break; }
    }
    if (nearB2) continue;
    var nearT2 = false;
    for (var ti2 = 0; ti2 < park2Trees.length; ti2++){
      var t2dx = tx - park2Trees[ti2].x, t2dy = ty - park2Trees[ti2].y;
      if (t2dx * t2dx + t2dy * t2dy < 58 * 58){ nearT2 = true; break; }
    }
    if (nearT2) continue;
    park2Trees.push({ x: tx, y: ty });
    var sc = 0.95 + rng() * 0.55;
    var tg = new THREE.CylinderGeometry(0.1 * sc, 0.15 * sc, 1.1 * sc, 5); tg.translate(to3X(tx), 0.55 * sc, to3Z(ty)); trunkGeos.push(tg);
    var lg = new THREE.IcosahedronGeometry(1.05 * sc, 1); lg.scale(1, 1.18, 1); lg.translate(to3X(tx), 2.0 * sc, to3Z(ty)); leafGeos.push(lg);
    addStaticPropCircle(tx, ty, Math.max(7, Math.round(7.5 * sc)));
    planted++;
  }
  if (THREE.BufferGeometryUtils && trunkGeos.length){
    parkGroup.add(new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(trunkGeos),
      new THREE.MeshLambertMaterial({ color: 0x6b523b })));
    var leaves = new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(leafGeos),
      new THREE.MeshLambertMaterial({ color: 0x498438 }));
    leaves.castShadow = true; parkGroup.add(leaves);
  }
}

function freeNear(x, y, r){
  var rr = r || 18;
  if (x >= rr && x <= WORLD.w - rr && y >= rr && y <= WORLD.h - rr && !collide(x, y, rr)) return { x: x, y: y };
  for (var rad = 30; rad <= 420; rad += 30){
    for (var a = 0; a < Math.PI * 2; a += Math.PI / 6){
      var nx = x + Math.cos(a) * rad, ny = y + Math.sin(a) * rad;
      if (nx > 40 && nx < WORLD.w - 40 && ny > 40 && ny < WORLD.h - 40 && !collide(nx, ny, r || 18))
        return { x: nx, y: ny };
    }
  }
  return randPos();
}
function randPosFree(){
  for (var k = 0; k < 20; k++){
    var x = 60 + Math.random()*(WORLD.w-120), y = 60 + Math.random()*(WORLD.h-120);
    if (!collide(x, y, 26)) return { x: x, y: y };
  }
  return { x: 200, y: 200 };
}
var VEH_HALF_EXTENTS = {
  car:          { hl: 25.5, hw: 12.5, r: 26 },
  pickup:       { hl: 27.5, hw: 13.5, r: 28 },
  van:          { hl: 27.5, hw: 13.5, r: 28 },
  mailtruck:    { hl: 27.0, hw: 13.0, r: 28 },
  garbagetruck: { hl: 33.0, hw: 15.0, r: 34 },
  schoolbus:    { hl: 36.0, hw: 14.0, r: 36 },
  fireengine:   { hl: 34.0, hw: 14.5, r: 34 },
  squad:        { hl: 25.5, hw: 12.5, r: 30 },
  jeep:         { hl: 28.0, hw: 13.5, r: 30 },
  swatvan:      { hl: 32.5, hw: 15.5, r: 34 }
};
var _carShared = null, _pickupShared = null, _vanShared = null, _carPaintMats = {};
function getCarShared(){
  if (_carShared) return _carShared;
  var wheelGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.18, 10);
  var wGeos = [[-0.8,-0.55],[0.8,-0.55],[-0.8,0.55],[0.8,0.55]].map(function(p){
    return _bakePart(wheelGeo.clone(), p[0], 0.26, p[1], 1, 1, 1, Math.PI/2, 0, 0);
  });
  var lightGeo = new THREE.BoxGeometry(0.08, 0.14, 0.3);
  var headsGeo = _mergeParts([
    _bakePart(lightGeo.clone(), 1.17, 0.52, -0.34),
    _bakePart(lightGeo.clone(), 1.17, 0.52,  0.34)
  ]);
  var brakesGeo = _mergeParts([
    _bakePart(lightGeo.clone(), -1.17, 0.56, -0.34),
    _bakePart(lightGeo.clone(), -1.17, 0.56,  0.34)
  ]);
  _carShared = {
    bodyGeo: new THREE.BoxGeometry(2.3, 0.55, 1.1),
    cabGeo: new THREE.BoxGeometry(1.25, 0.5, 0.98),
    cabMat: new THREE.MeshStandardMaterial({ color: 0x1c2733, roughness: .15, metalness: .4 }),
    wheelGeo: wheelGeo,
    wheelsGeo: _mergeParts(wGeos),
    wheelMat: new THREE.MeshLambertMaterial({ color: 0x14161a }),
    darkMat: new THREE.MeshLambertMaterial({ color: 0x1b1e22 }),
    boxMat: new THREE.MeshStandardMaterial({ color: 0xe6eaee, roughness: .52, metalness: .18 }),
    lightGeo: lightGeo,
    headsGeo: headsGeo,
    brakesGeo: brakesGeo,
    indGeo: new THREE.BoxGeometry(0.08, 0.12, 0.16),
    headMat: new THREE.MeshBasicMaterial({ color: 0xffe9a8 })
  };
  return _carShared;
}
function getPickupShared(){
  if (_pickupShared) return _pickupShared;
  var cs = getCarShared();
  var wheelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.19, 10);
  var wGeos = [[-0.82,-0.59],[0.82,-0.59],[-0.82,0.59],[0.82,0.59]].map(function(p){
    return _bakePart(wheelGeo.clone(), p[0], 0.28, p[1], 1, 1, 1, Math.PI/2, 0, 0);
  });
  var lightGeo = cs.lightGeo;
  _pickupShared = {
    bodyGeo: _mergeParts([
      _bakePart(new THREE.BoxGeometry(2.45, 0.44, 1.18), 0, 0.44, 0),
      _bakePart(new THREE.BoxGeometry(0.86, 0.56, 1.08), 0.34, 0.94, 0),
      _bakePart(new THREE.BoxGeometry(1.14, 0.24, 0.11), -0.63, 0.78, -0.53),
      _bakePart(new THREE.BoxGeometry(1.14, 0.24, 0.11), -0.63, 0.78,  0.53),
      _bakePart(new THREE.BoxGeometry(0.11, 0.24, 1.18), -1.17, 0.78, 0)
    ]),
    glassGeo: new THREE.BoxGeometry(0.90, 0.30, 1.10),
    bedGeo: new THREE.BoxGeometry(1.04, 0.06, 0.96),
    wheelGeo: wheelGeo,
    wheelsGeo: _mergeParts(wGeos),
    lightGeo: lightGeo,
    indGeo: cs.indGeo,
    headsGeo: _mergeParts([
      _bakePart(lightGeo.clone(), 1.24, 0.50, -0.38),
      _bakePart(lightGeo.clone(), 1.24, 0.50,  0.38)
    ]),
    brakesGeo: _mergeParts([
      _bakePart(lightGeo.clone(), -1.24, 0.54, -0.38),
      _bakePart(lightGeo.clone(), -1.24, 0.54,  0.38)
    ])
  };
  return _pickupShared;
}
function getVanShared(){
  if (_vanShared) return _vanShared;
  var cs = getCarShared();
  var wheelGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.19, 10);
  var wGeos = [[-0.82,-0.59],[0.82,-0.59],[-0.82,0.59],[0.82,0.59]].map(function(p){
    return _bakePart(wheelGeo.clone(), p[0], 0.27, p[1], 1, 1, 1, Math.PI/2, 0, 0);
  });
  var lightGeo = cs.lightGeo;
  _vanShared = {
    bodyGeo: _mergeParts([
      _bakePart(new THREE.BoxGeometry(2.46, 0.56, 1.18), 0, 0.48, 0),
      _bakePart(new THREE.BoxGeometry(1.92, 0.54, 1.12), -0.22, 1.02, 0)
    ]),
    glassGeo: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.84, 0.34, 1.14), 0.56, 0.94, 0),
      _bakePart(new THREE.BoxGeometry(1.10, 0.26, 1.14), -0.45, 1.00, 0)
    ]),
    wheelGeo: wheelGeo,
    wheelsGeo: _mergeParts(wGeos),
    lightGeo: lightGeo,
    indGeo: cs.indGeo,
    headsGeo: _mergeParts([
      _bakePart(lightGeo.clone(), 1.24, 0.50, -0.38),
      _bakePart(lightGeo.clone(), 1.24, 0.50,  0.38)
    ]),
    brakesGeo: _mergeParts([
      _bakePart(lightGeo.clone(), -1.24, 0.56, -0.38),
      _bakePart(lightGeo.clone(), -1.24, 0.56,  0.38)
    ])
  };
  return _vanShared;
}
function getCarPaintMat(color){
  return _carPaintMats[color] || (_carPaintMats[color] = new THREE.MeshStandardMaterial({ color: color, roughness: .35, metalness: .6 }));
}
function makeCar(color){
  var cs = getCarShared();
  var grp = new THREE.Group();
  var paint = getCarPaintMat(color);
  var body = new THREE.Mesh(cs.bodyGeo, paint);
  body.position.y = 0.48; grp.add(body);
  var cab = new THREE.Mesh(cs.cabGeo, cs.cabMat);
  cab.position.set(-0.1, 0.95, 0); grp.add(cab);
  grp.add(new THREE.Mesh(cs.wheelsGeo, cs.wheelMat));
  var brakeMat = new THREE.MeshBasicMaterial({ color: 0x5a1210 });
  var indLMat = new THREE.MeshBasicMaterial({ color: 0x4a2c08 });
  var indRMat = new THREE.MeshBasicMaterial({ color: 0x4a2c08 });
  grp.add(new THREE.Mesh(cs.headsGeo, cs.headMat));
  grp.add(new THREE.Mesh(cs.brakesGeo, brakeMat));
  var iL = new THREE.Mesh(cs.indGeo, indLMat); iL.position.set(-1.17, 0.56, -0.52); grp.add(iL);
  var iR = new THREE.Mesh(cs.indGeo, indRMat); iR.position.set(-1.17, 0.56, 0.52); grp.add(iR);
  grp.userData.brakeMat = brakeMat; grp.userData.headMat = cs.headMat;
  grp.userData.indLMat = indLMat; grp.userData.indRMat = indRMat;
  return grp;
}
function makePickupMesh(color){
  var cs = getCarShared(), ps = getPickupShared();
  var grp = new THREE.Group();
  grp.add(new THREE.Mesh(ps.bodyGeo, getCarPaintMat(color)));
  var glass = new THREE.Mesh(ps.glassGeo, cs.cabMat); glass.position.set(0.34, 0.96, 0); grp.add(glass);
  var bed = new THREE.Mesh(ps.bedGeo, cs.darkMat); bed.position.set(-0.62, 0.68, 0); grp.add(bed);
  grp.add(new THREE.Mesh(ps.wheelsGeo, cs.wheelMat));
  var brakeMat = new THREE.MeshBasicMaterial({ color: 0x5a1210 });
  var indLMat = new THREE.MeshBasicMaterial({ color: 0x4a2c08 });
  var indRMat = new THREE.MeshBasicMaterial({ color: 0x4a2c08 });
  grp.add(new THREE.Mesh(ps.headsGeo, cs.headMat));
  grp.add(new THREE.Mesh(ps.brakesGeo, brakeMat));
  var iL = new THREE.Mesh(ps.indGeo, indLMat); iL.position.set(-1.24, 0.54, -0.54); grp.add(iL);
  var iR = new THREE.Mesh(ps.indGeo, indRMat); iR.position.set(-1.24, 0.54,  0.54); grp.add(iR);
  grp.userData.brakeMat = brakeMat; grp.userData.headMat = cs.headMat;
  grp.userData.indLMat = indLMat; grp.userData.indRMat = indRMat;
  return grp;
}
function makeVanMesh(color){
  var cs = getCarShared(), vs = getVanShared();
  var grp = new THREE.Group();
  grp.add(new THREE.Mesh(vs.bodyGeo, getCarPaintMat(color)));
  grp.add(new THREE.Mesh(vs.glassGeo, cs.cabMat));
  grp.add(new THREE.Mesh(vs.wheelsGeo, cs.wheelMat));
  var brakeMat = new THREE.MeshBasicMaterial({ color: 0x5a1210 });
  var indLMat = new THREE.MeshBasicMaterial({ color: 0x4a2c08 });
  var indRMat = new THREE.MeshBasicMaterial({ color: 0x4a2c08 });
  grp.add(new THREE.Mesh(vs.headsGeo, cs.headMat));
  grp.add(new THREE.Mesh(vs.brakesGeo, brakeMat));
  var iL = new THREE.Mesh(vs.indGeo, indLMat); iL.position.set(-1.24, 0.56, -0.54); grp.add(iL);
  var iR = new THREE.Mesh(vs.indGeo, indRMat); iR.position.set(-1.24, 0.56,  0.54); grp.add(iR);
  grp.userData.brakeMat = brakeMat; grp.userData.headMat = cs.headMat;
  grp.userData.indLMat = indLMat; grp.userData.indRMat = indRMat;
  return grp;
}
function makeSchoolBusMesh(){
  var cs = getCarShared();
  var grp = new THREE.Group();
  var yellowMat = new THREE.MeshStandardMaterial({ color: 0xe6a818, roughness: .42, metalness: .2 });
  var stripeMat = new THREE.MeshStandardMaterial({ color: 0x181a1d, roughness: .75 });
  var wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 10);
  var wGeos = [[-1.02,-0.64],[1.02,-0.64],[-1.02,0.64],[1.02,0.64]].map(function(p){
    return _bakePart(wheelGeo.clone(), p[0], 0.32, p[1], 1, 1, 1, Math.PI/2, 0, 0);
  });
  grp.add(new THREE.Mesh(_mergeParts(wGeos), cs.wheelMat));
  var body = new THREE.Mesh(_mergeParts([
    _bakePart(new THREE.BoxGeometry(2.65, 1.08, 1.24), -0.25, 0.90, 0),
    _bakePart(new THREE.BoxGeometry(0.68, 0.62, 1.16),  1.32, 0.66, 0)
  ]), yellowMat);
  body.castShadow = true; grp.add(body);
  var glass = new THREE.Mesh(_mergeParts([
    _bakePart(new THREE.BoxGeometry(2.42, 0.34, 1.26), -0.25, 1.18, 0),
    _bakePart(new THREE.BoxGeometry(0.08, 0.32, 1.08),  1.06, 1.18, 0)
  ]), cs.cabMat);
  grp.add(glass);
  var trim = new THREE.Mesh(_mergeParts([
    _bakePart(new THREE.BoxGeometry(2.68, 0.12, 1.27), -0.25, 0.72, 0),
    _bakePart(new THREE.BoxGeometry(0.16, 0.16, 1.24),  1.66, 0.36, 0),
    _bakePart(new THREE.BoxGeometry(0.16, 0.16, 1.24), -1.60, 0.36, 0)
  ]), stripeMat);
  grp.add(trim);
  var stopArm = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 8),
    new THREE.MeshStandardMaterial({ color: 0xd9261c, roughness: .5 }));
  stopArm.rotation.x = Math.PI / 2; stopArm.position.set(0.82, 0.96, -0.65); grp.add(stopArm);
  var headGeo = new THREE.BoxGeometry(0.08, 0.14, 0.24);
  grp.add(new THREE.Mesh(_mergeParts([
    _bakePart(headGeo.clone(), 1.66, 0.56, -0.40),
    _bakePart(headGeo.clone(), 1.66, 0.56,  0.40)
  ]), cs.headMat));
  return grp;
}
function makeFireEngineMesh(){
  var cs = getCarShared();
  var grp = new THREE.Group();
  var redMat = new THREE.MeshStandardMaterial({ color: 0xc8241b, roughness: .32, metalness: .35 });
  var metalMat = new THREE.MeshStandardMaterial({ color: 0xcfd6dd, roughness: .35, metalness: .65 });
  var wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 10);
  var wGeos = [[-1.02,-0.66],[0.96,-0.66],[-1.02,0.66],[0.96,0.66]].map(function(p){
    return _bakePart(wheelGeo.clone(), p[0], 0.32, p[1], 1, 1, 1, Math.PI/2, 0, 0);
  });
  grp.add(new THREE.Mesh(_mergeParts(wGeos), cs.wheelMat));
  var body = new THREE.Mesh(_mergeParts([
    _bakePart(new THREE.BoxGeometry(0.95, 1.06, 1.26),  0.95, 0.88, 0),
    _bakePart(new THREE.BoxGeometry(2.05, 0.94, 1.28), -0.58, 0.82, 0)
  ]), redMat);
  body.castShadow = true; grp.add(body);
  var shutter = new THREE.Mesh(_mergeParts([
    _bakePart(new THREE.BoxGeometry(1.48, 0.54, 1.30), -0.60, 0.78, 0),
    _bakePart(new THREE.BoxGeometry(0.16, 0.16, 1.26),  1.46, 0.38, 0),
    _bakePart(new THREE.BoxGeometry(2.35, 0.08, 0.42), -0.25, 1.36, 0)
  ]), metalMat);
  grp.add(shutter);
  var glass = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.36, 1.14), cs.cabMat);
  glass.position.set(1.40, 1.06, 0); grp.add(glass);
  var bar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.82),
    new THREE.MeshBasicMaterial({ color: 0xff3b2f }));
  bar.position.set(1.05, 1.46, 0); grp.add(bar);
  return grp;
}
function _makeRoadSignTex(text, fg, bg, w, h, fontSize){
  var c = document.createElement('canvas'); c.width = w || 256; c.height = h || 72;
  var g = c.getContext('2d');
  g.fillStyle = bg || '#1b3f82';
  g.fillRect(0, 0, c.width, c.height);
  g.font = '800 ' + (fontSize || 38) + 'px "Segoe UI", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = fg || '#ffffff';
  g.fillText(text, c.width * 0.5, c.height * 0.5);
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
function makeMailTruckMesh(){
  var cs = getCarShared();
  var grp = new THREE.Group();
  var whiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f3f5, roughness: .52 });
  var blueMat = new THREE.MeshStandardMaterial({ color: 0x244c94, roughness: .45 });
  var redMat = new THREE.MeshStandardMaterial({ color: 0xc92b24, roughness: .45 });
  var wheelGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.18, 10);
  var wGeos = [[-0.78,-0.55],[0.78,-0.55],[-0.78,0.55],[0.78,0.55]].map(function(p){
    return _bakePart(wheelGeo.clone(), p[0], 0.25, p[1], 1, 1, 1, Math.PI/2, 0, 0);
  });
  grp.add(new THREE.Mesh(_mergeParts(wGeos), cs.wheelMat));
  var body = new THREE.Mesh(_mergeParts([
    _bakePart(new THREE.BoxGeometry(1.75, 1.08, 1.14), -0.30, 0.82, 0),
    _bakePart(new THREE.BoxGeometry(0.62, 0.56, 1.10),  0.84, 0.56, 0),
    _bakePart(new THREE.BoxGeometry(0.42, 0.46, 1.08),  0.66, 1.06, 0)
  ]), whiteMat);
  body.castShadow = true; grp.add(body);
  var ws = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.36, 0.96), cs.cabMat);
  ws.position.set(0.92, 1.04, 0); ws.rotation.z = -0.35; grp.add(ws);
  grp.add(new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.12, 1.16), blueMat).translateY(0.68).translateX(-0.30));
  grp.add(new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.06, 1.16), redMat).translateY(0.58).translateX(-0.30));
  var mailBadgeTex = _makeRoadSignTex('US MAIL', '#ffffff', '#1b3f82', 256, 72, 38);
  var mailBadgeMat = new THREE.MeshBasicMaterial({ map: mailBadgeTex });
  var roofSign = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.06, 0.74), new THREE.MeshStandardMaterial({ color: 0x244c94, roughness: .45 }));
  roofSign.position.set(-0.28, 1.38, 0); grp.add(roofSign);
  var roofLbl = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.42), mailBadgeMat);
  roofLbl.rotation.x = -Math.PI / 2; roofLbl.position.set(-0.28, 1.415, 0); grp.add(roofLbl);
  var sideLblL = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.32), mailBadgeMat);
  sideLblL.rotation.y = Math.PI; sideLblL.position.set(-0.30, 1.02, -0.578); grp.add(sideLblL);
  var sideLblR = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.32), mailBadgeMat);
  sideLblR.position.set(-0.30, 1.02, 0.578); grp.add(sideLblR);
  var mailBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.12, 8),
    new THREE.MeshBasicMaterial({ color: 0xffb020 }));
  mailBeacon.position.set(0.42, 1.42, 0); grp.add(mailBeacon);
  var brakeMat = new THREE.MeshBasicMaterial({ color: 0x5a1210 });
  var indLMat = new THREE.MeshBasicMaterial({ color: 0x4a2c08 });
  var indRMat = new THREE.MeshBasicMaterial({ color: 0x4a2c08 });
  var lGeo = cs.lightGeo;
  grp.add(new THREE.Mesh(_mergeParts([
    _bakePart(lGeo.clone(), 1.16, 0.48, -0.34),
    _bakePart(lGeo.clone(), 1.16, 0.48,  0.34)
  ]), cs.headMat));
  grp.add(new THREE.Mesh(_mergeParts([
    _bakePart(lGeo.clone(), -1.18, 0.50, -0.34),
    _bakePart(lGeo.clone(), -1.18, 0.50,  0.34)
  ]), brakeMat));
  var iL = new THREE.Mesh(cs.indGeo, indLMat); iL.position.set(-1.18, 0.50, -0.48); grp.add(iL);
  var iR = new THREE.Mesh(cs.indGeo, indRMat); iR.position.set(-1.18, 0.50,  0.48); grp.add(iR);
  grp.userData.brakeMat = brakeMat; grp.userData.headMat = cs.headMat;
  grp.userData.indLMat = indLMat; grp.userData.indRMat = indRMat;
  return grp;
}
function makeGarbageTruckMesh(){
  var cs = getCarShared();
  var grp = new THREE.Group();
  var greenMat = new THREE.MeshStandardMaterial({ color: 0x2e6b43, roughness: .52 });
  var whiteMat = new THREE.MeshStandardMaterial({ color: 0xdde3e6, roughness: .48 });
  var wheelGeo = new THREE.CylinderGeometry(0.30, 0.30, 0.22, 10);
  var wGeos = [[-0.95,-0.64],[0.95,-0.64],[-0.95,0.64],[0.95,0.64]].map(function(p){
    return _bakePart(wheelGeo.clone(), p[0], 0.30, p[1], 1, 1, 1, Math.PI/2, 0, 0);
  });
  grp.add(new THREE.Mesh(_mergeParts(wGeos), cs.wheelMat));
  var cab = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.02, 1.24), whiteMat);
  cab.position.set(1.02, 0.84, 0); cab.castShadow = true; grp.add(cab);
  var ws = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.38, 1.12), cs.cabMat);
  ws.position.set(1.42, 1.04, 0); grp.add(ws);
  var compactor = new THREE.Mesh(_mergeParts([
    _bakePart(new THREE.BoxGeometry(1.88, 1.16, 1.28), -0.42, 0.94, 0),
    _bakePart(new THREE.BoxGeometry(0.45, 0.84, 1.20), -1.42, 0.78, 0)
  ]), greenMat);
  compactor.castShadow = true; grp.add(compactor);
  var liftArm = new THREE.Group();
  liftArm.position.set(0.32, 0.62, 0.66);
  var armBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.14), cs.darkMat);
  armBar.position.set(0, 0.28, 0.12); liftArm.add(armBar);
  var claw = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.24), cs.darkMat);
  claw.position.set(0, -0.04, 0.22); liftArm.add(claw);
  grp.add(liftArm);
  grp.userData.liftArm = liftArm;
  var beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 0.14, 8),
    new THREE.MeshBasicMaterial({ color: 0xffaa22 }));
  beacon.position.set(1.02, 1.42, 0); grp.add(beacon);
  var brakeMat = new THREE.MeshBasicMaterial({ color: 0x5a1210 });
  var indLMat = new THREE.MeshBasicMaterial({ color: 0x4a2c08 });
  var indRMat = new THREE.MeshBasicMaterial({ color: 0x4a2c08 });
  var lGeo = cs.lightGeo;
  grp.add(new THREE.Mesh(_mergeParts([
    _bakePart(lGeo.clone(), 1.45, 0.50, -0.40),
    _bakePart(lGeo.clone(), 1.45, 0.50,  0.40)
  ]), cs.headMat));
  grp.add(new THREE.Mesh(_mergeParts([
    _bakePart(lGeo.clone(), -1.65, 0.52, -0.42),
    _bakePart(lGeo.clone(), -1.65, 0.52,  0.42)
  ]), brakeMat));
  var iL = new THREE.Mesh(cs.indGeo, indLMat); iL.position.set(-1.65, 0.52, -0.56); grp.add(iL);
  var iR = new THREE.Mesh(cs.indGeo, indRMat); iR.position.set(-1.65, 0.52,  0.56); grp.add(iR);
  grp.userData.brakeMat = brakeMat; grp.userData.headMat = cs.headMat;
  grp.userData.indLMat = indLMat; grp.userData.indRMat = indRMat;
  return grp;
}
function makeTrafficVehicleMesh(kind, color){
  if (kind === 'pickup') return makePickupMesh(color);
  if (kind === 'van') return makeVanMesh(color);
  if (kind === 'mailtruck') return makeMailTruckMesh();
  if (kind === 'garbagetruck') return makeGarbageTruckMesh();
  if (kind === 'squad') return makeSquadCarMesh();
  return makeCar(color);
}
var _bikeShared = null;
function makeBikeMesh(col, scale){
  if (!_bikeShared){
    _bikeShared = {
      wheelGeo: new THREE.TorusGeometry(0.28, 0.045, 6, 12),
      tireMat: new THREE.MeshStandardMaterial({ color: 0x1b1d20, roughness: .85 }),
      metalMat: new THREE.MeshStandardMaterial({ color: 0xbac2c9, roughness: .4, metalness: .6 }),
      seatMat: new THREE.MeshStandardMaterial({ color: 0x231f1d, roughness: .8 })
    };
  }
  var grp = new THREE.Group();
  var sc = scale || 1;
  grp.scale.set(sc, sc, sc);
  var fMat = new THREE.MeshStandardMaterial({ color: col || 0xd6453a, roughness: .42, metalness: .35 });
  var rearW = new THREE.Mesh(_bikeShared.wheelGeo, _bikeShared.tireMat);
  rearW.position.set(0, 0.30, -0.42); rearW.rotation.y = Math.PI / 2; grp.add(rearW);
  var frontW = new THREE.Mesh(_bikeShared.wheelGeo, _bikeShared.tireMat);
  frontW.position.set(0, 0.30, 0.42); frontW.rotation.y = Math.PI / 2; grp.add(frontW);
  var frame = new THREE.Mesh(_mergeParts([
    _bakePart(new THREE.CylinderGeometry(0.024, 0.024, 0.56, 6), 0, 0.54, 0.02, 1, 1, 1, Math.PI / 2 - 0.15),
    _bakePart(new THREE.CylinderGeometry(0.024, 0.024, 0.44, 6), 0, 0.48, -0.14, 1, 1, 1, 0.25),
    _bakePart(new THREE.CylinderGeometry(0.024, 0.024, 0.54, 6), 0, 0.48, 0.34, 1, 1, 1, -0.26)
  ]), fMat);
  grp.add(frame);
  var bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.42, 6), _bikeShared.metalMat);
  bar.rotation.z = Math.PI / 2; bar.position.set(0, 0.78, 0.28); grp.add(bar);
  var seat = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.22), _bikeShared.seatMat);
  seat.position.set(0, 0.68, -0.18); grp.add(seat);
  grp.userData.wheels = [rearW, frontW];
  return grp;
}
var _dogGeos = null;
function makeDogMesh(furCol){
  if (!_dogGeos){
    _dogGeos = {
      body: new THREE.CapsuleGeometry(0.14, 0.36, 2, 6),
      head: new THREE.SphereGeometry(0.13, 7, 5),
      snout: new THREE.BoxGeometry(0.09, 0.08, 0.12),
      ear: new THREE.BoxGeometry(0.04, 0.11, 0.06),
      leg: new THREE.CylinderGeometry(0.036, 0.030, 0.24, 5),
      tail: new THREE.CylinderGeometry(0.025, 0.015, 0.22, 5),
      collar: new THREE.TorusGeometry(0.11, 0.022, 5, 10),
      collarMat: new THREE.MeshStandardMaterial({ color: 0xd9382c, roughness: .5 }),
      noseMat: new THREE.MeshBasicMaterial({ color: 0x161414 })
    };
  }
  var grp = new THREE.Group();
  var furMat = new THREE.MeshLambertMaterial({ color: furCol || 0xb8844c });
  var body = new THREE.Mesh(_dogGeos.body, furMat);
  body.rotation.x = Math.PI / 2; body.position.set(0, 0.32, 0); grp.add(body);
  var head = new THREE.Mesh(_dogGeos.head, furMat);
  head.position.set(0, 0.46, 0.28); grp.add(head);
  var snout = new THREE.Mesh(_dogGeos.snout, furMat);
  snout.position.set(0, 0.42, 0.39); grp.add(snout);
  var nose = new THREE.Mesh(new THREE.SphereGeometry(0.025, 5, 4), _dogGeos.noseMat);
  nose.position.set(0, 0.44, 0.45); grp.add(nose);
  [-1, 1].forEach(function(sd){
    var ear = new THREE.Mesh(_dogGeos.ear, furMat);
    ear.position.set(sd * 0.11, 0.47, 0.24); ear.rotation.z = sd * 0.25; grp.add(ear);
  });
  var collar = new THREE.Mesh(_dogGeos.collar, _dogGeos.collarMat);
  collar.position.set(0, 0.39, 0.20); collar.rotation.x = Math.PI * 0.35; grp.add(collar);
  var tailG = new THREE.Group();
  tailG.position.set(0, 0.36, -0.24);
  var tailM = new THREE.Mesh(_dogGeos.tail, furMat);
  tailM.position.set(0, 0.09, -0.06); tailM.rotation.x = -0.65; tailG.add(tailM);
  grp.add(tailG);
  function mkLeg(x, z){
    var lg = new THREE.Group(); lg.position.set(x, 0.24, z);
    var lm = new THREE.Mesh(_dogGeos.leg, furMat); lm.position.y = -0.12; lg.add(lm);
    grp.add(lg); return lg;
  }
  grp.userData.legFL = mkLeg(-0.08,  0.15);
  grp.userData.legFR = mkLeg( 0.08,  0.15);
  grp.userData.legBL = mkLeg(-0.08, -0.15);
  grp.userData.legBR = mkLeg( 0.08, -0.15);
  grp.userData.tail = tailG;
  return grp;
}
function makeBasketballMesh(){
  var grp = new THREE.Group();
  var ball = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8),
    new THREE.MeshLambertMaterial({ color: 0xe86c1f }));
  grp.add(ball);
  var seam = new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.008, 4, 14),
    new THREE.MeshBasicMaterial({ color: 0x1c140e }));
  grp.add(seam);
  return grp;
}

/* ---- Character builders (connected hierarchical joints: hips/knees/ankles, shoulders/elbows/wrists, neck/head) ---- */
function limb(w, h, d, mat){
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
}
function capsuleLimb(r, len, mat){
  return new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 2, 6), mat);
}
var camoTexCache = null;
function getCamoTexture(){
  if (camoTexCache) return camoTexCache;
  var c = document.createElement('canvas'); c.width = c.height = 128;
  var g = c.getContext('2d');
  g.fillStyle = '#4e5d38'; g.fillRect(0, 0, 128, 128);
  var patches = [
    ['#344224', 18, 20, 22, 13], ['#344224', 82, 16, 26, 14], ['#344224', 52, 74, 24, 15], ['#344224', 102, 92, 22, 14],
    ['#687849', 40, 26, 20, 11], ['#687849', 14, 72, 22, 12], ['#687849', 90, 56, 20, 11], ['#687849', 58, 112, 20, 12],
    ['#4a412d', 66, 44, 18, 11], ['#4a412d', 26, 104, 18, 10], ['#4a412d', 108, 22, 16, 10], ['#4a412d', 4, 44, 14, 10],
    ['#232b18', 30, 54, 12, 8],  ['#232b18', 78, 86, 14, 9],  ['#232b18', 112, 66, 12, 8], ['#232b18', 54, 8, 12, 8]
  ];
  for (var i = 0; i < patches.length; i++){
    var p = patches[i]; g.fillStyle = p[0];
    g.beginPath(); g.ellipse(p[1], p[2], p[3], p[4], (i * 0.7) % Math.PI, 0, Math.PI * 2); g.fill();
  }
  var t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2);
  if ('colorSpace' in t && THREE.SRGBColorSpace !== undefined) t.colorSpace = THREE.SRGBColorSpace;
  camoTexCache = t;
  return t;
}
/* Base articulated humanoid rig: every joint (hip, knee, ankle, shoulder, elbow, wrist, neck)
   is a parent/child Group bridged by an overlapping sphere so limbs never detach or float.
   Feet rest cleanly at y = 0. */
function _bakePart(geo, x, y, z, sx, sy, sz, rx, ry, rz){
  if (sx !== undefined && (sx !== 1 || sy !== 1 || sz !== 1)) geo.scale(sx, sy, sz);
  if (rx) geo.rotateX(rx);
  if (ry) geo.rotateY(ry);
  if (rz) geo.rotateZ(rz);
  if (x || y || z) geo.translate(x || 0, y || 0, z || 0);
  return geo;
}
function _mergeParts(geos){
  var m = THREE.BufferGeometryUtils ? THREE.BufferGeometryUtils.mergeGeometries(geos) : geos[0];
  if (THREE.BufferGeometryUtils){
    for (var i = 0; i < geos.length; i++) if (geos[i] !== m && geos[i].dispose) geos[i].dispose();
  }
  return m;
}
var _rigGeoCache = {};
var _rigDefaultMats = null;
function getRigDefaultMats(){
  if (_rigDefaultMats) return _rigDefaultMats;
  _rigDefaultMats = {
    shoeMat: new THREE.MeshLambertMaterial({ color: 0x1a1d21 }),
    beltMat: new THREE.MeshLambertMaterial({ color: 0x1b1815 }),
    eyeMat: new THREE.MeshBasicMaterial({ color: 0x171a1f })
  };
  return _rigDefaultMats;
}
function getRigGeos(wMul, armMul, legMul, noHeadMerge){
  var key = wMul + '|' + armMul + '|' + legMul + '|' + (noHeadMerge ? '1' : '0');
  if (_rigGeoCache[key]) return _rigGeoCache[key];
  var g = {};
  var pel = new THREE.SphereGeometry(0.185 * wMul, 7, 5);
  pel.scale(1.08, 0.72, 0.78);
  g.pelvis = pel;
  g.hipLimb = _mergeParts([
    new THREE.SphereGeometry(0.088 * legMul, 6, 4),
    _bakePart(new THREE.CapsuleGeometry(0.078 * legMul, 0.28, 2, 5), 0, -0.21, 0)
  ]);
  g.kneeLimb = _mergeParts([
    new THREE.SphereGeometry(0.070 * legMul, 6, 4),
    _bakePart(new THREE.CapsuleGeometry(0.064 * legMul, 0.28, 2, 5), 0, -0.20, 0)
  ]);
  g.ankleFoot = _mergeParts([
    new THREE.SphereGeometry(0.056 * legMul, 5, 4),
    _bakePart(new THREE.BoxGeometry(0.115 * legMul, 0.06, 0.22), 0, -0.03, 0.045)
  ]);
  g.sole = _bakePart(new THREE.BoxGeometry(0.12 * legMul, 0.018, 0.228), 0, -0.051, 0.045);
  g.torso = _mergeParts([
    _bakePart(new THREE.CapsuleGeometry(0.165 * wMul, 0.16, 2, 6), 0, 0.14, 0, 1.04, 1, 0.72),
    _bakePart(new THREE.CapsuleGeometry(0.195 * wMul, 0.22, 2, 6), 0, 0.36, 0, 1.12, 1, 0.74)
  ]);
  g.belt = _bakePart(new THREE.CylinderGeometry(0.175 * wMul, 0.18 * wMul, 0.055, 8), 0, 0.03, 0, 1.04, 1, 0.74);
  g.neck = _mergeParts([
    new THREE.SphereGeometry(0.075, 5, 4),
    _bakePart(new THREE.CylinderGeometry(0.062, 0.072, 0.15, 6), 0, 0.06, 0)
  ]);
  if (!noHeadMerge){
    g.head = _mergeParts([
      _bakePart(new THREE.SphereGeometry(0.155, 8, 6), 0, 0.045, 0, 0.95, 1.08, 0.98),
      _bakePart(new THREE.SphereGeometry(0.095, 6, 4), 0, -0.045, 0.035, 0.95, 0.75, 0.92),
      _bakePart(new THREE.BoxGeometry(0.026, 0.042, 0.036), 0, 0.035, 0.145),
      _bakePart(new THREE.SphereGeometry(0.032, 5, 4), -0.145, 0.04, -0.01, 0.45, 1.0, 0.75),
      _bakePart(new THREE.SphereGeometry(0.032, 5, 4),  0.145, 0.04, -0.01, 0.45, 1.0, 0.75)
    ]);
    g.headWithNeck = _mergeParts([
      _bakePart(g.neck.clone(), 0, -0.17, 0),
      g.head.clone()
    ]);
    g.eyes = _mergeParts([
      _bakePart(new THREE.SphereGeometry(0.021, 5, 4), -0.052, 0.06, 0.132),
      _bakePart(new THREE.SphereGeometry(0.021, 5, 4),  0.052, 0.06, 0.132)
    ]);
  }
  g.shArm = _mergeParts([
    new THREE.SphereGeometry(0.074 * armMul, 6, 4),
    _bakePart(new THREE.CapsuleGeometry(0.058 * armMul, 0.19, 2, 5), 0, -0.135, 0)
  ]);
  g.elArm = _mergeParts([
    new THREE.SphereGeometry(0.058 * armMul, 5, 4),
    _bakePart(new THREE.CapsuleGeometry(0.050 * armMul, 0.19, 2, 5), 0, -0.135, 0)
  ]);
  g.wristBall = new THREE.SphereGeometry(0.046 * armMul, 5, 4);
  g.elArmWithCuff = _mergeParts([
    g.elArm.clone(),
    _bakePart(g.wristBall.clone(), 0, -0.26, 0)
  ]);
  g.hand = _bakePart(new THREE.SphereGeometry(0.050 * armMul, 5, 4), 0, -0.045, 0.008, 0.85, 1.15, 0.95);
  _rigGeoCache[key] = g;
  return g;
}
function buildArticulatedRig(cfg){
  var grp = new THREE.Group();
  var inner = new THREE.Group();
  var sc = cfg.scale || 1;
  inner.scale.set(sc, sc, sc);
  grp.add(inner); grp.userData.inner = inner;

  var wMul = cfg.wMul || 1;
  var armMul = cfg.armMul || 1;
  var legMul = cfg.legMul || 1;
  var torsoTilt = cfg.torsoTilt || 0;
  var neckTilt = cfg.neckTilt || 0;
  var defs = getRigDefaultMats();

  var upperMat = cfg.upperMat;
  var sleeveMat = cfg.sleeveMat || upperMat;
  var legMat = cfg.legMat;
  var skinMat = cfg.skinMat;
  var handMat = cfg.handMat || skinMat;
  var shoeMat = cfg.shoeMat || defs.shoeMat;
  var soleMat = cfg.soleMat || null;
  var beltMat = cfg.beltMat || defs.beltMat;
  var eyeMat = cfg.eyeMat || defs.eyeMat;
  var g = getRigGeos(wMul, armMul, legMul, !!cfg.noHeadMerge);

  var HIPY = 0.90;
  var hips = new THREE.Group(); hips.position.y = HIPY; inner.add(hips);
  hips.add(new THREE.Mesh(g.pelvis, legMat));

  // Legs: hip -> knee -> flat foot at y = 0 (merge ankle directly into knee unless keepAnklePivot)
  function makeLeg(side){
    var hip = new THREE.Group(); hip.position.set(0.115 * wMul * side, -0.02, 0); hips.add(hip);
    hip.add(new THREE.Mesh(g.hipLimb, legMat));
    var knee = new THREE.Group(); knee.position.set(0, -0.42, 0); hip.add(knee);
    knee.add(new THREE.Mesh(g.kneeLimb, legMat));
    var footMesh = new THREE.Mesh(g.ankleFoot, shoeMat);
    if (cfg.keepAnklePivot){
      var ankle = new THREE.Group(); ankle.position.set(0, -0.40, 0); knee.add(ankle);
      ankle.add(footMesh);
      if (soleMat) ankle.add(new THREE.Mesh(g.sole, soleMat));
      return { hip: hip, knee: knee, ankle: ankle };
    } else {
      footMesh.position.set(0, -0.40, 0); knee.add(footMesh);
      if (soleMat){
        var soleMesh = new THREE.Mesh(g.sole, soleMat);
        soleMesh.position.set(0, -0.40, 0); knee.add(soleMesh);
      }
      return { hip: hip, knee: knee, ankle: null };
    }
  }
  var legL = makeLeg(-1), legR = makeLeg(1);

  // Torso (anchored into pelvis)
  var torso = new THREE.Group(); torso.position.set(0, 0.04, 0); torso.rotation.x = torsoTilt; hips.add(torso);
  var chest = new THREE.Mesh(g.torso, upperMat);
  torso.add(chest);
  if (cfg.belt !== false) torso.add(new THREE.Mesh(g.belt, beltMat));

  // Neck + Head (merged into 1 mesh when head is merged & neckTilt is 0)
  var mergeHeadNeck = !cfg.noHeadMerge && neckTilt === 0;
  var neck = new THREE.Group(); neck.position.set(0, 0.56, 0.01); neck.rotation.x = neckTilt; torso.add(neck);
  if (!mergeHeadNeck) neck.add(new THREE.Mesh(g.neck, skinMat));

  var headG = new THREE.Group(); headG.position.set(0, 0.17, 0.01); neck.add(headG);
  if (cfg.noHeadMerge){
    var headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.155, 10, 8), skinMat);
    headSphere.position.y = 0.045; headSphere.scale.set(0.95, 1.08, 0.98); headG.add(headSphere);
    var jaw = new THREE.Mesh(new THREE.SphereGeometry(0.095, 7, 5), skinMat);
    jaw.position.set(0, -0.045, 0.035); jaw.scale.set(0.95, 0.75, 0.92); headG.add(jaw);
    var nose = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.042, 0.036), skinMat);
    nose.position.set(0, 0.035, 0.145); headG.add(nose);
    [-1, 1].forEach(function(sd){
      var ear = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 5), skinMat);
      ear.position.set(sd * 0.145, 0.04, -0.01); ear.scale.set(0.45, 1.0, 0.75); headG.add(ear);
      var eye = new THREE.Mesh(new THREE.SphereGeometry(0.021, 6, 5), eyeMat);
      eye.position.set(sd * 0.052, 0.06, 0.132); headG.add(eye);
    });
  } else {
    var headMesh = new THREE.Mesh(mergeHeadNeck ? g.headWithNeck : g.head, skinMat);
    headG.add(headMesh);
    headG.add(new THREE.Mesh(g.eyes, eyeMat));
  }

  // Arms: shoulder -> elbow -> wrist -> hand (merge cuff into elArm when cuffMat === sleeveMat)
  var cuffMat = cfg.cuffMat || sleeveMat;
  var mergeCuff = (cuffMat === sleeveMat);
  function makeArm(side){
    var sh = new THREE.Group(); sh.position.set((0.235 * wMul + 0.02 * armMul) * side, 0.48, 0); torso.add(sh);
    sh.add(new THREE.Mesh(g.shArm, sleeveMat));
    var el = new THREE.Group(); el.position.set(0, -0.27, 0); sh.add(el);
    el.add(new THREE.Mesh(mergeCuff ? g.elArmWithCuff : g.elArm, sleeveMat));
    var wrist = new THREE.Group(); wrist.position.set(0, -0.26, 0); el.add(wrist);
    if (!mergeCuff) wrist.add(new THREE.Mesh(g.wristBall, cuffMat));
    var hand = new THREE.Mesh(g.hand, handMat);
    wrist.add(hand);
    return { sh: sh, el: el, wrist: wrist, hand: hand };
  }
  var armL = makeArm(-1), armR = makeArm(1);

  grp.userData.parts = { armL: armL.sh, armR: armR.sh, legL: legL.hip, legR: legR.hip, head: headG, torso: torso };
  grp.userData.upper = torso; grp.userData.hipsG = hips; grp.userData.hipY = HIPY;
  grp.userData.baseTorsoX = torsoTilt;
  grp.userData.baseElbowL = cfg.baseElbowL || -0.18;
  grp.userData.baseElbowR = cfg.baseElbowR || -0.18;
  armL.el.rotation.x = grp.userData.baseElbowL;
  armR.el.rotation.x = grp.userData.baseElbowR;
  grp.userData.sub = {
    elbowL: armL.el, elbowR: armR.el, wristL: armL.wrist, wristR: armR.wrist,
    kneeL: legL.knee, kneeR: legR.knee, ankleL: legL.ankle, ankleR: legR.ankle, neck: neck
  };
  grp.userData._rig = { hips: hips, torso: torso, chest: chest, waist: chest, neck: neck, headG: headG, armL: armL, armR: armR, legL: legL, legR: legR };
  return grp;
}

/* ============================================================
   PATIENT ZERO — Approved Turnaround Model:
   Commanding ~13% larger scale, plain dark GRAY suit (no
   patterns or extra gear/armor), rolled-up sleeves, V-neck
   chest opening, folded collar, messy dark hair, half-face
   mask with glowing green eyes, darkened infected flesh on
   exposed skin, and pulsating green veins on arms/hands,
   V-neck chest, neck, and brighter back-of-neck veins.
   ============================================================ */
var _pzMats = null, _pzGeos = null;
function makeNeutralCharcoalSuitMat(hex, roughness, metalness){
  var mat = new THREE.MeshStandardMaterial({ color: hex, roughness: roughness, metalness: metalness });
  mat.customProgramCacheKey = function(){ return 'pz_neutral_charcoal_v1'; };
  mat.onBeforeCompile = function(shader){
    if (shader.fragmentShader.indexOf('#include <opaque_fragment>') !== -1){
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        'float _pzLuma = dot( outgoingLight, vec3( 0.2126, 0.7152, 0.0722 ) );\n' +
        'outgoingLight = mix( outgoingLight, vec3( _pzLuma ), 0.95 );\n' +
        '#include <opaque_fragment>'
      );
    }
  };
  return mat;
}
function getPatientZeroAssets(){
  if (_pzMats && _pzGeos) return { m: _pzMats, g: _pzGeos };
  _pzMats = {
    suitMat: makeNeutralCharcoalSuitMat(0x2f3338, 0.80, 0.04),
    suitTrimMat: makeNeutralCharcoalSuitMat(0x23262b, 0.86, 0.05),
    bootMat: new THREE.MeshStandardMaterial({ color: 0x2d323a, roughness: 0.72, metalness: 0.08 }),
    soleMat: new THREE.MeshStandardMaterial({ color: 0x525863, roughness: 0.82 }),
    skinMat: new THREE.MeshStandardMaterial({ color: 0x5b6150, roughness: 0.66, metalness: 0.02 }),
    browMat: new THREE.MeshStandardMaterial({ color: 0x363b30, roughness: 0.75 }),
    maskMat: new THREE.MeshStandardMaterial({ color: 0x2c313a, roughness: 0.56, metalness: 0.12 }),
    maskTrimMat: new THREE.MeshStandardMaterial({ color: 0x454c59, roughness: 0.50, metalness: 0.16 }),
    hairMat: new THREE.MeshStandardMaterial({ color: 0x191b20, roughness: 0.86 }),
    eyeMat: new THREE.MeshBasicMaterial({ color: 0x6dff8c }),
    veinMat: new THREE.MeshStandardMaterial({ color: 0x34f560, roughness: 0.24, emissive: 0x22e34d, emissiveIntensity: 1.55 }),
    backNeckVeinMat: new THREE.MeshStandardMaterial({ color: 0x8cff9f, roughness: 0.18, emissive: 0x52ff78, emissiveIntensity: 2.30 })
  };

  var g = {};

  // Torso V-neck infected chest skin + framing suit lapels + low folded collar (exposes back of neck)
  var vShape = new THREE.Shape();
  vShape.moveTo(-0.116, 0.552);
  vShape.lineTo(0.116, 0.552);
  vShape.lineTo(0.0, 0.305);
  vShape.closePath();
  var vGeo = new THREE.ExtrudeGeometry(vShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2
  });
  vGeo.rotateX(-0.045);
  vGeo.translate(0, 0, 0.146);
  g.vNeckSkin = vGeo;

  g.torsoTrim = _mergeParts([
    // Left & right V-neck collar lapels
    _bakePart(new THREE.BoxGeometry(0.044, 0.265, 0.042), -0.068, 0.435, 0.153, 1, 1, 1, -0.045, 0, 0.42),
    _bakePart(new THREE.BoxGeometry(0.044, 0.265, 0.042),  0.068, 0.435, 0.153, 1, 1, 1, -0.045, 0, -0.42),
    // Low folded-down suit collar around neck base (dips down at back so nape is clear)
    _bakePart(new THREE.TorusGeometry(0.138, 0.038, 6, 12), 0, 0.525, -0.006, 1.05, 1.0, 0.92, Math.PI / 2 + 0.22),
    // Plain belt buckle (clean utility suit, no pouches/armor)
    _bakePart(new THREE.BoxGeometry(0.072, 0.052, 0.026), 0, 0.03, 0.152)
  ]);

  // V-neck chest veins (glowing green, flush on V-neck skin)
  g.chestVein = _mergeParts([
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.0, 0.335, 0.172), V3(-0.012, 0.42, 0.170), V3(-0.045, 0.525, 0.164)]), 5, 0.010, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.005, 0.355, 0.172), V3(0.022, 0.44, 0.169), V3(0.058, 0.530, 0.164)]), 5, 0.0095, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.010, 0.435, 0.170), V3(0.016, 0.485, 0.167), V3(0.004, 0.542, 0.163)]), 5, 0.0085, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.045, 0.485, 0.166), V3(-0.082, 0.530, 0.162)]), 4, 0.008, 4, false)
  ]);

  // Muscular infected neck + front/side veins + brighter back-of-neck veins
  g.neckSkin = _bakePart(new THREE.CylinderGeometry(0.073, 0.085, 0.175, 8), 0, 0.068, 0);
  g.neckFrontVein = _mergeParts([
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.052, -0.01, 0.055), V3(-0.066, 0.055, 0.042), V3(-0.058, 0.125, 0.028)]), 5, 0.0095, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.050, -0.01, 0.055), V3(0.065, 0.055, 0.042), V3(0.056, 0.125, 0.028)]), 5, 0.0095, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.022, 0.005, 0.076), V3(-0.036, 0.068, 0.068)]), 4, 0.008, 4, false)
  ]);
  g.neckBackVein = _mergeParts([
    // Central spinal/nape trunk + bilateral branches (brighter material)
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.0, -0.022, -0.084), V3(0.004, 0.055, -0.080), V3(-0.002, 0.132, -0.077)]), 5, 0.0135, 5, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.008, 0.010, -0.082), V3(-0.042, 0.068, -0.068), V3(-0.060, 0.122, -0.048)]), 5, 0.0105, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.008, 0.012, -0.082), V3(0.044, 0.070, -0.067), V3(0.062, 0.124, -0.046)]), 5, 0.0105, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.028, 0.050, -0.074), V3(-0.018, 0.118, -0.074)]), 4, 0.009, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.028, 0.052, -0.074), V3(0.020, 0.118, -0.074)]), 4, 0.009, 4, false)
  ]);

  // Head: fierce brows, half-face mask + straps, messy dark hair (leaving back of neck clear)
  g.brows = _mergeParts([
    _bakePart(new THREE.BoxGeometry(0.050, 0.016, 0.022), -0.052, 0.092, 0.140, 1, 1, 1, 0, 0, 0.18),
    _bakePart(new THREE.BoxGeometry(0.050, 0.016, 0.022),  0.052, 0.092, 0.140, 1, 1, 1, 0, 0, -0.18)
  ]);
  g.maskBody = _mergeParts([
    // Wrap-around lower-face shell covering mouth, cheeks, jaw (clears eyes above)
    _bakePart(new THREE.CylinderGeometry(0.144, 0.120, 0.126, 10, 1, false, -Math.PI * 0.44, Math.PI * 0.88), 0, -0.034, 0.028),
    // Solid front nose/chin shell so skin never pokes through
    _bakePart(new THREE.SphereGeometry(0.108, 8, 6), 0, -0.034, 0.064, 0.96, 0.92, 0.88),
    // Contoured nose bridge piece
    _bakePart(new THREE.BoxGeometry(0.048, 0.044, 0.050), 0, 0.022, 0.136, 1, 1, 1, -0.35, 0, 0)
  ]);
  g.maskTrim = _mergeParts([
    // Nose bridge / center ridge & upper edge rim
    _bakePart(new THREE.BoxGeometry(0.016, 0.092, 0.020), 0, -0.018, 0.158),
    _bakePart(new THREE.BoxGeometry(0.122, 0.013, 0.026), 0, 0.026, 0.144, 1, 1, 1, 0.15, 0, 0),
    // Slim wrap-around side straps hugging behind ears
    _bakePart(new THREE.BoxGeometry(0.014, 0.022, 0.14), -0.144, 0.012, -0.025, 1, 1, 1, 0, 0.15, 0),
    _bakePart(new THREE.BoxGeometry(0.014, 0.022, 0.14),  0.144, 0.012, -0.025, 1, 1, 1, 0, -0.15, 0),
    _bakePart(new THREE.BoxGeometry(0.24, 0.022, 0.016), 0, 0.012, -0.142)
  ]);
  g.hair = _mergeParts([
    // Upper crown hair dome
    _bakePart(new THREE.SphereGeometry(0.163, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), 0, 0.068, -0.012, 1.0, 1.02, 1.02, -0.14),
    // Upper-back hair volume (stops cleanly above nape so back-of-neck veins remain fully exposed)
    _bakePart(new THREE.SphereGeometry(0.146, 8, 6), 0, 0.058, -0.052, 0.98, 0.80, 0.82),
    // Side temple hair sweeps
    _bakePart(new THREE.BoxGeometry(0.040, 0.088, 0.105), -0.138, 0.095, 0.015, 1, 1, 1, -0.12, 0, 0.10),
    _bakePart(new THREE.BoxGeometry(0.040, 0.088, 0.105),  0.138, 0.095, 0.015, 1, 1, 1, -0.12, 0, -0.10),
    // Messy parted bangs sweeping over forehead (matching turnaround)
    _bakePart(new THREE.ConeGeometry(0.036, 0.105, 5), -0.065, 0.140, 0.125, 1, 1, 0.6, 0.88, 0, 0.35),
    _bakePart(new THREE.ConeGeometry(0.034, 0.100, 5),  0.060, 0.142, 0.125, 1, 1, 0.6, 0.88, 0, -0.32),
    _bakePart(new THREE.ConeGeometry(0.028, 0.088, 5), -0.018, 0.132, 0.136, 1, 1, 0.6, 1.02, 0, 0.22),
    _bakePart(new THREE.ConeGeometry(0.026, 0.082, 5),  0.022, 0.134, 0.134, 1, 1, 0.6, 1.02, 0, -0.24)
  ]);

  // Rolled-up sleeve cuffs + exposed infected forearms + forearm/hand veins (left & right)
  g.rolledCuff = _mergeParts([
    _bakePart(new THREE.TorusGeometry(0.068, 0.024, 6, 10), 0, -0.020, 0, 1, 1, 1, Math.PI / 2),
    _bakePart(new THREE.CylinderGeometry(0.072, 0.074, 0.042, 8), 0, -0.005, 0)
  ]);
  g.forearmSkin = _mergeParts([
    new THREE.SphereGeometry(0.064, 6, 5),
    _bakePart(new THREE.CylinderGeometry(0.060, 0.049, 0.255, 7), 0, -0.130, 0)
  ]);
  g.handSkin = _mergeParts([
    new THREE.SphereGeometry(0.050, 6, 5),
    _bakePart(new THREE.SphereGeometry(0.058, 7, 5), 0, -0.052, 0.008, 0.88, 1.24, 1.02)
  ]);
  g.bootCuff = _bakePart(new THREE.CylinderGeometry(0.072, 0.074, 0.085, 8), 0, -0.355, 0);

  g.forearmVeins = [];
  g.handVeins = [];
  [-1, 1].forEach(function(side, idx){
    g.forearmVeins[idx] = _mergeParts([
      // Outer arm vein
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(side * 0.057, -0.036, 0.008), V3(side * 0.056, -0.135, 0.014), V3(side * 0.048, -0.254, 0.006)]), 5, 0.0095, 4, false),
      // Front forearm branching vein
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(side * 0.018, -0.042, 0.055), V3(side * 0.024, -0.145, 0.052), V3(side * 0.016, -0.250, 0.045)]), 5, 0.009, 4, false),
      // Rear-outer forearm vein (clearly visible from 3rd-person follow cam)
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(side * 0.044, -0.045, -0.038), V3(side * 0.044, -0.145, -0.036), V3(side * 0.036, -0.248, -0.030)]), 5, 0.009, 4, false),
      // Cross-branch
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(side * 0.054, -0.115, 0.012), V3(side * 0.024, -0.175, 0.048)]), 4, 0.0075, 4, false)
    ]);
    g.handVeins[idx] = _mergeParts([
      // Outer/dorsal hand veins extending down onto fingers
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(side * 0.046, 0.002, 0.005), V3(side * 0.049, -0.050, 0.016), V3(side * 0.038, -0.098, 0.022)]), 4, 0.0085, 4, false),
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(side * 0.032, -0.010, -0.028), V3(side * 0.040, -0.055, -0.022), V3(side * 0.032, -0.094, -0.010)]), 4, 0.008, 4, false),
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(side * 0.014, -0.012, 0.044), V3(side * 0.022, -0.062, 0.050), V3(side * 0.016, -0.098, 0.038)]), 4, 0.008, 4, false)
    ]);
  });

  _pzGeos = g;
  return { m: _pzMats, g: _pzGeos };
}

function makePatientZeroMesh(){
  var a = getPatientZeroAssets(), m = a.m, g = a.g;

  var grp = buildArticulatedRig({
    scale: 1.00, /* Aaron 2026-12-23: everyone same height */
    wMul: 1.12,
    armMul: 1.12,
    legMul: 1.08,
    torsoTilt: 0.04,
    neckTilt: 0,
    baseElbowL: -0.24,
    baseElbowR: -0.24,
    upperMat: m.suitMat,
    sleeveMat: m.suitMat,
    cuffMat: m.skinMat,
    legMat: m.suitMat,
    skinMat: m.skinMat,
    handMat: m.skinMat,
    shoeMat: m.bootMat,
    soleMat: m.soleMat,
    beltMat: m.suitTrimMat,
    eyeMat: m.eyeMat,
    belt: true,
    noHeadMerge: true
  });

  var rig = grp.userData._rig;
  var torso = rig.torso, neck = rig.neck, headG = rig.headG;
  if (rig.chest) rig.chest.castShadow = true;

  // Torso: V-neck infected chest opening, suit lapels & low folded collar, chest veins
  torso.add(new THREE.Mesh(g.vNeckSkin, m.skinMat));
  torso.add(new THREE.Mesh(g.torsoTrim, m.suitTrimMat));
  torso.add(new THREE.Mesh(g.chestVein, m.veinMat));

  // Neck: muscular infected neck + front/side veins + brighter back-of-neck veins
  neck.add(new THREE.Mesh(g.neckSkin, m.skinMat));
  neck.add(new THREE.Mesh(g.neckFrontVein, m.veinMat));
  neck.add(new THREE.Mesh(g.neckBackVein, m.backNeckVeinMat));

  // Head: adjust eyes slightly larger/proud for clear glow above mask, add brows, mask, messy dark hair
  for (var hci = 0; hci < headG.children.length; hci++){
    var ch = headG.children[hci];
    if (ch.material === m.eyeMat){
      ch.scale.set(1.18, 1.12, 1.18);
      ch.position.z = 0.138;
    }
  }
  headG.add(new THREE.Mesh(g.brows, m.browMat));
  headG.add(new THREE.Mesh(g.maskBody, m.maskMat));
  headG.add(new THREE.Mesh(g.maskTrim, m.maskTrimMat));
  var hairMesh = new THREE.Mesh(g.hair, m.hairMat);
  hairMesh.castShadow = true;
  headG.add(hairMesh);

  // Arms: replace full-length forearm sleeve with rolled-up sleeve cuff + exposed infected veined forearms & hands
  [rig.armL, rig.armR].forEach(function(arm, idx){
    if (arm.el.children.length > 0) arm.el.remove(arm.el.children[0]);
    arm.el.add(new THREE.Mesh(g.rolledCuff, m.suitTrimMat));
    arm.el.add(new THREE.Mesh(g.forearmSkin, m.skinMat));
    arm.el.add(new THREE.Mesh(g.forearmVeins[idx], m.veinMat));

    while (arm.wrist.children.length > 0) arm.wrist.remove(arm.wrist.children[0]);
    arm.wrist.add(new THREE.Mesh(g.handSkin, m.skinMat));
    arm.wrist.add(new THREE.Mesh(g.handVeins[idx], m.veinMat));
  });

  // Boots: smooth cuff connecting dark charcoal boots into plain dark gray pants
  rig.legL.knee.add(new THREE.Mesh(g.bootCuff, m.bootMat));
  rig.legR.knee.add(new THREE.Mesh(g.bootCuff, m.bootMat));

  grp.userData.veinMat = m.veinMat;
  grp.userData.backNeckVeinMat = m.backNeckVeinMat;
  return grp;
}

/* ============================================================
   NPC & STANDARD ZOMBIE MODELS — all rebuilt in the detailed
   model-viewer style with 100% connected articulated limbs.
   ============================================================ */
var _civCommonMats = null, _civColMats = {}, _civGeos = null;
function getCivAssets(jacketColor){
  var col = jacketColor || 0xd9a441;
  if (!_civCommonMats){
    var hairPalette = [0x261c15, 0x4b3321, 0x1a1a1d, 0x6a492c, 0x38281d];
    _civCommonMats = {
      shirtMat: new THREE.MeshLambertMaterial({ color: 0xe8e5dc }),
      jeansMat: new THREE.MeshLambertMaterial({ color: 0x314a6a }),
      skinMat: new THREE.MeshLambertMaterial({ color: 0xe8b98a }),
      shoeMat: new THREE.MeshLambertMaterial({ color: 0x25282e }),
      soleMat: new THREE.MeshLambertMaterial({ color: 0xdedbd2 }),
      hairs: hairPalette.map(function(hc){ return new THREE.MeshLambertMaterial({ color: hc }); })
    };
  }
  if (!_civGeos){
    _civGeos = {
      tee: _bakePart(new THREE.BoxGeometry(0.11, 0.34, 0.03), 0, 0.31, 0.13),
      trim: _mergeParts([
        _bakePart(new THREE.BoxGeometry(0.055, 0.28, 0.036), -0.075, 0.34, 0.128, 1, 1, 1, 0, 0, -0.08),
        _bakePart(new THREE.BoxGeometry(0.055, 0.28, 0.036),  0.075, 0.34, 0.128, 1, 1, 1, 0, 0,  0.08),
        _bakePart(new THREE.TorusGeometry(0.10, 0.026, 6, 12), 0, 0.52, 0.015, 1, 1, 1, Math.PI / 2 - 0.15)
      ]),
      hair: _mergeParts([
        _bakePart(new THREE.SphereGeometry(0.16, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.56), 0, 0.064, -0.01, 1, 1, 1, -0.16),
        _bakePart(new THREE.SphereGeometry(0.145, 7, 5), 0, 0.04, -0.045, 0.95, 0.92, 0.8)
      ])
    };
  }
  var cm = _civColMats[col];
  if (!cm){
    var jMat = new THREE.MeshLambertMaterial({ color: col });
    var tMat = new THREE.MeshLambertMaterial({ color: col });
    tMat.color.multiplyScalar(0.76);
    cm = _civColMats[col] = {
      jacketMat: jMat,
      jacketTrim: tMat,
      hairMat: _civCommonMats.hairs[Math.abs(col) % _civCommonMats.hairs.length]
    };
  }
  return { c: _civCommonMats, m: cm, g: _civGeos };
}
function makeCivilianMesh(jacketColor){
  var a = getCivAssets(jacketColor), c = a.c, m = a.m, g = a.g;
  var grp = buildArticulatedRig({
    scale: 1.0,
    wMul: 0.98,
    armMul: 0.96,
    legMul: 0.98,
    upperMat: m.jacketMat,
    sleeveMat: m.jacketMat,
    legMat: c.jeansMat,
    skinMat: c.skinMat,
    handMat: c.skinMat,
    shoeMat: c.shoeMat
  });
  var rig = grp.userData._rig;
  rig.torso.add(new THREE.Mesh(g.tee, c.shirtMat));
  rig.torso.add(new THREE.Mesh(g.trim, m.jacketTrim));
  rig.headG.add(new THREE.Mesh(g.hair, m.hairMat));
  return grp;
}
function makeKidMesh(jacketColor){
  var a = getCivAssets(jacketColor), c = a.c, m = a.m, g = a.g;
  var grp = buildArticulatedRig({
    scale: 0.74,
    wMul: 0.90,
    armMul: 0.88,
    legMul: 0.90,
    upperMat: m.jacketMat,
    sleeveMat: m.jacketMat,
    legMat: c.jeansMat,
    skinMat: c.skinMat,
    handMat: c.skinMat,
    shoeMat: c.shoeMat
  });
  var rig = grp.userData._rig;
  rig.torso.add(new THREE.Mesh(g.tee, c.shirtMat));
  rig.headG.add(new THREE.Mesh(g.hair, m.hairMat));
  return grp;
}
function attachCrossingGuardGear(grp){
  var rig = grp && grp.userData && grp.userData._rig;
  if (!rig) return;
  var vestMat = new THREE.MeshStandardMaterial({ color: 0xd9ff1f, roughness: .5, emissive: 0x445500, emissiveIntensity: .25 });
  var vest = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.36, 0.29), vestMat);
  vest.position.set(0, 0.31, 0); rig.torso.add(vest);
  var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.86, 6),
    new THREE.MeshStandardMaterial({ color: 0xc8ccd2, roughness: .5 }));
  pole.position.set(0, 0.16, 0.08);
  var sign = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.03, 8),
    new THREE.MeshStandardMaterial({ color: 0xd9261c, roughness: .5 }));
  sign.rotation.x = Math.PI / 2; sign.position.set(0, 0.62, 0.08);
  var signWrap = new THREE.Group();
  signWrap.add(pole); signWrap.add(sign);
  rig.armR.wrist.add(signWrap);
  grp.userData.propAttachments = (grp.userData.propAttachments || []).concat([vest, signWrap]);
}
function attachFishingRod(grp){
  var rig = grp && grp.userData && grp.userData._rig;
  if (!rig) return;
  var rodGrp = new THREE.Group();
  var rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.018, 1.55, 5),
    new THREE.MeshStandardMaterial({ color: 0x6b4728, roughness: .7 }));
  rod.position.set(0, 0.58, 0.56); rod.rotation.x = 0.78;
  rodGrp.add(rod);
  var line = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.95, 4),
    new THREE.MeshBasicMaterial({ color: 0xd9e6f2 }));
  line.position.set(0, 0.62, 1.12);
  rodGrp.add(line);
  rig.armR.wrist.add(rodGrp);
  grp.userData.propAttachments = (grp.userData.propAttachments || []).concat([rodGrp]);
}
function attachMailSatchel(grp){
  var rig = grp && grp.userData && grp.userData._rig;
  if (!rig) return;
  var blueMat = new THREE.MeshStandardMaterial({ color: 0x2a5496, roughness: .7 });
  var bag = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.26),
    new THREE.MeshStandardMaterial({ color: 0xdde3eb, roughness: .75 }));
  bag.position.set(-0.22, 0.04, 0); rig.torso.add(bag);
  var cap = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.16, 0.09, 10), blueMat);
  cap.position.set(0, 0.15, 0); rig.headG.add(cap);
  grp.userData.propAttachments = (grp.userData.propAttachments || []).concat([bag, cap]);
}

var _polMats = null, _polGeos = null;
function getPoliceAssets(){
  if (_polMats && _polGeos) return { m: _polMats, g: _polGeos };
  _polMats = {
    navyShirt: new THREE.MeshStandardMaterial({ color: 0x1d2e54, roughness: .72 }),
    navyPants: new THREE.MeshStandardMaterial({ color: 0x131e38, roughness: .82 }),
    capMat: new THREE.MeshStandardMaterial({ color: 0x142244, roughness: .68 }),
    visorMat: new THREE.MeshStandardMaterial({ color: 0x0d1016, roughness: .28, metalness: .25 }),
    badgeMat: new THREE.MeshStandardMaterial({ color: 0xffd94d, roughness: .25, metalness: .72, emissive: 0x73580c, emissiveIntensity: .35 }),
    skinMat: new THREE.MeshStandardMaterial({ color: 0xe8b98a, roughness: .6 }),
    bootMat: new THREE.MeshStandardMaterial({ color: 0x121418, roughness: .52 }),
    beltMat: new THREE.MeshStandardMaterial({ color: 0x111317, roughness: .55 }),
    gunMat: new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: .35, metalness: .65 })
  };
  _polGeos = {
    collar: _bakePart(new THREE.TorusGeometry(0.105, 0.025, 6, 10), 0, 0.52, 0.015, 1, 1, 1, Math.PI / 2 - 0.15),
    tie: _bakePart(new THREE.BoxGeometry(0.042, 0.24, 0.022), 0, 0.37, 0.14),
    badgeBuckle: _mergeParts([
      _bakePart(new THREE.CylinderGeometry(0.036, 0.030, 0.016, 6), -0.085, 0.40, 0.145, 1, 1, 1, Math.PI / 2),
      _bakePart(new THREE.BoxGeometry(0.06, 0.052, 0.025), 0, 0.03, 0.142)
    ]),
    holster: _bakePart(new THREE.BoxGeometry(0.05, 0.12, 0.075), 0.195, -0.02, 0.01),
    capCrown: _bakePart(new THREE.CylinderGeometry(0.175, 0.162, 0.095, 10), 0, 0.155, -0.005),
    capVisorBand: _mergeParts([
      _bakePart(new THREE.CylinderGeometry(0.164, 0.164, 0.034, 10), 0, 0.115, -0.005),
      _bakePart(new THREE.CylinderGeometry(0.165, 0.165, 0.018, 10, 1, false, -Math.PI * 0.38, Math.PI * 0.76), 0, 0.10, 0.055, 1, 1, 1, 0.2)
    ]),
    capBadge: _bakePart(new THREE.BoxGeometry(0.042, 0.042, 0.018), 0, 0.16, 0.168),
    gunSlide: _bakePart(new THREE.BoxGeometry(0.045, 0.055, 0.24), 0, -0.02, 0.11),
    gunGrip: _bakePart(new THREE.BoxGeometry(0.04, 0.10, 0.052), 0, -0.065, 0.02, 1, 1, 1, 0.25)
  };
  return { m: _polMats, g: _polGeos };
}
function makePoliceMesh(){
  var a = getPoliceAssets(), m = a.m, g = a.g;
  var grp = buildArticulatedRig({
    scale: 1.00, /* Aaron 2026-12-23: everyone same height */
    wMul: 1.04,
    armMul: 1.02,
    legMul: 1.02,
    baseElbowL: -0.25,
    baseElbowR: -0.82,
    upperMat: m.navyShirt,
    sleeveMat: m.navyShirt,
    legMat: m.navyPants,
    skinMat: m.skinMat,
    handMat: m.skinMat,
    shoeMat: m.bootMat,
    beltMat: m.beltMat
  });
  var rig = grp.userData._rig;
  rig.torso.add(new THREE.Mesh(g.collar, m.navyPants));
  rig.torso.add(new THREE.Mesh(g.tie, m.visorMat));
  rig.torso.add(new THREE.Mesh(g.badgeBuckle, m.badgeMat));
  rig.torso.add(new THREE.Mesh(g.holster, m.beltMat));
  rig.headG.add(new THREE.Mesh(g.capCrown, m.capMat));
  rig.headG.add(new THREE.Mesh(g.capVisorBand, m.visorMat));
  rig.headG.add(new THREE.Mesh(g.capBadge, m.badgeMat));
  /* Signed-off MP officer: black tactical vest, large white MP front+back */
  var vest=new THREE.Mesh(new THREE.BoxGeometry(0.40,0.36,0.32),m.visorMat); vest.position.set(0,0.32,0); rig.torso.add(vest);
  var mpMat=new THREE.MeshBasicMaterial({color:0xffffff});
  [0.165,-0.165].forEach(function(zz){[-0.09,0.09].forEach(function(xx){var bar=new THREE.Mesh(new THREE.BoxGeometry(0.035,0.16,0.012),mpMat);bar.position.set(xx,0.34,zz);rig.torso.add(bar);});
   var diag=new THREE.Mesh(new THREE.BoxGeometry(0.03,0.14,0.012),mpMat);diag.position.set(-0.045,0.34,zz);diag.rotation.z=0.6;rig.torso.add(diag);
   var diag2=diag.clone();diag2.position.x=0.0;diag2.rotation.z=-0.6;rig.torso.add(diag2);
   var pbar=new THREE.Mesh(new THREE.BoxGeometry(0.09,0.035,0.012),mpMat);pbar.position.set(0.09,0.40,zz);rig.torso.add(pbar);});
  var gunGrp = new THREE.Group();
  gunGrp.add(new THREE.Mesh(g.gunSlide, m.gunMat));
  gunGrp.add(new THREE.Mesh(g.gunGrip, m.visorMat));
  gunGrp.scale.set(1.7,1.7,1.7); gunGrp.position.set(0,-0.02,0.05); gunGrp.rotation.x=1.55; /* counter wrist pitch: barrel horizontal forward, not up */ gunGrp.visible=false;
  rig.armR.wrist.add(gunGrp);
  grp.userData.parts.gun = gunGrp;
  return grp;
}

var _milMats = null, _milGeos = null;
function getMilitaryAssets(){
  if (_milMats && _milGeos) return { m: _milMats, g: _milGeos };
  var camoTex = getCamoTexture();
  _milMats = {
    camoMat: new THREE.MeshStandardMaterial({ color: 0x8ea06e, roughness: .82, map: camoTex }),
    vestMat: new THREE.MeshStandardMaterial({ color: 0x353f29, roughness: .75 }),
    pouchMat: new THREE.MeshStandardMaterial({ color: 0x28301e, roughness: .8 }),
    helmetMat: new THREE.MeshStandardMaterial({ color: 0x414d2f, roughness: .64, map: camoTex }),
    skinMat: new THREE.MeshStandardMaterial({ color: 0xd9a878, roughness: .62 }),
    gloveMat: new THREE.MeshStandardMaterial({ color: 0x262b1f, roughness: .82 }),
    bootMat: new THREE.MeshStandardMaterial({ color: 0x1c1d18, roughness: .75 }),
    gunMat: new THREE.MeshStandardMaterial({ color: 0x1a1c1e, roughness: .38, metalness: .62 }),
    faceSkinMat: new THREE.MeshStandardMaterial({ color: 0xe3baa0, roughness: .72 }),
    faceBlackMat: new THREE.MeshStandardMaterial({ color: 0x101114, roughness: .65 }),
    eyeWhiteMat: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    mouthMat: new THREE.MeshStandardMaterial({ color: 0x261712, roughness: .75 }),
    bootBrownMat: new THREE.MeshStandardMaterial({ color: 0x2c2017, roughness: .48 }),
    oliveTrimMat: new THREE.MeshStandardMaterial({ color: 0x3b412c, roughness: .84 }),
    beltWebMat: new THREE.MeshStandardMaterial({ color: 0x2f2a22, roughness: .82 }),
    buckleMat: new THREE.MeshStandardMaterial({ color: 0x33373b, roughness: .32, metalness: .82 }),
    slingMat: new THREE.MeshStandardMaterial({ color: 0x22251d, roughness: .86 }),
    flashMat: new THREE.MeshBasicMaterial({ color: 0xffc845, transparent: true, opacity: .95 })
  };
  _milGeos = {
    vest: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.39, 0.34, 0.295), 0, 0.32, 0),
      _bakePart(new THREE.BoxGeometry(0.075, 0.14, 0.25), -0.11, 0.48, 0),
      _bakePart(new THREE.BoxGeometry(0.075, 0.14, 0.25),  0.11, 0.48, 0)
    ]),
    pouches: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.072, 0.11, 0.045), -0.10, 0.21, 0.16),
      _bakePart(new THREE.BoxGeometry(0.072, 0.11, 0.045),  0,    0.21, 0.16),
      _bakePart(new THREE.BoxGeometry(0.072, 0.11, 0.045),  0.10, 0.21, 0.16),
      _bakePart(new THREE.BoxGeometry(0.28, 0.26, 0.08),    0,    0.34, -0.17)
    ]),
    helm: _bakePart(new THREE.SphereGeometry(0.185, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), 0, 0.068, -0.008, 1, 1, 1, -0.12),
    helmBand: _bakePart(new THREE.TorusGeometry(0.176, 0.016, 5, 12), 0, 0.088, -0.006, 1, 1, 1, Math.PI / 2 - 0.12),
    rifleBody: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.052, 0.075, 0.44), 0, -0.015, 0.18),
      _bakePart(new THREE.CylinderGeometry(0.014, 0.016, 0.26, 6), 0, -0.005, 0.50, 1, 1, 1, Math.PI / 2)
    ]),
    rifleMag: _bakePart(new THREE.BoxGeometry(0.036, 0.11, 0.055), 0, -0.085, 0.24, 1, 1, 1, 0.22),
    collar: _bakePart(new THREE.TorusGeometry(0.105, 0.026, 6, 14), 0, 0.55, 0.01, 1, 1, 1, Math.PI/2),
    chestPockets: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.11, 0.12, 0.022), -0.105, 0.36, 0.145),
      _bakePart(new THREE.BoxGeometry(0.11, 0.12, 0.022),  0.105, 0.36, 0.145)]),
    pocketFlaps: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.115, 0.032, 0.026), -0.105, 0.425, 0.148),
      _bakePart(new THREE.BoxGeometry(0.115, 0.032, 0.026),  0.105, 0.425, 0.148)]),
    buckle: _bakePart(new THREE.BoxGeometry(0.08, 0.06, 0.028), 0, 0.03, 0.145),
    hipPouches: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.07, 0.11, 0.09), -0.21, -0.02, 0),
      _bakePart(new THREE.BoxGeometry(0.07, 0.11, 0.09),  0.21, -0.02, 0)]),
    cargoPocket: new THREE.BoxGeometry(0.03, 0.16, 0.13),
    brows: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.055, 0.016, 0.018), -0.055, 0.108, 0.132),
      _bakePart(new THREE.BoxGeometry(0.055, 0.016, 0.018),  0.055, 0.108, 0.132)]),
    eyeWhites: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.052, 0.032, 0.016), -0.055, 0.062, 0.134),
      _bakePart(new THREE.BoxGeometry(0.052, 0.032, 0.016),  0.055, 0.062, 0.134)]),
    pupils: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.018, 0.018, 0.01), -0.055, 0.062, 0.145),
      _bakePart(new THREE.BoxGeometry(0.018, 0.018, 0.01),  0.055, 0.062, 0.145)]),
    mouth: _bakePart(new THREE.BoxGeometry(0.045, 0.009, 0.016), 0, -0.038, 0.126),
    sideburns: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.016, 0.09, 0.04), -0.144, 0.07, 0.03),
      _bakePart(new THREE.BoxGeometry(0.016, 0.09, 0.04),  0.144, 0.07, 0.03)]),
    capCrown: _bakePart(new THREE.CylinderGeometry(0.163, 0.168, 0.11, 16), 0, 0.175, 0, 0.95, 1, 1.04),
    capBand: _bakePart(new THREE.CylinderGeometry(0.17, 0.17, 0.032, 16), 0, 0.13, 0, 0.95, 1, 1.04),
    capVisor: _bakePart(new THREE.BoxGeometry(0.24, 0.018, 0.15), 0, 0.12, 0.19, 1, 1, 1, 0.12),
    sling: _bakePart(new THREE.BoxGeometry(0.045, 0.52, 0.016), 0, 0.30, 0.165, 1, 1, 1, 0, 0, 0.65),
    mp6Body: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.055, 0.085, 0.46), 0, 0, 0.16),
      _bakePart(new THREE.CylinderGeometry(0.015, 0.017, 0.30, 6), 0, 0.012, 0.52, 1, 1, 1, Math.PI/2),
      _bakePart(new THREE.BoxGeometry(0.045, 0.07, 0.20), 0, -0.01, -0.16),
      _bakePart(new THREE.BoxGeometry(0.04, 0.10, 0.05), 0, -0.08, 0.02, 1, 1, 1, 0.3),
      _bakePart(new THREE.BoxGeometry(0.02, 0.06, 0.03), 0, 0.07, 0.30),
      _bakePart(new THREE.BoxGeometry(0.05, 0.05, 0.16), 0, 0.055, 0.10)]),
    mp6Mag: _bakePart(new THREE.BoxGeometry(0.04, 0.15, 0.06), 0, -0.11, 0.24, 1, 1, 1, 0.25),
    flash: _bakePart(new THREE.ConeGeometry(0.07, 0.22, 6), 0, 0, 0, 1, 1, 1, Math.PI/2)
  };
  return { m: _milMats, g: _milGeos };
}
/* Signed-off regular soldier (Dec 20 2026, Aaron sign-off) ported intact:
   full camo jacket/pants/patrol cap, rounded face (thick brows, white eyes,
   nose, mouth, sideburns), MP6 on back while walking, MP6 in hands +
   muzzle flash in attack/shooting. Source: assets/zone3/regular-soldier/
   (createSoldier.ts/createMP6Rifle.ts). Replaces old helmet/vest soldier
   in Zone 1 City + Zone 2 Residential; military conversions only, pop 150. */
function makeMilitaryMesh(customScale, sergeant){
  var a = getMilitaryAssets(), m = a.m, g = a.g;
  var grp = buildArticulatedRig({
    scale: customScale || 1.00, /* Aaron 2026-12-23: soldier civilian size */
    wMul: 1.04, armMul: 1.0, legMul: 1.04,
    baseElbowL: -0.18, baseElbowR: -0.18,
    upperMat: m.camoMat, sleeveMat: m.camoMat, legMat: m.camoMat,
    skinMat: m.faceSkinMat, handMat: m.faceSkinMat,
    shoeMat: m.bootBrownMat, beltMat: m.beltWebMat, eyeMat: m.faceBlackMat
  });
  var rig = grp.userData._rig;
  /* jacket details: collar, chest pockets+flaps, buckle, hip pouches */
  rig.torso.add(new THREE.Mesh(g.collar, m.camoMat));
  rig.torso.add(new THREE.Mesh(g.chestPockets, m.camoMat));
  rig.torso.add(new THREE.Mesh(g.pocketFlaps, m.oliveTrimMat));
  rig.torso.add(new THREE.Mesh(g.buckle, m.buckleMat));
  rig.hips.add(new THREE.Mesh(g.hipPouches, m.oliveTrimMat));
  [-1,1].forEach(function(sd){
    var cargo = new THREE.Mesh(g.cargoPocket, m.camoMat);
    cargo.position.set(sd*0.105,-0.22,0); (sd<0?rig.legL:rig.legR).hip.add(cargo);
  });
  /* rounded face: brows, white eyes+pupils, mouth, sideburns (nose/ears in rig) */
  rig.headG.add(new THREE.Mesh(g.brows, m.faceBlackMat));
  rig.headG.add(new THREE.Mesh(g.eyeWhites, m.eyeWhiteMat));
  rig.headG.add(new THREE.Mesh(g.pupils, m.faceBlackMat));
  rig.headG.add(new THREE.Mesh(g.mouth, m.mouthMat));
  rig.headG.add(new THREE.Mesh(g.sideburns, m.faceBlackMat));
  /* camo patrol cap (not helmet) */
  if (sergeant){ /* signed-off Sergeant: black beret + gold chevrons */
    var beret=new THREE.Mesh(new THREE.CylinderGeometry(0.19,0.17,0.07,14),m.faceBlackMat);
    beret.position.set(0.03,0.195,0); beret.rotation.z=-0.18; rig.headG.add(beret);
    var gold=new THREE.MeshBasicMaterial({color:0xffc845});
    [-1,1].forEach(function(sd){for(var ci=0;ci<3;ci++){var ch=new THREE.Mesh(new THREE.BoxGeometry(0.02,0.035,0.09),gold);
      ch.position.set(sd*0.30,0.42-ci*0.055,0.02); ch.rotation.x=0.5; rig.torso.add(ch);}});
  } else {
  rig.headG.add(new THREE.Mesh(g.capCrown, m.camoMat));
  rig.headG.add(new THREE.Mesh(g.capBand, m.oliveTrimMat));
  rig.headG.add(new THREE.Mesh(g.capVisor, m.camoMat));
  }
  /* MP6 builder: receiver/barrel/stock/sight + mag */
  function makeMP6(){
    var gun = new THREE.Group();
    gun.add(new THREE.Mesh(g.mp6Body, m.gunMat));
    gun.add(new THREE.Mesh(g.mp6Mag, m.pouchMat));
    return gun;
  }
  /* walking: MP6 diagonal on back + sling strap across chest */
  var gunBack = makeMP6();
  gunBack.position.set(0.14, 0.38, -0.30);
  gunBack.rotation.set(0.9, 0, 0.55); /* muzzle down at hip, stock over shoulder */ gunBack.scale.set(1.35,1.35,1.35);
  rig.torso.add(gunBack);
  var sling = new THREE.Mesh(g.sling, m.slingMat);
  rig.torso.add(sling);
  /* attack: MP6 in hands, muzzle flash */
  var gunHands = makeMP6();
  gunHands.position.set(-0.02, -0.03, 0.10); gunHands.scale.set(1.3,1.3,1.3); gunHands.rotation.x=1.6; /* counter wrist pitch: MP6 horizontal forward */
  var flash = new THREE.Mesh(g.flash, m.flashMat);
  flash.position.set(0, 0.01, 0.72); flash.visible = false;
  gunHands.add(flash);
  gunHands.visible = false;
  rig.armR.wrist.add(gunHands);
  grp.userData.parts.gun = gunHands;
  grp.userData.soldier = { gunBack: gunBack, gunHands: gunHands, sling: sling, flash: flash };
  return grp;
}

var _gunnerMergedGeos = null;
function makeJeepGunnerMesh(){
  var a = getMilitaryAssets(), m = a.m, rg = getRigGeos(1.08, 1.06, 1.06, false), defs = getRigDefaultMats();
  if (!_gunnerMergedGeos){
    _gunnerMergedGeos = {
      camo: _mergeParts([
        _bakePart(rg.pelvis.clone(), 0, 0.90, 0),
        _bakePart(rg.torso.clone(), 0, 0.94, 0),
        _bakePart(rg.shArm.clone(), -0.275, 1.42, 0, 1, 1, 1, -0.75, 0, 0),
        _bakePart(rg.shArm.clone(),  0.275, 1.42, 0, 1, 1, 1, -0.75, 0, 0),
        _bakePart(rg.elArm.clone(), -0.275, 1.22, 0.18, 1, 1, 1, -1.1, 0, 0),
        _bakePart(rg.elArm.clone(),  0.275, 1.22, 0.18, 1, 1, 1, -1.1, 0, 0)
      ]),
      vest: _bakePart(a.g.vest.clone(), 0, 0.94, 0),
      pouch: _mergeParts([
        _bakePart(rg.belt.clone(), 0, 0.94, 0),
        _bakePart(a.g.pouches.clone(), 0, 0.94, 0),
        _bakePart(a.g.helmBand.clone(), 0, 1.67, 0.02)
      ]),
      skin: _mergeParts([
        _bakePart(rg.neck.clone(), 0, 1.50, 0.01),
        _bakePart(rg.head.clone(), 0, 1.67, 0.02)
      ]),
      helm: _bakePart(a.g.helm.clone(), 0, 1.67, 0.02),
      glove: _mergeParts([
        _bakePart(rg.hand.clone(), -0.275, 1.12, 0.42),
        _bakePart(rg.hand.clone(),  0.275, 1.12, 0.42)
      ]),
      eye: _bakePart(rg.eyes.clone(), 0, 1.67, 0.02)
    };
  }
  var grp = new THREE.Group();
  grp.scale.set(1.00, 1.00, 1.00) /* Aaron 2026-12-23: gunner human height */;
  grp.add(new THREE.Mesh(_gunnerMergedGeos.camo, m.camoMat));
  grp.add(new THREE.Mesh(_gunnerMergedGeos.vest, m.vestMat));
  grp.add(new THREE.Mesh(_gunnerMergedGeos.pouch, m.pouchMat));
  grp.add(new THREE.Mesh(_gunnerMergedGeos.skin, m.skinMat));
  grp.add(new THREE.Mesh(_gunnerMergedGeos.helm, m.helmetMat));
  grp.add(new THREE.Mesh(_gunnerMergedGeos.glove, m.gloveMat));
  grp.add(new THREE.Mesh(_gunnerMergedGeos.eye, defs.eyeMat));
  return grp;
}

var _swatMats = null, _swatGeos = null;
function getSwatAssets(){
  if (_swatMats && _swatGeos) return { m: _swatMats, g: _swatGeos };
  _swatMats = {
    tacticalTop: new THREE.MeshStandardMaterial({ color: 0x242830, roughness: .82 }),
    tacticalPants: new THREE.MeshStandardMaterial({ color: 0x171a20, roughness: .88 }),
    vestMat: new THREE.MeshStandardMaterial({ color: 0x111317, roughness: .72 }),
    plateMat: new THREE.MeshStandardMaterial({ color: 0x303642, roughness: .68 }),
    helmetMat: new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: .60 }),
    visorMat: new THREE.MeshStandardMaterial({ color: 0x222c38, roughness: .22, metalness: .35 }),
    badgeMat: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: .45 }),
    skinMat: new THREE.MeshStandardMaterial({ color: 0xd9aa7d, roughness: .62 }),
    gloveMat: new THREE.MeshStandardMaterial({ color: 0x121418, roughness: .8 }),
    bootMat: new THREE.MeshStandardMaterial({ color: 0x101215, roughness: .65 }),
    gunMat: new THREE.MeshStandardMaterial({ color: 0x181b20, roughness: .32, metalness: .70 })
  };
  _swatGeos = {
    vest: _bakePart(new THREE.BoxGeometry(0.41, 0.35, 0.31), 0, 0.32, 0),
    plates: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.28, 0.25, 0.045), 0, 0.34, 0.145),
      _bakePart(new THREE.BoxGeometry(0.28, 0.26, 0.045), 0, 0.34, -0.145),
      _bakePart(new THREE.BoxGeometry(0.10, 0.08, 0.22), -0.18, 0.49, 0),
      _bakePart(new THREE.BoxGeometry(0.10, 0.08, 0.22),  0.18, 0.49, 0),
      _bakePart(new THREE.BoxGeometry(0.068, 0.10, 0.045), -0.10, 0.19, 0.165),
      _bakePart(new THREE.BoxGeometry(0.068, 0.10, 0.045),  0,    0.19, 0.165),
      _bakePart(new THREE.BoxGeometry(0.068, 0.10, 0.045),  0.10, 0.19, 0.165)
    ]),
    patch: _bakePart(new THREE.BoxGeometry(0.14, 0.042, 0.018), 0, 0.40, 0.168),
    kneePad: _bakePart(new THREE.BoxGeometry(0.13, 0.11, 0.05), 0, 0, 0.062),
    helm: _bakePart(new THREE.SphereGeometry(0.190, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), 0, 0.064, -0.01, 1, 1, 1, -0.14),
    goggles: _bakePart(new THREE.BoxGeometry(0.18, 0.054, 0.055), 0, 0.062, 0.145),
    ears: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.04, 0.09, 0.08), -0.17, 0.055, -0.01),
      _bakePart(new THREE.BoxGeometry(0.04, 0.09, 0.08),  0.17, 0.055, -0.01)
    ]),
    smgBody: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.052, 0.082, 0.25), 0, -0.015, 0.12),
      _bakePart(new THREE.CylinderGeometry(0.016, 0.018, 0.16, 8), 0, -0.006, 0.31, 1, 1, 1, Math.PI / 2)
    ]),
    smgMag: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.044, 0.055, 0.09), 0, -0.045, 0.21),
      _bakePart(new THREE.BoxGeometry(0.032, 0.17, 0.044), 0, -0.12, 0.06, 1, 1, 1, 0.08)
    ])
  };
  return { m: _swatMats, g: _swatGeos };
}
function makeSwatMesh(){
  var a = getSwatAssets(), m = a.m, g = a.g;
  var grp = buildArticulatedRig({
    scale: 1.00, /* Aaron 2026-12-23: everyone same height */
    wMul: 1.06,
    armMul: 1.04,
    legMul: 1.04,
    baseElbowL: -0.45,
    baseElbowR: -0.90,
    upperMat: m.tacticalTop,
    sleeveMat: m.tacticalTop,
    legMat: m.tacticalPants,
    skinMat: m.skinMat,
    handMat: m.gloveMat,
    shoeMat: m.bootMat,
    belt: false
  });
  var rig = grp.userData._rig;
  rig.torso.add(new THREE.Mesh(g.vest, m.vestMat));
  rig.torso.add(new THREE.Mesh(g.plates, m.plateMat));
  rig.torso.add(new THREE.Mesh(g.patch, m.badgeMat));
  rig.legL.knee.add(new THREE.Mesh(g.kneePad, m.vestMat));
  rig.legR.knee.add(new THREE.Mesh(g.kneePad, m.vestMat));
  rig.headG.add(new THREE.Mesh(g.helm, m.helmetMat));
  rig.headG.add(new THREE.Mesh(g.goggles, m.visorMat));
  rig.headG.add(new THREE.Mesh(g.ears, m.plateMat));
  var smg = new THREE.Group();
  smg.add(new THREE.Mesh(g.smgBody, m.gunMat));
  smg.add(new THREE.Mesh(g.smgMag, m.plateMat));
  smg.rotation.x=1.55; smg.visible=false; rig.armR.wrist.add(smg);
  grp.userData.parts.gun = smg;
  return grp;
}

var _stdZomMats = null;
function makeStandardZombieMesh(){
  if (!_stdZomMats){
    _stdZomMats = {
      shirtMat: new THREE.MeshLambertMaterial({ color: 0x56774b }),
      pantsMat: new THREE.MeshLambertMaterial({ color: 0x374932 }),
      skinMat: new THREE.MeshLambertMaterial({ color: 0x7ba868 }),
      shoeMat: new THREE.MeshLambertMaterial({ color: 0x222921 }),
      eyeMat: new THREE.MeshBasicMaterial({ color: 0xd8ffd0 })
    };
  }
  var grp = buildArticulatedRig({
    scale: 1.0,
    wMul: 0.96,
    armMul: 0.94,
    legMul: 0.96,
    torsoTilt: 0.10,
    baseElbowL: -0.52,
    baseElbowR: -0.52,
    upperMat: _stdZomMats.shirtMat,
    sleeveMat: _stdZomMats.shirtMat,
    legMat: _stdZomMats.pantsMat,
    skinMat: _stdZomMats.skinMat,
    handMat: _stdZomMats.skinMat,
    shoeMat: _stdZomMats.shoeMat,
    eyeMat: _stdZomMats.eyeMat
  });
  return grp;
}

function makePerson(opts){
  opts = opts || {};
  if (opts.hood) return makePatientZeroMesh();
  if (opts.cap) return makePoliceMesh();
  if (opts.helmet) return makeMilitaryMesh(opts.scale);
  if (opts.eyes) return makeStandardZombieMesh();
  return makeCivilianMesh(opts.body);
}
/* ---- Part helpers for the two viewer-approved mutation models ---- */
function partSph(r, mat, x, y, z, sx, sy, sz, parent){
  var m = new THREE.Mesh(new THREE.SphereGeometry(r, 9, 7), mat);
  m.position.set(x, y, z); m.scale.set(sx || 1, sy || 1, sz || 1);
  if (parent) parent.add(m);
  return m;
}
function partCone(r, h, mat, x, y, z, parent){
  var m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), mat);
  m.position.set(x, y, z);
  if (parent) parent.add(m);
  return m;
}
function partTube(pts, r, mat, parent){
  var m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, r, 5, false), mat);
  if (parent) parent.add(m);
  return m;
}
function V3(x, y, z){ return new THREE.Vector3(x, y, z); }
var _crackTexCache = null;
function makeCrackTexture(){
  if (_crackTexCache) return _crackTexCache;
  var c = document.createElement('canvas'); c.width = c.height = 256;
  var g = c.getContext('2d');
  g.strokeStyle = 'rgba(14,9,6,0.92)'; g.lineCap = 'round';
  for (var i = 0; i < 9; i++){
    var a = (i / 9) * Math.PI * 2 + 0.3, x = 128, y = 128, len = 62 + ((i * 37) % 42);
    g.lineWidth = 4; g.beginPath(); g.moveTo(x, y);
    for (var s = 1; s <= 3; s++){
      x += Math.cos(a + (s - 2) * 0.16) * len * 0.36;
      y += Math.sin(a + (s - 2) * 0.16) * len * 0.36;
      g.lineTo(x, y); g.lineWidth = Math.max(1, 4 - s * 1.2);
    }
    g.stroke();
  }
  _crackTexCache = new THREE.CanvasTexture(c);
  return _crackTexCache;
}
/* ============================================================
   INFECTOR — merged static per-bone geometry + shared materials
   ============================================================ */
var _infMats = null, _infGeos = null;
function getInfectorAssets(){
  if (_infMats && _infGeos) return { m: _infMats, g: _infGeos };
  _infMats = {
    skin: new THREE.MeshStandardMaterial({ color: 0x626f4a, roughness: .62 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x39442f, roughness: .74 }),
    muscle: new THREE.MeshStandardMaterial({ color: 0x7e2f27, roughness: .52 }),
    bone: new THREE.MeshStandardMaterial({ color: 0xd9d2ba, roughness: .82 }),
    claw: new THREE.MeshStandardMaterial({ color: 0x2b2620, roughness: .28, metalness: .35 }),
    sac: new THREE.MeshStandardMaterial({ color: 0x7ed321, roughness: .32, emissive: 0x46b814, emissiveIntensity: .85 }),
    eye: new THREE.MeshBasicMaterial({ color: 0xff2a1a })
  };
  var g = { legSkin: [], legDark: [], legClaw: [], armSkin: [], armDark: [], armBone: [], armClaw: [] };
  [-1, 1].forEach(function(side, idx){
    g.legSkin[idx] = _mergeParts([
      new THREE.SphereGeometry(0.11, 7, 5),
      _bakePart(new THREE.CylinderGeometry(0.085, 0.105, 0.5, 6), 0, -0.25, 0),
      _bakePart(new THREE.SphereGeometry(0.085, 6, 5), 0.01 * side, -0.49, 0.005),
      _bakePart(new THREE.SphereGeometry(0.07, 6, 5), 0.02 * side, -0.97, 0.07, 1.05, 0.5, 1.7)
    ]);
    g.legDark[idx] = _mergeParts([
      _bakePart(new THREE.CylinderGeometry(0.055, 0.07, 0.44, 6), 0.02 * side, -0.72, 0.01),
      _bakePart(new THREE.SphereGeometry(0.065, 6, 4), 0.02 * side, -0.94, 0.015)
    ]);
    var lc = [];
    for (var ci = 0; ci < 3; ci++) lc.push(_bakePart(new THREE.ConeGeometry(0.022, 0.24, 4), -0.045 + ci * 0.045, -1.0, 0.2, 1, 1, 1, Math.PI / 2 + 0.3));
    g.legClaw[idx] = _mergeParts(lc);

    g.armSkin[idx] = _mergeParts([
      new THREE.SphereGeometry(0.095, 6, 5),
      _bakePart(new THREE.CylinderGeometry(0.062, 0.085, 0.40, 6), 0.05 * side, -0.20, 0.015),
      _bakePart(new THREE.SphereGeometry(0.072, 6, 4), 0.07 * side, -0.39, 0.03),
      _bakePart(new THREE.SphereGeometry(0.065, 6, 4), 0.11 * side, -0.80, 0.07, 1.1, 0.8, 1.3)
    ]);
    g.armDark[idx] = _mergeParts([
      _bakePart(new THREE.CylinderGeometry(0.045, 0.062, 0.38, 6), 0.09 * side, -0.59, 0.05),
      _bakePart(new THREE.SphereGeometry(0.056, 5, 4), 0.11 * side, -0.77, 0.065)
    ]);
    g.armBone[idx] = _bakePart(new THREE.ConeGeometry(0.035, 0.2, 4), 0.02 * side, -0.36, -0.07, 1, 1, 1, -0.6, 0, 0.6 * side);
    var ac = [];
    for (var cj = 0; cj < 4; cj++) ac.push(_bakePart(new THREE.ConeGeometry(0.026, 0.4, 4), 0.11 * side - 0.055 + cj * 0.037, -1.02, 0.12, 1, 1, 1, 0.22, 0, Math.PI + (cj - 1.5) * 0.1));
    g.armClaw[idx] = _mergeParts(ac);
  });
  g.upDark = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.30, 7, 5), 0, 0.02, 0, 1.15, 0.82, 0.9),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, 0.30, -0.24), V3(0, 0.46, -0.26), V3(0, 0.60, -0.24)]), 6, 0.06, 5, false)
  ]);
  g.upSkin = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.27, 7, 5), 0, 0.27, 0.01, 1.05, 0.95, 0.85),
    _bakePart(new THREE.SphereGeometry(0.33, 8, 6), 0, 0.52, 0.02, 1.28, 1.0, 0.92)
  ]);
  g.upMuscle = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.17, 6, 5), -0.16, 0.52, 0.24, 1, 0.85, 0.7),
    _bakePart(new THREE.SphereGeometry(0.16, 6, 5),  0.17, 0.54, 0.23, 1, 0.85, 0.7)
  ]);
  var upB = [];
  [0.38, 0.5, 0.62].forEach(function(y, i){
    upB.push(_bakePart(new THREE.TorusGeometry(0.30 - i * 0.015, 0.028, 4, 10), 0, y, 0.01, 1.15, 0.9, 1, Math.PI / 2));
  });
  for (var spi = 0; spi < 5; spi++){
    var tt = spi / 4;
    upB.push(_bakePart(new THREE.ConeGeometry(0.05 - tt * 0.01, 0.26 - tt * 0.04, 4), 0, 0.34 + tt * 0.34, -0.27 - tt * 0.02, 1, 1, 1, -Math.PI / 2 + 0.3));
  }
  g.upBone = _mergeParts(upB);
  g.sacGeo = new THREE.SphereGeometry(1, 7, 5);
  g.hdSkin = _mergeParts([
    new THREE.CylinderGeometry(0.09, 0.11, 0.16, 6),
    _bakePart(new THREE.SphereGeometry(0.185, 8, 6), 0, 0.24, 0.02, 0.92, 1.08, 0.98)
  ]);
  g.hdMuscle = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.11, 6, 5), -0.05, 0.40, 0, 1, 0.6, 1.1),
    _bakePart(new THREE.SphereGeometry(0.095, 6, 5), 0.07, 0.41, -0.03, 1, 0.58, 1)
  ]);
  g.hdDark = _bakePart(new THREE.SphereGeometry(0.12, 6, 5), 0, 0.06, 0.06, 1.15, 0.6, 1.1);
  g.hdEyes = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.028, 5, 4), -0.07, 0.26, 0.185),
    _bakePart(new THREE.SphereGeometry(0.028, 5, 4),  0.07, 0.26, 0.185)
  ]);
  var tth = [];
  for (var ti = 0; ti < 5; ti++) tth.push(_bakePart(new THREE.ConeGeometry(0.013, 0.06, 4), -0.08 + ti * 0.04, 0.13, 0.19, 1, 1, 1, Math.PI));
  g.hdBone = _mergeParts(tth);
  _infGeos = g;
  return { m: _infMats, g: _infGeos };
}
function makeInfectorMesh(){
  var a = getInfectorAssets(), m = a.m, g = a.g;
  var grp = new THREE.Group();
  var inner = new THREE.Group(); grp.add(inner); grp.userData.inner = inner;
  var HIP = 1.02;
  function leg(side, idx){
    var lg = new THREE.Group(); lg.position.set(0.17 * side, HIP, 0); inner.add(lg);
    lg.add(new THREE.Mesh(g.legSkin[idx], m.skin));
    lg.add(new THREE.Mesh(g.legDark[idx], m.dark));
    lg.add(new THREE.Mesh(g.legClaw[idx], m.claw));
    return lg;
  }
  var legL = leg(-1, 0), legR = leg(1, 1);
  var upper = new THREE.Group(); upper.position.y = HIP; inner.add(upper);
  upper.add(new THREE.Mesh(g.upDark, m.dark));
  var infChest = new THREE.Mesh(g.upSkin, m.skin); infChest.castShadow = true; upper.add(infChest);
  upper.add(new THREE.Mesh(g.upMuscle, m.muscle));
  upper.add(new THREE.Mesh(g.upBone, m.bone));
  var sacs = [];
  [[-0.26, 0.58, -0.24, 0.17], [0.26, 0.58, -0.24, 0.16], [-0.30, 0.38, -0.26, 0.14],
   [0.30, 0.38, -0.26, 0.15], [0, 0.68, -0.22, 0.13], [-0.40, 0.50, -0.10, 0.11],
   [0.40, 0.50, -0.10, 0.12]].forEach(function(s){
    var pod = new THREE.Mesh(g.sacGeo, m.sac);
    pod.position.set(s[0], s[1], s[2]); pod.scale.set(s[3], s[3] * 0.95, s[3]);
    pod.userData.baseScale = pod.scale.clone();
    upper.add(pod); sacs.push(pod);
  });
  var headG = new THREE.Group(); headG.position.set(0, 0.68, 0.01); upper.add(headG);
  headG.add(new THREE.Mesh(g.hdSkin, m.skin));
  headG.add(new THREE.Mesh(g.hdMuscle, m.muscle));
  headG.add(new THREE.Mesh(g.hdDark, m.dark));
  headG.add(new THREE.Mesh(g.hdEyes, m.eye));
  headG.add(new THREE.Mesh(g.hdBone, m.bone));
  function arm(side, idx){
    var ag = new THREE.Group(); ag.position.set(0.36 * side, 0.56, 0); upper.add(ag);
    ag.add(new THREE.Mesh(g.armSkin[idx], m.skin));
    ag.add(new THREE.Mesh(g.armDark[idx], m.dark));
    ag.add(new THREE.Mesh(g.armBone[idx], m.bone));
    ag.add(new THREE.Mesh(g.armClaw[idx], m.claw));
    return ag;
  }
  var armL = arm(-1, 0), armR = arm(1, 1);
  grp.userData.parts = { armL: armL, armR: armR, legL: legL, legR: legR, head: headG, torso: upper };
  grp.userData.upper = upper; grp.userData.hipY = HIP;
  grp.userData.sacs = sacs; grp.userData.sacMat = m.sac;
  return grp;
}
/* ============================================================
   BRUTAL / BRUTE — merged static per-bone geometry + shared base materials
   ============================================================ */
var _brutMats = null, _brutGeos = null;
function getBrutalAssets(){
  if (_brutMats && _brutGeos) return { m: _brutMats, g: _brutGeos };
  _brutMats = {
    skin: new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: .58 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: .72 }),
    muscle: new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: .48 }),
    bone: new THREE.MeshStandardMaterial({ color: 0xd9cdb4, roughness: .82 }),
    claw: new THREE.MeshStandardMaterial({ color: 0x2b201c, roughness: .26, metalness: .3 }),
    eye: new THREE.MeshBasicMaterial({ color: 0xffc21a })
  };
  var g = { legSkin: [], legDark: [], legClaw: [], armSkin: [], armDark: [], armBone: [], armClaw: [], armVein: [] };
  [-1, 1].forEach(function(side, idx){
    g.legSkin[idx] = _mergeParts([
      new THREE.SphereGeometry(0.16, 7, 5),
      _bakePart(new THREE.CylinderGeometry(0.13, 0.16, 0.58, 6), 0, -0.29, 0),
      _bakePart(new THREE.SphereGeometry(0.13, 6, 5), 0.015 * side, -0.57, 0.01),
      _bakePart(new THREE.SphereGeometry(0.11, 6, 5), 0.03 * side, -1.13, 0.10, 1.25, 0.55, 2.0)
    ]);
    g.legDark[idx] = _mergeParts([
      _bakePart(new THREE.CylinderGeometry(0.09, 0.11, 0.5, 6), 0.03 * side, -0.83, 0.02),
      _bakePart(new THREE.SphereGeometry(0.10, 6, 4), 0.03 * side, -1.08, 0.03),
      _bakePart(new THREE.SphereGeometry(0.13, 6, 4), 0.11 * side, -0.58, -0.06)
    ]);
    var lc = [];
    for (var ci = 0; ci < 3; ci++) lc.push(_bakePart(new THREE.ConeGeometry(0.03, 0.3, 4), -0.06 + ci * 0.06, -1.16, 0.28, 1, 1, 1, Math.PI / 2 + 0.25));
    g.legClaw[idx] = _mergeParts(lc);

    var oversized = side > 0, thick = oversized ? 0.20 : 0.13;
    g.armSkin[idx] = _mergeParts([
      new THREE.SphereGeometry(thick * 0.92, 6, 5),
      _bakePart(new THREE.CylinderGeometry(thick * 0.8, thick, 0.52, 6), 0.08 * side, -0.26, 0.02),
      _bakePart(new THREE.SphereGeometry(thick * 0.82, 6, 4), 0.11 * side, -0.52, 0.04),
      _bakePart(new THREE.SphereGeometry(oversized ? 0.13 : 0.09, 6, 4), 0.17 * side, -1.05, 0.09, 1.1, 0.85, 1.3)
    ]);
    g.armDark[idx] = _mergeParts([
      _bakePart(new THREE.CylinderGeometry(oversized ? 0.13 : 0.08, oversized ? 0.17 : 0.10, 0.5, 6), 0.14 * side, -0.77, 0.06),
      _bakePart(new THREE.SphereGeometry(oversized ? 0.14 : 0.09, 6, 4), 0.17 * side, -1.01, 0.08)
    ]);
    g.armBone[idx] = _bakePart(new THREE.ConeGeometry(0.05, 0.28, 4), 0.03 * side, -0.47, -0.1, 1, 1, 1, -0.6, 0, 0.6 * side);
    var n = oversized ? 3 : 4, clen = oversized ? 0.85 : 0.38, ac = [];
    for (var cj = 0; cj < n; cj++){
      ac.push(_bakePart(new THREE.ConeGeometry(oversized ? 0.055 : 0.032, clen, 4),
        0.17 * side - 0.07 + cj * (oversized ? 0.07 : 0.045), -1.05 - clen / 2 - 0.04, 0.15, 1, 1, 1, 0.2, 0, Math.PI + (cj - (n - 1) / 2) * 0.14));
    }
    g.armClaw[idx] = _mergeParts(ac);
    g.armVein[idx] = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, 0, thick * 0.7), V3(0.08 * side, -0.3, 0.1), V3(0.13 * side, -0.55, 0.12)]), 6, 0.026, 4, false);
  });
  var upD = [_bakePart(new THREE.SphereGeometry(0.42, 7, 5), 0, 0.02, 0, 1.2, 0.85, 0.95)];
  [[-0.3, 0.55, -0.38, 0.16], [0.28, 0.78, -0.36, 0.13], [-0.12, 0.9, -0.34, 0.11], [0.36, 0.35, -0.3, 0.12]].forEach(function(s){
    upD.push(_bakePart(new THREE.SphereGeometry(s[3], 6, 4), s[0], s[1], s[2], 1, 0.9, 1));
  });
  g.upDark = _mergeParts(upD);
  g.upSkin = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.40, 7, 5), 0, 0.34, 0.01, 1.15, 0.95, 0.9),
    _bakePart(new THREE.SphereGeometry(0.50, 8, 6), 0, 0.68, 0.02, 1.35, 1.05, 0.95)
  ]);
  g.upMuscle = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.24, 6, 5), -0.22, 0.68, 0.32, 1, 0.85, 0.65),
    _bakePart(new THREE.SphereGeometry(0.23, 6, 5),  0.24, 0.70, 0.31, 1, 0.85, 0.65)
  ]);
  var upB = [];
  [0.52, 0.66, 0.80].forEach(function(y, i){ upB.push(_bakePart(new THREE.TorusGeometry(0.44 - i * 0.02, 0.04, 4, 10), 0, y, 0.02, 1.2, 0.92, 1, Math.PI / 2)); });
  for (var spi = 0; spi < 6; spi++){
    var tt = spi / 5;
    upB.push(_bakePart(new THREE.ConeGeometry(0.085 - tt * 0.02, 0.44 - tt * 0.08, 4), 0, 0.30 + tt * 0.62, -0.40 - tt * 0.03, 1, 1, 1, -Math.PI / 2 - 0.3));
  }
  g.upBone = _mergeParts(upB);
  g.upVein = _mergeParts([
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.34, 0.86, 0.36), V3(-0.42, 0.6, 0.28), V3(-0.3, 0.34, 0.3)]), 6, 0.035, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.36, 0.88, 0.35), V3(0.44, 0.62, 0.27), V3(0.28, 0.36, 0.3)]), 6, 0.035, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.1, 0.95, 0.34), V3(0, 0.7, 0.42), V3(0.08, 0.42, 0.34)]), 6, 0.03, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.44, 0.72, 0.1), V3(-0.46, 0.72, -0.2), V3(-0.3, 0.8, -0.36)]), 6, 0.028, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.44, 0.74, 0.1), V3(0.46, 0.74, -0.2), V3(0.3, 0.82, -0.36)]), 6, 0.028, 4, false)
  ]);
  g.hdSkin = _mergeParts([
    new THREE.CylinderGeometry(0.15, 0.17, 0.2, 6),
    _bakePart(new THREE.SphereGeometry(0.24, 8, 6), 0, 0.28, 0.02, 0.95, 1.05, 1.0)
  ]);
  g.hdMuscle = _bakePart(new THREE.SphereGeometry(0.13, 6, 5), -0.06, 0.46, 0, 1, 0.6, 1.1);
  g.hdDark = _bakePart(new THREE.SphereGeometry(0.16, 6, 5), 0, 0.08, 0.07, 1.2, 0.62, 1.1);
  g.hdEyes = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.032, 5, 4), -0.085, 0.30, 0.225),
    _bakePart(new THREE.SphereGeometry(0.032, 5, 4),  0.085, 0.30, 0.225)
  ]);
  var hb = [];
  for (var ti = 0; ti < 5; ti++) hb.push(_bakePart(new THREE.ConeGeometry(0.016, 0.08, 4), -0.09 + ti * 0.045, 0.15, 0.23, 1, 1, 1, Math.PI));
  [-0.12, 0, 0.12].forEach(function(x){ hb.push(_bakePart(new THREE.ConeGeometry(0.03, 0.16, 4), x, 0.44, 0.16, 1, 1, 1, 0.5)); });
  g.hdBone = _mergeParts(hb);
  g.hdVein = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.1, 0.05, 0.05), V3(-0.14, 0.22, 0.14), V3(-0.08, 0.36, 0.1)]), 6, 0.025, 4, false);
  g.shSkin = _bakePart(new THREE.SphereGeometry(0.30, 7, 5), 0, 0, 0, 1.15, 0.95, 1.1);
  g.shDark = _bakePart(new THREE.SphereGeometry(0.20, 6, 4), -0.1, 0.12, -0.05);
  g.shMuscle = _bakePart(new THREE.SphereGeometry(0.15, 6, 4), 0.08, -0.05, 0.1);
  var shB = [];
  [[-0.18, 0.22, 0, 0.34], [0, 0.3, -0.08, 0.42], [0.16, 0.2, 0.05, 0.3], [-0.05, 0.26, 0.16, 0.26], [0.1, 0.28, -0.18, 0.28]].forEach(function(s){
    shB.push(_bakePart(new THREE.ConeGeometry(0.06, s[3], 4), s[0], s[1], s[2], 1, 1, 1, s[2] * 1.2, 0, s[0] * -1.2));
  });
  g.shBone = _mergeParts(shB);
  g.shVein = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.2, 0, 0.18), V3(0, 0.14, 0.24), V3(0.18, 0.02, 0.16)]), 6, 0.03, 4, false);
  g.crack = _bakePart(new THREE.PlaneGeometry(3.0, 3.0), 0, 0.03, 0, 1, 1, 1, -Math.PI / 2);
  _brutGeos = g;
  return { m: _brutMats, g: _brutGeos };
}
function makeBrutalMesh(){
  var a = getBrutalAssets(), m = a.m, g = a.g;
  var grp = new THREE.Group();
  var inner = new THREE.Group(); grp.add(inner); grp.userData.inner = inner;
  var veinMat = new THREE.MeshStandardMaterial({ color: 0x69b81e, roughness: .3, emissive: 0x46b814, emissiveIntensity: .9 });
  var HIP = 1.25;
  function leg(side, idx){
    var lg = new THREE.Group(); lg.position.set(0.26 * side, HIP, 0); inner.add(lg);
    lg.add(new THREE.Mesh(g.legSkin[idx], m.skin));
    lg.add(new THREE.Mesh(g.legDark[idx], m.dark));
    lg.add(new THREE.Mesh(g.legClaw[idx], m.claw));
    return lg;
  }
  var legL = leg(-1, 0), legR = leg(1, 1);
  var upper = new THREE.Group(); upper.position.y = HIP; inner.add(upper);
  upper.add(new THREE.Mesh(g.upDark, m.dark));
  var brChest = new THREE.Mesh(g.upSkin, m.skin); brChest.castShadow = true; upper.add(brChest);
  upper.add(new THREE.Mesh(g.upMuscle, m.muscle));
  upper.add(new THREE.Mesh(g.upBone, m.bone));
  var veinGroup = new THREE.Group(); upper.add(veinGroup);
  veinGroup.add(new THREE.Mesh(g.upVein, veinMat));
  var headG = new THREE.Group(); headG.position.set(0, 1.03, 0.02); upper.add(headG);
  headG.add(new THREE.Mesh(g.hdSkin, m.skin));
  headG.add(new THREE.Mesh(g.hdMuscle, m.muscle));
  headG.add(new THREE.Mesh(g.hdDark, m.dark));
  headG.add(new THREE.Mesh(g.hdEyes, m.eye));
  headG.add(new THREE.Mesh(g.hdBone, m.bone));
  headG.add(new THREE.Mesh(g.hdVein, veinMat));
  var shG = new THREE.Group(); shG.position.set(-0.58, 0.77, 0); upper.add(shG);
  shG.add(new THREE.Mesh(g.shSkin, m.skin));
  shG.add(new THREE.Mesh(g.shDark, m.dark));
  shG.add(new THREE.Mesh(g.shMuscle, m.muscle));
  shG.add(new THREE.Mesh(g.shBone, m.bone));
  shG.add(new THREE.Mesh(g.shVein, veinMat));
  function arm(side, idx){
    var ag = new THREE.Group(); ag.position.set(0.54 * side, 0.73, 0); upper.add(ag);
    ag.add(new THREE.Mesh(g.armSkin[idx], m.skin));
    ag.add(new THREE.Mesh(g.armDark[idx], m.dark));
    ag.add(new THREE.Mesh(g.armBone[idx], m.bone));
    ag.add(new THREE.Mesh(g.armClaw[idx], m.claw));
    ag.add(new THREE.Mesh(g.armVein[idx], veinMat));
    return ag;
  }
  var armL = arm(-1, 0), armR = arm(1, 1);
  var crackMat = new THREE.MeshBasicMaterial({ map: makeCrackTexture(), transparent: true, opacity: .35, depthWrite: false });
  var crack = new THREE.Mesh(g.crack, crackMat); crack.renderOrder = 2; grp.add(crack);
  grp.userData.parts = { armL: armL, armR: armR, legL: legL, legR: legR, head: headG, torso: upper };
  grp.userData.upper = upper; grp.userData.hipY = HIP;
  grp.userData.veinMat = veinMat; grp.userData.veinGroup = veinGroup; grp.userData.crackMat = crackMat;
  return grp;
}
/* ============================================================
   STRIDER — merged static per-bone geometry + shared base materials
   ============================================================ */
var striderSkinTex = null;
function getStriderSkinTexture(){
  if (striderSkinTex) return striderSkinTex;
  var c = document.createElement('canvas'); c.width = c.height = 256;
  var g = c.getContext('2d');
  g.fillStyle = '#e9e9e2'; g.fillRect(0, 0, 256, 256);
  var i, x, y, r, gr, tone;
  for (i = 0; i < 420; i++){ /* pale mottling */
    x = Math.random()*256; y = Math.random()*256; r = 3 + Math.random()*20;
    tone = 165 + Math.floor(Math.random()*70);
    gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(' + tone + ',' + tone + ',' + (tone-8) + ',0.35)');
    gr.addColorStop(1, 'rgba(' + tone + ',' + tone + ',' + (tone-8) + ',0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  for (i = 0; i < 70; i++){ /* dark bruised patches */
    x = Math.random()*256; y = Math.random()*256; r = 4 + Math.random()*16;
    gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(88,74,64,0.4)'); gr.addColorStop(1, 'rgba(88,74,64,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  g.strokeStyle = 'rgba(70,58,50,0.55)'; g.lineWidth = 1; /* cracks */
  for (i = 0; i < 46; i++){
    x = Math.random()*256; y = Math.random()*256;
    g.beginPath(); g.moveTo(x, y);
    var seg = 2 + Math.floor(Math.random()*3);
    for (var s2 = 0; s2 < seg; s2++){ x += (Math.random()-0.5)*22; y += (Math.random()-0.5)*22; g.lineTo(x, y); }
    g.stroke();
  }
  var t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2);
  if ('colorSpace' in t && THREE.SRGBColorSpace !== undefined) t.colorSpace = THREE.SRGBColorSpace;
  striderSkinTex = t;
  return t;
}
var _stridMats = null, _stridGeos = null;
function getStriderAssets(){
  if (_stridMats && _stridGeos) return { m: _stridMats, g: _stridGeos };
  var tex = getStriderSkinTexture();
  _stridMats = {
    skin: new THREE.MeshStandardMaterial({ color: 0x86917c, roughness: .62, map: tex }),
    dark: new THREE.MeshStandardMaterial({ color: 0x59634e, roughness: .8, map: tex }),
    bone: new THREE.MeshStandardMaterial({ color: 0xd9d2bd, roughness: .55 }),
    muscle: new THREE.MeshStandardMaterial({ color: 0x74302a, roughness: .5 }),
    vein: new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: .4, emissive: 0x39e75f, emissiveIntensity: 1.35 }),
    claw: new THREE.MeshStandardMaterial({ color: 0xe8e2cf, roughness: .4 }),
    eye: new THREE.MeshBasicMaterial({ color: 0x39e75f })
  };
  var g = { shSkin: [], shBone: [], elSkin: [], elBone: [], elMuscle: [], elVein: [], wrClaw: [], hipVein: [], kneeVein: [] };
  g.pelvis = _bakePart(new THREE.SphereGeometry(0.155, 7, 5), 0, 0, 0, 1.15, 0.8, 0.92);
  g.tBelly = _bakePart(new THREE.CapsuleGeometry(0.115, 0.16, 2, 5), 0, 0.08, 0);
  g.tChest = _bakePart(new THREE.CapsuleGeometry(0.15, 0.3, 2, 6), 0, 0.32, 0, 1.14, 1, 0.84);
  var tB = [];
  for (var ri2 = 0; ri2 < 4; ri2++){
    var rg = new THREE.TorusGeometry(0.16 - ri2 * 0.012, 0.013, 4, 8, Math.PI * 1.25);
    rg.scale(1, 1, 0.72);
    rg.rotateZ(Math.PI * 0.5 + 0.35); rg.rotateY(Math.PI * 0.88); rg.rotateX(0.25);
    rg.translate(0, 0.44 - ri2 * 0.075, 0.012);
    tB.push(rg);
  }
  for (var spi = 0; spi < 4; spi++) tB.push(_bakePart(new THREE.ConeGeometry(0.02, 0.09, 4), 0, 0.16 + spi * 0.11, -0.14, 1, 1, 1, -0.7));
  g.tBone = _mergeParts(tB);
  g.tMuscle = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.055, 5, 4), 0.085, 0.27, 0.1, 1.1, 1.3, 0.45),
    _bakePart(new THREE.SphereGeometry(0.04, 5, 4), -0.07, 0.13, 0.098, 1.2, 0.9, 0.4),
    _bakePart(new THREE.BoxGeometry(0.028, 0.085, 0.01), -0.115, 0.21, 0.1, 1, 1, 1, 0.2, 0, -0.15),
    _bakePart(new THREE.BoxGeometry(0.028, 0.085, 0.01),  0.115, 0.21, 0.1, 1, 1, 1, 0.2, 0,  0.15)
  ]);
  g.tVein = _mergeParts([
    _bakePart(new THREE.CapsuleGeometry(0.008, 0.13, 2, 4), -0.055, 0.38, 0.122, 1, 1, 1, 0.15, 0, 0.5),
    _bakePart(new THREE.CapsuleGeometry(0.008, 0.15, 2, 4),  0.06,  0.34, 0.125, 1, 1, 1, -0.1, 0, -0.45),
    _bakePart(new THREE.CapsuleGeometry(0.007, 0.1,  2, 4),  0.005, 0.29, 0.126, 1, 1, 1, 0.05, 0, 0.12),
    _bakePart(new THREE.CapsuleGeometry(0.007, 0.1,  2, 4), -0.03,  0.1,  0.11,  1, 1, 1, 0.1,  0, -0.3)
  ]);
  g.sacGeo = new THREE.SphereGeometry(1, 6, 4);
  g.neckSkin = _mergeParts([
    _bakePart(new THREE.CapsuleGeometry(0.054, 0.1, 2, 5), 0, 0.03, 0),
    new THREE.SphereGeometry(0.062, 5, 4)
  ]);
  g.neckVein = _mergeParts([
    _bakePart(new THREE.CapsuleGeometry(0.006, 0.07, 2, 4),  0.042, 0.03, 0.038, 1, 1, 1, 0.2, 0, 0.3),
    _bakePart(new THREE.CapsuleGeometry(0.006, 0.07, 2, 4), -0.042, 0.03, 0.038, 1, 1, 1, 0.2, 0, -0.3)
  ]);
  g.hdSkin = _bakePart(new THREE.SphereGeometry(0.115, 8, 6), 0, 0, 0, 0.92, 1.08, 0.98);
  g.hdDark = _mergeParts([
    _bakePart(new THREE.BoxGeometry(0.132, 0.071, 0.121), 0, -0.071, 0.025),
    _bakePart(new THREE.BoxGeometry(0.058, 0.015, 0.023), -0.041, 0.048, 0.092, 1, 1, 1, 0, 0, 0.35),
    _bakePart(new THREE.BoxGeometry(0.058, 0.015, 0.023),  0.041, 0.048, 0.092, 1, 1, 1, 0, 0, -0.35)
  ]);
  g.hdEyes = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.02, 5, 4), -0.041, 0.014, 0.094),
    _bakePart(new THREE.SphereGeometry(0.02, 5, 4),  0.041, 0.014, 0.094)
  ]);
  var hB = [
    _bakePart(new THREE.ConeGeometry(0.016, 0.07, 4), -0.065, 0.085, -0.02, 1, 1, 1, 0, 0, 0.55),
    _bakePart(new THREE.ConeGeometry(0.016, 0.07, 4),  0.065, 0.085, -0.02, 1, 1, 1, 0, 0, -0.55)
  ];
  for (var ti = 0; ti < 4; ti++) hB.push(_bakePart(new THREE.BoxGeometry(0.02, 0.045, 0.012), -0.045 + ti * 0.03, -0.048, 0.083));
  g.hdBone = _mergeParts(hB);
  g.wrDark = _mergeParts([
    new THREE.SphereGeometry(0.052, 5, 4),
    _bakePart(new THREE.SphereGeometry(0.05, 5, 4), 0, -0.025, 0, 0.9, 1.15, 0.95)
  ]);
  var wc = [];
  for (var ci = 0; ci < 3; ci++) wc.push(_bakePart(new THREE.ConeGeometry(0.016, 0.11, 4), (ci - 1) * 0.032, -0.048, 0.03, 1, 1, 1, Math.PI * 0.62));
  g.wrClaw = _mergeParts(wc);
  g.hipDark = new THREE.SphereGeometry(0.083, 6, 4);
  g.hipSkin = _bakePart(new THREE.CapsuleGeometry(0.064, 0.383, 2, 5), 0, -0.23, 0);
  g.hipMuscle = _bakePart(new THREE.SphereGeometry(0.05, 5, 4), 0.01, -0.2, 0.062, 1, 1.5, 0.45);
  g.hipVein = _bakePart(new THREE.CapsuleGeometry(0.007, 0.2, 2, 4), -0.025, -0.22, 0.068, 1, 1, 1, 0, 0, 0.1);
  g.kneeSkin = _mergeParts([
    new THREE.SphereGeometry(0.07, 5, 4),
    _bakePart(new THREE.SphereGeometry(0.0635, 5, 4), 0, -0.129, -0.035, 0.85, 1.7, 0.85)
  ]);
  g.kneeDark = _bakePart(new THREE.CapsuleGeometry(0.047, 0.404, 2, 5), 0, -0.23, 0);
  g.kneeBone = _bakePart(new THREE.ConeGeometry(0.017, 0.075, 4), 0, 0, 0.05, 1, 1, 1, Math.PI / 2);
  g.kneeVein = _bakePart(new THREE.CapsuleGeometry(0.006, 0.18, 2, 4), 0.015, -0.2, 0.052, 1, 1, 1, 0, 0, -0.08);
  g.ankDark = _mergeParts([
    new THREE.SphereGeometry(0.045, 5, 4),
    _bakePart(new THREE.BoxGeometry(0.09, 0.05, 0.23), 0, -0.025, 0.046)
  ]);
  g.ankBone = _bakePart(new THREE.ConeGeometry(0.014, 0.065, 4), 0, -0.005, -0.045, 1, 1, 1, -Math.PI / 2);
  var ac = [];
  for (var cj = 0; cj < 3; cj++) ac.push(_bakePart(new THREE.ConeGeometry(0.0136, 0.094, 4), (cj - 1) * 0.032, -0.012, 0.156, 1, 1, 1, Math.PI * 0.62));
  g.ankClaw = _mergeParts(ac);
  [-1, 1].forEach(function(side, idx){
    g.shSkin[idx] = _mergeParts([
      new THREE.SphereGeometry(0.068, 5, 4),
      _bakePart(new THREE.CapsuleGeometry(0.047, 0.264, 2, 5), 0, -0.16, 0)
    ]);
    g.shBone[idx] = _bakePart(new THREE.ConeGeometry(0.02, 0.09, 4), side * 0.02, 0.045, -0.01, 1, 1, 1, 0, 0, -side * 0.45);
    g.elSkin[idx] = _mergeParts([
      new THREE.SphereGeometry(0.058, 5, 4),
      _bakePart(new THREE.CapsuleGeometry(0.04, 0.252, 2, 5), 0, -0.15, 0)
    ]);
    g.elBone[idx] = _bakePart(new THREE.ConeGeometry(0.016, 0.075, 4), 0, 0, -0.048, 1, 1, 1, -Math.PI / 2);
    g.elMuscle[idx] = _bakePart(new THREE.SphereGeometry(0.038, 5, 4), 0, -0.1, 0.032, 0.9, 1.5, 0.5);
    g.elVein[idx] = _bakePart(new THREE.CapsuleGeometry(0.006, 0.16, 2, 4), side * 0.008, -0.15, 0.042, 1, 1, 1, 0, 0, side * 0.15);
  });
  _stridGeos = g;
  return { m: _stridMats, g: _stridGeos };
}
function makeStriderMesh(){
  var a = getStriderAssets(), m = a.m, g = a.g;
  var grp = new THREE.Group();
  var inner = new THREE.Group(); inner.scale.set(1.00, 1.00, 1.00) /* Aaron 2026-12-23: Runner human height */; grp.add(inner); grp.userData.inner = inner;
  var sacMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: .35, emissive: 0x39e75f, emissiveIntensity: 1.5 });
  var sacs = [];
  function sacBall(r, x, y, z, parent){
    var s = new THREE.Mesh(g.sacGeo, sacMat);
    s.position.set(x, y, z); s.scale.set(r, r, r);
    s.userData.baseScale = s.scale.clone(); parent.add(s); sacs.push(s); return s;
  }
  var HIPY = 0.99;
  var hips = new THREE.Group(); hips.position.y = HIPY; inner.add(hips);
  hips.add(new THREE.Mesh(g.pelvis, m.dark));
  var torso = new THREE.Group(); torso.position.y = 0.05; hips.add(torso);
  torso.add(new THREE.Mesh(g.tBelly, m.dark));
  var chest = new THREE.Mesh(g.tChest, m.skin); chest.castShadow = true; torso.add(chest);
  torso.add(new THREE.Mesh(g.tBone, m.bone));
  torso.add(new THREE.Mesh(g.tMuscle, m.muscle));
  torso.add(new THREE.Mesh(g.tVein, m.vein));
  sacBall(0.05, -0.085, 0.47, -0.13, torso);
  sacBall(0.05, 0.085, 0.47, -0.13, torso);
  sacBall(0.05, 0, 0.35, -0.13, torso);
  sacBall(0.04, 0, 0.16, -0.112, torso);
  sacBall(0.033, -0.07, 0.23, -0.105, torso);
  sacBall(0.033, 0.07, 0.23, -0.105, torso);
  var neck = new THREE.Group(); neck.position.y = 0.55; torso.add(neck);
  neck.add(new THREE.Mesh(g.neckSkin, m.skin));
  neck.add(new THREE.Mesh(g.neckVein, m.vein));
  var headG = new THREE.Group(); headG.position.y = 0.15; neck.add(headG);
  headG.add(new THREE.Mesh(g.hdSkin, m.skin));
  headG.add(new THREE.Mesh(g.hdDark, m.dark));
  headG.add(new THREE.Mesh(g.hdEyes, m.eye));
  headG.add(new THREE.Mesh(g.hdBone, m.bone));
  function arm(side, idx){
    var sh = new THREE.Group(); sh.position.set(0.2 * side, 0.47, 0); torso.add(sh);
    sh.add(new THREE.Mesh(g.shSkin[idx], m.skin));
    sh.add(new THREE.Mesh(g.shBone[idx], m.bone));
    sh.rotation.z = side * 0.12;
    var el = new THREE.Group(); el.position.y = -0.32; sh.add(el);
    el.add(new THREE.Mesh(g.elSkin[idx], m.skin));
    el.add(new THREE.Mesh(g.elBone[idx], m.bone));
    el.add(new THREE.Mesh(g.elMuscle[idx], m.muscle));
    el.add(new THREE.Mesh(g.elVein[idx], m.vein));
    var wrist = new THREE.Group(); wrist.position.y = -0.3; el.add(wrist);
    wrist.add(new THREE.Mesh(g.wrDark, m.dark));
    wrist.add(new THREE.Mesh(g.wrClaw, m.claw));
    return { sh: sh, el: el, wrist: wrist };
  }
  var armL = arm(-1, 0), armR = arm(1, 1);
  function leg(side){
    var hip = new THREE.Group(); hip.position.set(0.1 * side, -0.02, 0); hips.add(hip);
    hip.add(new THREE.Mesh(g.hipDark, m.dark));
    hip.add(new THREE.Mesh(g.hipSkin, m.skin));
    hip.add(new THREE.Mesh(g.hipMuscle, m.muscle));
    hip.add(new THREE.Mesh(g.hipVein, m.vein));
    var knee = new THREE.Group(); knee.position.y = -0.46; hip.add(knee);
    knee.add(new THREE.Mesh(g.kneeSkin, m.skin));
    knee.add(new THREE.Mesh(g.kneeDark, m.dark));
    knee.add(new THREE.Mesh(g.kneeBone, m.bone));
    knee.add(new THREE.Mesh(g.kneeVein, m.vein));
    sacBall(0.036, 0, -0.18, -0.06, knee);
    var ankle = new THREE.Group(); ankle.position.y = -0.46; knee.add(ankle);
    ankle.add(new THREE.Mesh(g.ankDark, m.dark));
    ankle.add(new THREE.Mesh(g.ankBone, m.bone));
    ankle.add(new THREE.Mesh(g.ankClaw, m.claw));
    return { hip: hip, knee: knee, ankle: ankle };
  }
  var legL = leg(-1), legR = leg(1);
  torso.rotation.x = 0.08;
  grp.userData.parts = { armL: armL.sh, armR: armR.sh, legL: legL.hip, legR: legR.hip, head: headG, torso: torso };
  grp.userData.upper = torso; grp.userData.hipsG = hips; grp.userData.hipY = HIPY;
  grp.userData.baseTorsoX = 0.08;
  grp.userData.sub = { elbowL: armL.el, elbowR: armR.el, wristL: armL.wrist, wristR: armR.wrist,
    kneeL: legL.knee, kneeR: legR.knee, ankleL: legL.ankle, ankleR: legR.ankle, neck: neck };
  grp.userData.sacs = sacs; grp.userData.sacMat = sacMat; grp.userData.veinMat = m.vein;
  return grp;
}
/* ============================================================
   THE MUTATOR — 3D Character Builder (1.80m hooded figure,
   lofted anatomy, tattered patched coat, evenly webbed pulsing
   neon-green/blue veins, glowing green eyes, forward palm plasma)
   ============================================================ */
function mulberry32(seed){
  var a = seed >>> 0;
  return function(){
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function createLoftedGeometry(rings, radialSegments, capTop, capBottom, seed){
  if (radialSegments === undefined) radialSegments = 8;
  if (capTop === undefined) capTop = true;
  if (capBottom === undefined) capBottom = true;
  if (seed === undefined) seed = 17;
  var rng = mulberry32(seed);
  var ringCount = rings.length;
  var minY = Infinity, maxY = -Infinity, ri;
  for (ri = 0; ri < ringCount; ri++){
    if (rings[ri].y < minY) minY = rings[ri].y;
    if (rings[ri].y > maxY) maxY = rings[ri].y;
  }
  var ySpan = (maxY - minY) || 1;
  var stride = radialSegments + 1;
  var positions = [], uvs = [], indices = [];
  for (ri = 0; ri < ringCount; ri++){
    var ring = rings[ri];
    var ox = ring.ox || 0, oz = ring.oz || 0, jit = ring.jitter || 0;
    var jVals = [];
    for (var s = 0; s < radialSegments; s++) jVals.push((rng() - 0.5) * 2 * jit);
    var v = (ring.y - minY) / ySpan;
    for (var c = 0; c <= radialSegments; c++){
      var u = c / radialSegments;
      var theta = u * Math.PI * 2;
      var jf = 1 + jVals[c % radialSegments];
      var x = ox - Math.sin(theta) * ring.rx * jf;
      var z = oz - Math.cos(theta) * ring.rz * jf;
      positions.push(x, ring.y, z);
      uvs.push(u, v);
    }
  }
  for (ri = 0; ri < ringCount - 1; ri++){
    for (var c2 = 0; c2 < radialSegments; c2++){
      var a = ri * stride + c2;
      var b = (ri + 1) * stride + c2;
      var cIdx = (ri + 1) * stride + (c2 + 1);
      var d = ri * stride + (c2 + 1);
      indices.push(a, b, cIdx, a, cIdx, d);
    }
  }
  if (capTop && ringCount > 0){
    var topR = rings[0];
    var topCenterIdx = positions.length / 3;
    positions.push(topR.ox || 0, topR.y, topR.oz || 0);
    uvs.push(0.5, 1);
    for (var ct = 0; ct < radialSegments; ct++){
      indices.push(topCenterIdx, ct, ct + 1);
    }
  }
  if (capBottom && ringCount > 0){
    var botR = rings[ringCount - 1];
    var botStart = (ringCount - 1) * stride;
    var botCenterIdx = positions.length / 3;
    positions.push(botR.ox || 0, botR.y, botR.oz || 0);
    uvs.push(0.5, 0);
    for (var cb = 0; cb < radialSegments; cb++){
      indices.push(botCenterIdx, botStart + cb + 1, botStart + cb);
    }
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
function createTatteredCoatSkirtGeometry(){
  var rng = mulberry32(409);
  var radialSegments = 16;
  var rings = [
    { y: 0.06,  rx: 0.165, rz: 0.175, fold: 0.004, tatter: 0 },
    { y: -0.04, rx: 0.195, rz: 0.205, fold: 0.008, tatter: 0 },
    { y: -0.18, rx: 0.225, rz: 0.235, fold: 0.014, tatter: 0 },
    { y: -0.34, rx: 0.255, rz: 0.265, fold: 0.020, tatter: 0.015 },
    { y: -0.50, rx: 0.285, rz: 0.295, fold: 0.026, tatter: 0.085 }
  ];
  var positions = [], uvs = [], indices = [];
  var minY = -0.56, maxY = 0.06, ySpan = maxY - minY;
  var arcHalf = Math.PI * 0.80;
  var stride = radialSegments + 1;
  for (var ri = 0; ri < rings.length; ri++){
    var r = rings[ri];
    for (var ci = 0; ci <= radialSegments; ci++){
      var u = ci / radialSegments;
      var theta = (u - 0.5) * 2 * arcHalf;
      var wave = Math.sin(ci * 2.35 + ri * 0.6) * r.fold;
      var jag = r.tatter > 0 ? ((ci % 2 === 0 ? -1 : 0.35) * r.tatter * (0.65 + rng() * 0.7)) : 0;
      var x = Math.sin(theta) * (r.rx + wave);
      var z = -Math.cos(theta) * (r.rz + wave);
      var y = r.y + jag;
      positions.push(x, y, z);
      uvs.push(u, Math.max(0, Math.min(1, (y - minY) / ySpan)));
    }
  }
  for (var ri2 = 0; ri2 < rings.length - 1; ri2++){
    for (var ci2 = 0; ci2 < radialSegments; ci2++){
      var a = ri2 * stride + ci2;
      var b = (ri2 + 1) * stride + ci2;
      var c = (ri2 + 1) * stride + ci2 + 1;
      var d = ri2 * stride + ci2 + 1;
      indices.push(a, d, c, a, c, b);
    }
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
function createCoatLiningGeometry(){
  var radialSegments = 14;
  var rings = [
    { y: 0.05,  rx: 0.155, rz: 0.165 },
    { y: -0.14, rx: 0.202, rz: 0.212 },
    { y: -0.34, rx: 0.236, rz: 0.246 },
    { y: -0.45, rx: 0.258, rz: 0.268 }
  ];
  var positions = [], uvs = [], indices = [];
  var arcHalf = Math.PI * 0.78, stride = radialSegments + 1;
  for (var ri = 0; ri < rings.length; ri++){
    var r = rings[ri];
    var v = 1 - ri / (rings.length - 1);
    for (var ci = 0; ci <= radialSegments; ci++){
      var u = ci / radialSegments;
      var theta = (u - 0.5) * 2 * arcHalf;
      var jag = (ri === rings.length - 1) ? ((ci % 2 === 0 ? -0.04 : 0.01)) : 0;
      positions.push(Math.sin(theta) * r.rx, r.y + jag, -Math.cos(theta) * r.rz);
      uvs.push(u, v);
    }
  }
  for (var ri2 = 0; ri2 < rings.length - 1; ri2++){
    for (var ci2 = 0; ci2 < radialSegments; ci2++){
      var a = ri2 * stride + ci2, b = (ri2 + 1) * stride + ci2;
      var c = (ri2 + 1) * stride + ci2 + 1, d = ri2 * stride + ci2 + 1;
      indices.push(a, d, c, a, c, b);
    }
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
function createTatteredSleeveGeometry(){
  var rng = mulberry32(733);
  var radialSegments = 10;
  var rings = [
    { y: 0.04,  rx: 0.072, rz: 0.072, tatter: 0 },
    { y: -0.08, rx: 0.076, rz: 0.076, tatter: 0 },
    { y: -0.20, rx: 0.084, rz: 0.084, tatter: 0.015 },
    { y: -0.27, rx: 0.095, rz: 0.095, tatter: 0.048 }
  ];
  var positions = [], uvs = [], indices = [];
  var stride = radialSegments + 1;
  for (var ri = 0; ri < rings.length; ri++){
    var r = rings[ri];
    var v = 1 - ri / (rings.length - 1);
    for (var ci = 0; ci <= radialSegments; ci++){
      var u = ci / radialSegments;
      var theta = u * Math.PI * 2;
      var jag = r.tatter > 0 ? ((ci % 2 === 0 ? -1 : 0.3) * r.tatter * (0.6 + rng() * 0.7)) : 0;
      positions.push(-Math.sin(theta) * r.rx, r.y + jag, -Math.cos(theta) * r.rz);
      uvs.push(u, v);
    }
  }
  for (var ri2 = 0; ri2 < rings.length - 1; ri2++){
    for (var ci2 = 0; ci2 < radialSegments; ci2++){
      var a = ri2 * stride + ci2, b = (ri2 + 1) * stride + ci2;
      var c = (ri2 + 1) * stride + ci2 + 1, d = ri2 * stride + ci2 + 1;
      indices.push(a, b, c, a, c, d);
    }
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
function createTornShoulderGeometry(){
  var rng = mulberry32(911);
  var radialSegments = 14;
  var rings = [
    { y: 0.59, rx: 0.115, rz: 0.115, tatter: 0 },
    { y: 0.53, rx: 0.215, rz: 0.195, tatter: 0 },
    { y: 0.45, rx: 0.245, rz: 0.215, tatter: 0.015 },
    { y: 0.37, rx: 0.235, rz: 0.210, tatter: 0.065 }
  ];
  var positions = [], uvs = [], indices = [];
  var arcHalf = Math.PI * 0.86, stride = radialSegments + 1;
  for (var ri = 0; ri < rings.length; ri++){
    var r = rings[ri];
    var v = 1 - ri / (rings.length - 1);
    for (var ci = 0; ci <= radialSegments; ci++){
      var u = ci / radialSegments;
      var theta = (u - 0.5) * 2 * arcHalf;
      var jag = r.tatter > 0 ? ((ci % 2 === 0 ? -1 : 0.25) * r.tatter * (0.65 + rng() * 0.65)) : 0;
      positions.push(Math.sin(theta) * r.rx, r.y + jag, -Math.cos(theta) * r.rz);
      uvs.push(u, v);
    }
  }
  for (var ri2 = 0; ri2 < rings.length - 1; ri2++){
    for (var ci2 = 0; ci2 < radialSegments; ci2++){
      var a = ri2 * stride + ci2, b = (ri2 + 1) * stride + ci2;
      var c = (ri2 + 1) * stride + ci2 + 1, d = ri2 * stride + ci2 + 1;
      indices.push(a, d, c, a, c, b);
    }
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function drawVeinBranch(opts){
  var ctx = opts.ctx;
  var x = opts.x, y = opts.y, angle = opts.angle;
  var length = opts.length, width = opts.width;
  var color = opts.color;
  var glowColor = opts.glowColor || '#1f7a39';
  var glow = opts.glow !== undefined ? opts.glow : 0.18;
  var alpha = opts.alpha !== undefined ? opts.alpha : 0.9;
  var spread = opts.spread !== undefined ? opts.spread : 0.48;
  var stepLen = opts.stepLen !== undefined ? opts.stepLen : 10;
  var branchProb = opts.branchProb !== undefined ? opts.branchProb : 0.34;
  var rng = opts.rng;
  var wrapW = opts.wrapWidth || ctx.canvas.width;
  var steps = Math.max(2, Math.floor(length / stepLen));
  var curX = x, curY = y, curAng = angle;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (var i = 0; i < steps; i++){
    var t = i / steps;
    var w = Math.max(0.65, width * (1 - t * 0.55));
    curAng += (rng() - 0.5) * spread;
    var nx = curX + Math.cos(curAng) * stepLen;
    var ny = curY + Math.sin(curAng) * stepLen;
    var offsets = [0];
    if (curX < 28 || nx < 28) offsets.push(wrapW);
    if (curX > wrapW - 28 || nx > wrapW - 28) offsets.push(-wrapW);
    for (var oi = 0; oi < offsets.length; oi++){
      var ox = offsets[oi];
      if (glow > 0){
        ctx.save();
        ctx.globalAlpha = alpha * glow;
        ctx.strokeStyle = glowColor;
        ctx.lineWidth = w * 2.5;
        ctx.beginPath(); ctx.moveTo(curX + ox, curY); ctx.lineTo(nx + ox, ny); ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(curX + ox, curY); ctx.lineTo(nx + ox, ny); ctx.stroke();
      ctx.restore();
    }
    if (i > 0 && i < steps - 1 && width > 0.85 && rng() < branchProb){
      var dirSign = rng() < 0.5 ? 1 : -1;
      drawVeinBranch({
        ctx: ctx, x: nx, y: ny, angle: curAng + dirSign * (0.35 + rng() * 0.48),
        length: length * 0.58, width: w * 0.68,
        color: color, glowColor: glowColor, glow: glow, alpha: alpha * 0.9,
        spread: spread, stepLen: stepLen, branchProb: branchProb * 0.72,
        rng: rng, wrapWidth: wrapW
      });
    }
    curX = nx; curY = ny;
    if (curX < 0) curX += wrapW;
    if (curX >= wrapW) curX -= wrapW;
  }
}

function createMutatorTextures(maxAnisotropy){
  var aniso = Math.max(1, Math.min(8, maxAnisotropy || 1));
  var SIZE = 256;
  var allTextures = [];
  function prepTex(canvas, repeatWrap){
    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = repeatWrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = aniso;
    if ('colorSpace' in tex && THREE.SRGBColorSpace !== undefined) tex.colorSpace = THREE.SRGBColorSpace;
    allTextures.push(tex);
    return tex;
  }
  function makeSkinPair(seed, primaryCol, primaryGlow, secondaryCol, secondaryGlow, secondaryChance, tipBlue){
    var rng = mulberry32(seed);
    var colCan = document.createElement('canvas'); colCan.width = colCan.height = SIZE;
    var cCtx = colCan.getContext('2d');
    var emCan = document.createElement('canvas'); emCan.width = emCan.height = SIZE;
    var eCtx = emCan.getContext('2d');

    cCtx.fillStyle = '#28362a';
    cCtx.fillRect(0, 0, SIZE, SIZE);
    eCtx.fillStyle = '#000000';
    eCtx.fillRect(0, 0, SIZE, SIZE);

    // Organic dark grey-green skin mottling (wrapped horizontally)
    for (var mi = 0; mi < 110; mi++){
      var mx = rng() * SIZE, my = rng() * SIZE, mr = 6 + rng() * 18;
      var dark = rng() < 0.55;
      var grad = cCtx.createRadialGradient(mx, my, 0, mx, my, mr);
      grad.addColorStop(0, dark ? 'rgba(22,32,24,0.34)' : 'rgba(62,84,64,0.24)');
      grad.addColorStop(1, 'rgba(32,46,35,0)');
      cCtx.fillStyle = grad;
      cCtx.beginPath(); cCtx.arc(mx, my, mr, 0, Math.PI * 2); cCtx.fill();
      if (mx < mr){
        cCtx.beginPath(); cCtx.arc(mx + SIZE, my, mr, 0, Math.PI * 2); cCtx.fill();
      } else if (mx > SIZE - mr){
        cCtx.beginPath(); cCtx.arc(mx - SIZE, my, mr, 0, Math.PI * 2); cCtx.fill();
      }
    }

    // Evenly spaced grid of thin branching veins covering front, back, sides, top, bottom
    var cols = 5, rows = 5;
    var cw = SIZE / cols, ch = SIZE / rows;
    for (var gy = 0; gy < rows; gy++){
      for (var gx = 0; gx < cols; gx++){
        var ox = (gx + 0.18 + rng() * 0.64) * cw;
        var oy = (gy + 0.18 + rng() * 0.64) * ch;
        var rays = 2 + (rng() < 0.35 ? 1 : 0);
        for (var ri = 0; ri < rays; ri++){
          var useSec = rng() < secondaryChance;
          var vCol = useSec ? secondaryCol : primaryCol;
          var gCol = useSec ? secondaryGlow : primaryGlow;
          var ang = (ri / rays) * Math.PI * 2 + (rng() - 0.5) * 1.1;
          var len = 34 + rng() * 24;
          var w = 1.45 + rng() * 0.7;
          drawVeinBranch({
            ctx: cCtx, x: ox, y: oy, angle: ang, length: len, width: w,
            color: vCol, glowColor: gCol, glow: 0.18, alpha: 0.72,
            spread: 0.48, stepLen: 10, branchProb: 0.34, rng: rng, wrapWidth: SIZE
          });
          drawVeinBranch({
            ctx: eCtx, x: ox, y: oy, angle: ang, length: len, width: w * 0.95,
            color: vCol, glowColor: gCol, glow: 0.24, alpha: 0.92,
            spread: 0.48, stepLen: 10, branchProb: 0.34, rng: rng, wrapWidth: SIZE
          });
        }
      }
    }

    if (tipBlue){
      var tGradC = cCtx.createLinearGradient(0, SIZE * 0.65, 0, SIZE);
      tGradC.addColorStop(0, 'rgba(0,180,255,0)');
      tGradC.addColorStop(1, 'rgba(18,210,255,0.68)');
      cCtx.fillStyle = tGradC;
      cCtx.fillRect(0, SIZE * 0.65, SIZE, SIZE * 0.35);

      var tGradE = eCtx.createLinearGradient(0, SIZE * 0.68, 0, SIZE);
      tGradE.addColorStop(0, 'rgba(0,210,255,0)');
      tGradE.addColorStop(1, 'rgba(0,220,255,0.85)');
      eCtx.fillStyle = tGradE;
      eCtx.fillRect(0, SIZE * 0.68, SIZE, SIZE * 0.32);
    }

    return {
      map: prepTex(colCan, true),
      emissive: prepTex(emCan, true)
    };
  }

  var torsoPair = makeSkinPair(101, '#2aff66', '#1f7a39', '#14d8ff', '#0b5c7a', 0.22, false);
  var armPair   = makeSkinPair(202, '#14d8ff', '#0e5d7a', '#2aff66', '#1f7a39', 0.30, false);
  var handPair  = makeSkinPair(303, '#14d8ff', '#0e5d7a', '#2aff66', '#1f7a39', 0.32, true);
  var legPair   = makeSkinPair(404, '#14d8ff', '#0e5d7a', '#2aff66', '#1f7a39', 0.30, false);
  var footPair  = makeSkinPair(505, '#14d8ff', '#0e5d7a', '#2aff66', '#1f7a39', 0.32, true);

  // Coat map
  var coatCan = document.createElement('canvas'); coatCan.width = coatCan.height = SIZE;
  var cg = coatCan.getContext('2d');
  var cRng = mulberry32(606);
  cg.fillStyle = '#25272e'; cg.fillRect(0, 0, SIZE, SIZE);
  for (var wi = 0; wi < 120; wi++){
    cg.fillStyle = cRng() < 0.5 ? 'rgba(18,20,24,0.35)' : 'rgba(64,68,78,0.22)';
    cg.fillRect(cRng() * SIZE, cRng() * SIZE, 8 + cRng() * 28, 2 + cRng() * 6);
  }
  cg.strokeStyle = 'rgba(72,76,86,0.25)'; cg.lineWidth = 1;
  for (var li = 0; li < SIZE; li += 8){
    cg.beginPath(); cg.moveTo(0, li); cg.lineTo(SIZE, li); cg.stroke();
  }
  var fGrad = cg.createLinearGradient(0, SIZE * 0.72, 0, SIZE);
  fGrad.addColorStop(0, 'rgba(14,15,18,0)');
  fGrad.addColorStop(1, 'rgba(12,13,16,0.68)');
  cg.fillStyle = fGrad; cg.fillRect(0, SIZE * 0.72, SIZE, SIZE * 0.28);
  var coatMap = prepTex(coatCan, true);

  // Patch map
  var patCan = document.createElement('canvas'); patCan.width = patCan.height = 128;
  var pg = patCan.getContext('2d');
  pg.fillStyle = '#363a44'; pg.fillRect(0, 0, 128, 128);
  pg.strokeStyle = '#6f7785'; pg.lineWidth = 3; pg.setLineDash([7, 5]);
  pg.strokeRect(8, 8, 112, 112);
  var patchMap = prepTex(patCan, false);

  // Contact shadow map
  var shCan = document.createElement('canvas'); shCan.width = shCan.height = 128;
  var sg = shCan.getContext('2d');
  var sGrad = sg.createRadialGradient(64, 64, 4, 64, 64, 62);
  sGrad.addColorStop(0, 'rgba(0,0,0,0.55)');
  sGrad.addColorStop(0.6, 'rgba(0,0,0,0.22)');
  sGrad.addColorStop(1, 'rgba(0,0,0,0)');
  sg.fillStyle = sGrad; sg.fillRect(0, 0, 128, 128);
  var contactShadowMap = prepTex(shCan, false);

  // Plasma glow map
  var plCan = document.createElement('canvas'); plCan.width = plCan.height = 128;
  var plg = plCan.getContext('2d');
  var pGrad = plg.createRadialGradient(64, 64, 2, 64, 64, 62);
  pGrad.addColorStop(0, 'rgba(255,255,255,1)');
  pGrad.addColorStop(0.24, 'rgba(110,255,235,0.92)');
  pGrad.addColorStop(0.55, 'rgba(42,255,102,0.45)');
  pGrad.addColorStop(1, 'rgba(0,217,255,0)');
  plg.fillStyle = pGrad; plg.fillRect(0, 0, 128, 128);
  var plasmaGlowMap = prepTex(plCan, false);

  return {
    torsoMap: torsoPair.map, torsoEmissive: torsoPair.emissive,
    armMap: armPair.map, armEmissive: armPair.emissive,
    handMap: handPair.map, handEmissive: handPair.emissive,
    legMap: legPair.map, legEmissive: legPair.emissive,
    footMap: footPair.map, footEmissive: footPair.emissive,
    coatMap: coatMap, patchMap: patchMap,
    contactShadowMap: contactShadowMap, plasmaGlowMap: plasmaGlowMap,
    dispose: function(){
      for (var i = 0; i < allTextures.length; i++) allTextures[i].dispose();
    }
  };
}
var _mutatorTextures = null;
function getMutatorTextures(){
  if (_mutatorTextures) return _mutatorTextures;
  var maxAniso = (renderer && renderer.capabilities) ? renderer.capabilities.getMaxAnisotropy() : 1;
  _mutatorTextures = createMutatorTextures(maxAniso);
  return _mutatorTextures;
}

function createPlasmaEmitter(glowMap){
  var TENDRIL_COUNT = 6, TENDRIL_SEGMENTS = 10, ARC_COUNT = 6, ARC_SEGMENTS = 5, PARTICLE_COUNT = 36;
  var group = new THREE.Group();
  group.visible = false;
  var disposablesGeo = [], disposablesMat = [];

  var coreMat = new THREE.SpriteMaterial({
    map: glowMap, color: 0x00d9ff, transparent: true, opacity: 0,
    depthWrite: false, blending: THREE.AdditiveBlending
  });
  disposablesMat.push(coreMat);
  var coreSprite = new THREE.Sprite(coreMat);
  coreSprite.scale.set(0.11, 0.11, 1);
  group.add(coreSprite);

  var haloMat = new THREE.SpriteMaterial({
    map: glowMap, color: 0x2aff66, transparent: true, opacity: 0,
    depthWrite: false, blending: THREE.AdditiveBlending
  });
  disposablesMat.push(haloMat);
  var haloSprite = new THREE.Sprite(haloMat);
  haloSprite.scale.set(0.24, 0.24, 1);
  group.add(haloSprite);

  var tendrils = [];
  for (var ti = 0; ti < TENDRIL_COUNT; ti++){
    var tPos = new Float32Array(TENDRIL_SEGMENTS * 3);
    var tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
    var tMat = new THREE.LineBasicMaterial({
      color: ti % 2 === 0 ? 0x2aff66 : 0x00d9ff,
      transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending
    });
    disposablesGeo.push(tGeo); disposablesMat.push(tMat);
    var tLine = new THREE.Line(tGeo, tMat);
    tLine.frustumCulled = false;
    group.add(tLine);
    tendrils.push({
      line: tLine, geo: tGeo, mat: tMat, arr: tPos,
      phase: (ti / TENDRIL_COUNT) * Math.PI * 2,
      freq: 2.2 + (ti % 3) * 0.7,
      radius: 0.045 + (ti % 4) * 0.022
    });
  }

  var arcs = [];
  for (var ai = 0; ai < ARC_COUNT; ai++){
    var aPos = new Float32Array(ARC_SEGMENTS * 3);
    var aGeo = new THREE.BufferGeometry();
    aGeo.setAttribute('position', new THREE.BufferAttribute(aPos, 3));
    var aMat = new THREE.LineBasicMaterial({
      color: ai % 2 === 0 ? 0x55ffff : 0x4dff88,
      transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending
    });
    disposablesGeo.push(aGeo); disposablesMat.push(aMat);
    var aLine = new THREE.Line(aGeo, aMat);
    aLine.frustumCulled = false;
    group.add(aLine);
    arcs.push({ line: aLine, geo: aGeo, mat: aMat, arr: aPos, timer: ai * 0.017 });
  }

  var pPos = new Float32Array(PARTICLE_COUNT * 3);
  var pCol = new Float32Array(PARTICLE_COUNT * 3);
  var pMeta = [];
  var pRng = mulberry32(1979);
  for (var pi = 0; pi < PARTICLE_COUNT; pi++){
    var isGreen = pi % 2 === 0;
    pCol[pi * 3]     = isGreen ? 0.17 : 0.0;
    pCol[pi * 3 + 1] = isGreen ? 1.0  : 0.85;
    pCol[pi * 3 + 2] = isGreen ? 0.42 : 1.0;
    pMeta.push({
      life: pRng(),
      speed: 1.1 + pRng() * 1.4,
      vx: (pRng() - 0.5) * 0.22,
      vy: (pRng() - 0.5) * 0.18
    });
  }
  var pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  var pMat = new THREE.PointsMaterial({
    map: glowMap, size: 0.095, vertexColors: true,
    transparent: true, opacity: 0, depthWrite: false,
    blending: THREE.AdditiveBlending, sizeAttenuation: true
  });
  disposablesGeo.push(pGeo); disposablesMat.push(pMat);
  var points = new THREE.Points(pGeo, pMat);
  points.frustumCulled = false;
  group.add(points);

  var arcSeed = 881;
  function update(time, dt, intensity){
    var safeDt = Math.min(0.05, Math.max(0.0001, dt || 0.016));
    var inten = Math.max(0, Math.min(1.5, intensity || 0));
    if (inten <= 0.015){
      group.visible = false;
      coreMat.opacity = 0;
      haloMat.opacity = 0;
      return;
    }
    group.visible = true;
    var lightPulse = inten * (1.35 + 0.35 * Math.sin(time * 16));
    coreMat.opacity = Math.min(1, 0.72 * lightPulse);
    var cs = 0.11 * (0.85 + 0.35 * lightPulse);
    coreSprite.scale.set(cs, cs, 1);
    haloMat.opacity = Math.min(0.75, 0.42 * lightPulse);
    var hs = 0.26 * (0.9 + 0.32 * lightPulse);
    haloSprite.scale.set(hs, hs, 1);

    // Streaming forward (+Z) tendrils
    var reach = 0.65 + 0.65 * inten;
    for (var ti2 = 0; ti2 < tendrils.length; ti2++){
      var td = tendrils[ti2];
      td.mat.opacity = Math.min(0.95, 0.68 * inten);
      var arr = td.arr;
      for (var s = 0; s < TENDRIL_SEGMENTS; s++){
        var frac = s / (TENDRIL_SEGMENTS - 1);
        var z = frac * reach;
        var taper = Math.sin(frac * Math.PI * 0.85);
        var ang = td.phase + frac * 5.2 - time * 11.5 * (td.freq * 0.45);
        var rad = td.radius * taper * (0.75 + 0.45 * inten);
        arr[s * 3]     = Math.cos(ang) * rad;
        arr[s * 3 + 1] = Math.sin(ang) * rad * 0.75;
        arr[s * 3 + 2] = z;
      }
      td.geo.attributes.position.needsUpdate = true;
    }

    // Crackling forward (+Z) plasma arcs
    for (var ai2 = 0; ai2 < arcs.length; ai2++){
      var ac = arcs[ai2];
      ac.timer -= safeDt;
      ac.mat.opacity = Math.min(1, 0.78 * inten);
      if (ac.timer <= 0){
        ac.timer = 0.035 + (ai2 % 3) * 0.014;
        arcSeed = (arcSeed * 1664525 + 1013904223) >>> 0;
        var r2 = mulberry32(arcSeed + ai2 * 31);
        var aReach = 0.48 + 0.56 * inten;
        var baseAng = r2() * Math.PI * 2;
        var aArr = ac.arr;
        for (var as = 0; as < ARC_SEGMENTS; as++){
          var af = as / (ARC_SEGMENTS - 1);
          var jit = Math.sin(af * Math.PI) * 0.095;
          aArr[as * 3]     = Math.cos(baseAng) * 0.05 * af + (r2() - 0.5) * jit;
          aArr[as * 3 + 1] = Math.sin(baseAng) * 0.05 * af + (r2() - 0.5) * jit;
          aArr[as * 3 + 2] = af * aReach;
        }
        ac.geo.attributes.position.needsUpdate = true;
      }
    }

    // Sparks streaming horizontally forward (+Z) out of the open palm
    pMat.opacity = Math.min(1, 0.88 * inten);
    for (var pi2 = 0; pi2 < PARTICLE_COUNT; pi2++){
      var pm = pMeta[pi2];
      pm.life = (pm.life + safeDt * pm.speed) % 1;
      var life = pm.life;
      var distF = life * 0.92 * (0.6 + 0.4 * inten);
      pPos[pi2 * 3]     = pm.vx * life;
      pPos[pi2 * 3 + 1] = pm.vy * life;
      pPos[pi2 * 3 + 2] = distF;
    }
    pGeo.attributes.position.needsUpdate = true;
  }

  function dispose(){
    for (var i = 0; i < disposablesGeo.length; i++) disposablesGeo[i].dispose();
    for (var j = 0; j < disposablesMat.length; j++) disposablesMat[j].dispose();
  }

  return { group: group, update: update, dispose: dispose };
}

var _stdZombieHeight = null;
function getStandardZombieHeight(){
  if (_stdZombieHeight !== null) return _stdZombieHeight;
  var stdMesh = makeStandardZombieMesh();
  stdMesh.updateMatrixWorld(true);
  var box = new THREE.Box3().setFromObject(stdMesh);
  _stdZombieHeight = box.max.y - box.min.y;
  return _stdZombieHeight;
}

function buildMutator(textures){
  var group = new THREE.Group();
  var inner = new THREE.Group();
  group.add(inner);
  group.userData.inner = inner;

  var localGeos = [], localMats = [];
  function trackGeo(g){ localGeos.push(g); return g; }
  function trackMat(m){ localMats.push(m); return m; }

  var torsoSkinMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.torsoMap, emissiveMap: textures.torsoEmissive,
    emissive: 0x2aff66, emissiveIntensity: 0.78,
    roughness: 0.94, metalness: 0.06, envMapIntensity: 0.28, flatShading: true
  }));
  var skinMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.armMap, emissiveMap: textures.armEmissive,
    emissive: 0x2aff66, emissiveIntensity: 0.78,
    roughness: 0.94, metalness: 0.06, envMapIntensity: 0.28, flatShading: true
  }));
  var legSkinMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.legMap, emissiveMap: textures.legEmissive,
    emissive: 0x2aff66, emissiveIntensity: 0.78,
    roughness: 0.94, metalness: 0.06, envMapIntensity: 0.28, flatShading: true
  }));
  var handSkinMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.handMap, emissiveMap: textures.handEmissive,
    emissive: 0x2aff66, emissiveIntensity: 0.78,
    roughness: 0.94, metalness: 0.06, envMapIntensity: 0.28, flatShading: true
  }));
  var footSkinMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.footMap, emissiveMap: textures.footEmissive,
    emissive: 0x2aff66, emissiveIntensity: 0.78,
    roughness: 0.94, metalness: 0.06, envMapIntensity: 0.28, flatShading: true
  }));
  var skinMat2 = trackMat(new THREE.MeshStandardMaterial({
    map: textures.torsoMap, emissiveMap: textures.torsoEmissive,
    emissive: 0x1e6f42, emissiveIntensity: 0.6,
    roughness: 0.96, metalness: 0.06, envMapIntensity: 0.28, flatShading: true
  }));
  var coatMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.coatMap, color: 0xffffff, emissive: 0x3b3b42, emissiveIntensity: 0.08,
    roughness: 0.72, metalness: 0.08, side: THREE.DoubleSide, envMapIntensity: 0.34
  }));
  var liningMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x15161a, roughness: 0.9, metalness: 0.04, side: THREE.DoubleSide
  }));
  var patchMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.patchMap, color: 0xffffff, roughness: 0.85, metalness: 0.05
  }));
  var eyeGlowMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x003a1f, emissive: 0x33ff66, emissiveIntensity: 2.2, roughness: 0.3, metalness: 0.0
  }));
  var pupilGlowMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xb8ffcf }));
  var shadowFaceMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x080c09, roughness: 0.98, metalness: 0.0
  }));
  var mouthMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x050806, roughness: 0.95
  }));
  var teethMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x9aa896, roughness: 0.7
  }));
  var fingerTipMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x14a8e8, emissive: 0x00d9ff, emissiveIntensity: 1.15, roughness: 0.72, flatShading: true
  }));
  var toeTipMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x14d25e, emissive: 0x00ff44, emissiveIntensity: 1.15, roughness: 0.75, flatShading: true
  }));

  var HIPY = 0.88;
  var hips = new THREE.Group(); hips.position.y = HIPY; inner.add(hips);

  // Single pelvis under torso bridging hips & legs
  var pelvisGeo = trackGeo(createLoftedGeometry([
    { y:  0.055, rx: 0.135, rz: 0.145 },
    { y:  0.000, rx: 0.155, rz: 0.140 },
    { y: -0.065, rx: 0.125, rz: 0.115 },
    { y: -0.105, rx: 0.075, rz: 0.078 }
  ], 10, true, true, 23));
  var pelvisMesh = new THREE.Mesh(pelvisGeo, skinMat2);
  pelvisMesh.castShadow = true;
  hips.add(pelvisMesh);

  // Connected legs (hip -> thigh -> knee -> shin -> ankle -> foot + blue/green toes)
  var hipBallGeo = trackGeo(new THREE.SphereGeometry(0.074, 7, 5));
  var thighGeo = trackGeo(createLoftedGeometry([
    { y:  0.00, rx: 0.074, rz: 0.076 },
    { y: -0.18, rx: 0.068, rz: 0.070, jitter: 0.04 },
    { y: -0.41, rx: 0.055, rz: 0.058 }
  ], 8, true, true, 31));
  var kneeBallGeo = trackGeo(new THREE.SphereGeometry(0.058, 7, 5));
  var shinGeo = trackGeo(createLoftedGeometry([
    { y:  0.00, rx: 0.058, rz: 0.060 },
    { y: -0.16, rx: 0.054, rz: 0.058, jitter: 0.04 },
    { y: -0.39, rx: 0.042, rz: 0.045 }
  ], 8, true, true, 37));
  var ankleBallGeo = trackGeo(new THREE.SphereGeometry(0.044, 6, 4));
  var footGeo = trackGeo(new THREE.BoxGeometry(0.095, 0.056, 0.21));
  var toeGeo = trackGeo(new THREE.ConeGeometry(0.016, 0.052, 5));

  function makeLeg(side){
    var hip = new THREE.Group(); hip.position.set(0.102 * side, -0.02, 0); hips.add(hip);
    hip.add(new THREE.Mesh(hipBallGeo, legSkinMat));
    var thigh = new THREE.Mesh(thighGeo, legSkinMat); thigh.castShadow = true; hip.add(thigh);
    var knee = new THREE.Group(); knee.position.set(0, -0.41, 0); hip.add(knee);
    knee.add(new THREE.Mesh(kneeBallGeo, legSkinMat));
    var shin = new THREE.Mesh(shinGeo, legSkinMat); shin.castShadow = true; knee.add(shin);
    var ankle = new THREE.Group(); ankle.position.set(0, -0.39, 0); knee.add(ankle);
    ankle.add(new THREE.Mesh(ankleBallGeo, footSkinMat));
    var foot = new THREE.Mesh(footGeo, footSkinMat);
    foot.position.set(0, -0.032, 0.045); ankle.add(foot);
    for (var ti = 0; ti < 3; ti++){
      var toe = new THREE.Mesh(toeGeo, toeTipMat);
      toe.rotation.x = Math.PI / 2;
      toe.position.set((ti - 1) * 0.026, -0.036, 0.165);
      ankle.add(toe);
    }
    return { hip: hip, knee: knee, ankle: ankle };
  }
  var legL = makeLeg(-1), legR = makeLeg(1);

  // Torso (exact verbatim loft rings)
  var torso = new THREE.Group(); torso.position.set(0, 0.03, 0); hips.add(torso);
  var torsoGeo = trackGeo(createLoftedGeometry([
    { y:  0.61,  rx: 0.06,  rz: 0.085 },
    { y:  0.57,  rx: 0.13,  rz: 0.16 },
    { y:  0.48,  rx: 0.175, rz: 0.19 },
    { y:  0.36,  rx: 0.185, rz: 0.21 },
    { y:  0.24,  rx: 0.185, rz: 0.205 },
    { y:  0.09,  rx: 0.17,  rz: 0.185 },
    { y:  0.0,   rx: 0.14,  rz: 0.15 },
    { y: -0.075, rx: 0.095, rz: 0.105 }
  ], 10, true, true, 41));
  var chestMesh = new THREE.Mesh(torsoGeo, torsoSkinMat);
  chestMesh.castShadow = true;
  torso.add(chestMesh);

  // Tattered coat skirt + lining + patches + torn shoulder mantle + collar flaps
  var coat = new THREE.Mesh(trackGeo(createTatteredCoatSkirtGeometry()), coatMat);
  coat.position.y = 0.015;
  coat.castShadow = true;
  torso.add(coat);

  var coatLining = new THREE.Mesh(trackGeo(createCoatLiningGeometry()), liningMat);
  coatLining.position.y = 0.015;
  torso.add(coatLining);

  var shoulderMantle = new THREE.Mesh(trackGeo(createTornShoulderGeometry()), coatMat);
  shoulderMantle.castShadow = true;
  torso.add(shoulderMantle);

  var patchGeo = trackGeo(new THREE.BoxGeometry(0.082, 0.076, 0.009));
  [
    { p: [-0.21, -0.18,  0.12], ry: -0.95, rx:  0.10 },
    { p: [ 0.21, -0.22,  0.11], ry:  0.95, rx:  0.08 },
    { p: [-0.14, -0.32, -0.19], ry: -0.58, rx: -0.12 },
    { p: [ 0.12, -0.14, -0.20], ry:  0.45, rx: -0.08 },
    { p: [ 0.00, -0.35, -0.25], ry:  0.05, rx: -0.14 },
    { p: [-0.19,  0.42, -0.12], ry: -0.95, rx: -0.10 }
  ].forEach(function(ps){
    var pm = new THREE.Mesh(patchGeo, patchMat);
    pm.position.set(ps.p[0], ps.p[1], ps.p[2]);
    pm.rotation.set(ps.rx, ps.ry, 0);
    torso.add(pm);
  });

  var collarGeo = trackGeo(new THREE.ConeGeometry(0.11, 0.18, 4));
  [
    { p: [-0.135, 0.565,  0.03], rx:  0.28, rz:  0.52 },
    { p: [ 0.135, 0.565,  0.03], rx:  0.28, rz: -0.52 },
    { p: [-0.08,  0.575, -0.11], rx: -0.45, rz:  0.30 },
    { p: [ 0.08,  0.575, -0.11], rx: -0.45, rz: -0.30 }
  ].forEach(function(cf){
    var cm = new THREE.Mesh(collarGeo, coatMat);
    cm.position.set(cf.p[0], cf.p[1], cf.p[2]);
    cm.rotation.set(cf.rx, 0, cf.rz);
    torso.add(cm);
  });

  // Neck + Head + Pointed Hood + Shadowed Face + Mouth + Glowing Green Eyes
  var neck = new THREE.Group(); neck.position.set(0, 0.57, 0.01); torso.add(neck);
  var neckMesh = new THREE.Mesh(trackGeo(createLoftedGeometry([
    { y:  0.14, rx: 0.064, rz: 0.068 },
    { y:  0.05, rx: 0.062, rz: 0.066 },
    { y: -0.04, rx: 0.072, rz: 0.078 }
  ], 8, true, true, 53)), torsoSkinMat);
  neck.add(neckMesh);

  var headG = new THREE.Group(); headG.position.set(0, 0.21, 0.015); neck.add(headG);
  var headGeo = trackGeo(createLoftedGeometry([
    { y:  0.08,  rx: 0.12,  rz: 0.1 },
    { y:  0.045, rx: 0.135, rz: 0.135 },
    { y:  0.0,   rx: 0.125, rz: 0.14 },
    { y: -0.05,  rx: 0.12,  rz: 0.135 },
    { y: -0.11,  rx: 0.1,   rz: 0.11 },
    { y: -0.16,  rx: 0.07,  rz: 0.075 }
  ], 10, true, true, 61));
  var headMesh = new THREE.Mesh(headGeo, skinMat2);
  headMesh.castShadow = true;
  headG.add(headMesh);

  // Shadowed face recess inside hood
  var faceShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.165, 0.17)), shadowFaceMat);
  faceShadow.position.set(0, -0.02, 0.124);
  headG.add(faceShadow);

  // Visible mouth + teeth slit
  var mouth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.074, 0.026, 0.022)), mouthMat);
  mouth.position.set(0, -0.082, 0.126);
  headG.add(mouth);
  for (var mt = 0; mt < 4; mt++){
    var tooth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.011, 0.011, 0.012)), teethMat);
    tooth.position.set(-0.022 + mt * 0.015, -0.074, 0.136);
    headG.add(tooth);
  }

  // Glowing green eyes + bright pupils
  var eyeGeo = trackGeo(new THREE.SphereGeometry(0.022, 7, 5));
  var pupilGeo = trackGeo(new THREE.SphereGeometry(0.010, 5, 4));
  [-1, 1].forEach(function(sd){
    var eye = new THREE.Mesh(eyeGeo, eyeGlowMat);
    eye.position.set(sd * 0.042, -0.008, 0.130);
    eye.scale.set(1.15, 0.72, 0.75);
    headG.add(eye);
    var pup = new THREE.Mesh(pupilGeo, pupilGlowMat);
    pup.position.set(sd * 0.042, -0.008, 0.144);
    headG.add(pup);
  });

  // Pointed hood (verbatim ConeGeometry(0.21, 0.4, 6, 1, false) scaled (1.4, 1, 0.6) + tip ConeGeometry(0.09, 0.5, 8))
  var hood = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.21, 0.4, 6, 1, false)), coatMat);
  hood.scale.set(1.4, 1, 0.6);
  hood.position.set(0, 0.02, -0.025);
  hood.rotation.x = -0.34;
  hood.castShadow = true;
  headG.add(hood);

  var hoodTip = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.09, 0.5, 8)), coatMat);
  hoodTip.position.set(0, 0.09, -0.21);
  hoodTip.rotation.x = -1.28;
  hoodTip.castShadow = true;
  headG.add(hoodTip);

  var hoodBacking = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.118, 0.022, 6, 12)), liningMat);
  hoodBacking.position.set(0, -0.022, 0.072);
  hoodBacking.scale.set(0.92, 1.04, 0.65);
  headG.add(hoodBacking);

  // Connected arms with tattered sleeves, articulated hands, blue-tipped fingers, and palm plasma emitters
  var shBallGeo = trackGeo(new THREE.SphereGeometry(0.064, 7, 5));
  var upperArmGeo = trackGeo(createLoftedGeometry([
    { y:  0.00, rx: 0.058, rz: 0.058 },
    { y: -0.14, rx: 0.052, rz: 0.052, jitter: 0.04 },
    { y: -0.26, rx: 0.044, rz: 0.044 }
  ], 8, true, true, 71));
  var sleeveGeo = trackGeo(createTatteredSleeveGeometry());
  var elBallGeo = trackGeo(new THREE.SphereGeometry(0.048, 6, 5));
  var forearmGeo = trackGeo(createLoftedGeometry([
    { y:  0.00, rx: 0.048, rz: 0.048 },
    { y: -0.12, rx: 0.044, rz: 0.044, jitter: 0.04 },
    { y: -0.24, rx: 0.036, rz: 0.038 }
  ], 8, true, true, 79));
  var wrBallGeo = trackGeo(new THREE.SphereGeometry(0.038, 6, 4));
  var palmGeo = trackGeo(new THREE.BoxGeometry(0.068, 0.082, 0.034));
  var fingerBaseGeo = trackGeo(new THREE.CylinderGeometry(0.009, 0.011, 0.044, 5));
  var fingerTipGeo = trackGeo(new THREE.ConeGeometry(0.0095, 0.034, 5));

  function makeArm(side){
    var sh = new THREE.Group(); sh.position.set(0.205 * side, 0.50, 0); torso.add(sh);
    sh.add(new THREE.Mesh(shBallGeo, skinMat));
    var sleeve = new THREE.Mesh(sleeveGeo, coatMat); sleeve.castShadow = true; sh.add(sleeve);
    var uArm = new THREE.Mesh(upperArmGeo, skinMat); uArm.castShadow = true; sh.add(uArm);
    var el = new THREE.Group(); el.position.set(0, -0.26, 0); sh.add(el);
    el.add(new THREE.Mesh(elBallGeo, skinMat));
    var fArm = new THREE.Mesh(forearmGeo, skinMat); fArm.castShadow = true; el.add(fArm);
    var wrist = new THREE.Group(); wrist.position.set(0, -0.24, 0); el.add(wrist);
    wrist.add(new THREE.Mesh(wrBallGeo, handSkinMat));
    var hand = new THREE.Mesh(palmGeo, handSkinMat);
    hand.position.set(0, -0.042, 0);
    wrist.add(hand);
    for (var fi = 0; fi < 4; fi++){
      var fx = (fi - 1.5) * 0.016;
      var fb = new THREE.Mesh(fingerBaseGeo, handSkinMat);
      fb.position.set(fx, -0.10, 0.004);
      fb.rotation.x = 0.22;
      wrist.add(fb);
      var ft = new THREE.Mesh(fingerTipGeo, fingerTipMat);
      ft.position.set(fx, -0.132, 0.014);
      ft.rotation.x = Math.PI + 0.35;
      wrist.add(ft);
    }
    var thumbB = new THREE.Mesh(fingerBaseGeo, handSkinMat);
    thumbB.position.set(-side * 0.038, -0.055, 0.022);
    thumbB.rotation.z = side * 0.55;
    wrist.add(thumbB);
    var thumbT = new THREE.Mesh(fingerTipGeo, fingerTipMat);
    thumbT.position.set(-side * 0.052, -0.082, 0.028);
    thumbT.rotation.set(Math.PI + 0.2, 0, side * 0.55);
    wrist.add(thumbT);

    var plasma = createPlasmaEmitter(textures.plasmaGlowMap);
    plasma.group.position.set(0, -0.062, 0.028);
    plasma.group.rotation.x = Math.PI / 2;
    wrist.add(plasma.group);

    return { sh: sh, el: el, wrist: wrist, hand: hand, plasma: plasma };
  }
  var armL = makeArm(-1), armR = makeArm(1);

  var baseTorsoX = 0.06;
  torso.rotation.x = baseTorsoX;
  armL.el.rotation.x = -0.26;
  armR.el.rotation.x = -0.26;

  // Scale exact total height to equal the Standard Zombie's height with feet planted at y = 0
  var targetH = getStandardZombieHeight();
  group.updateMatrixWorld(true);
  var bbox = new THREE.Box3().setFromObject(inner);
  var rawH = bbox.max.y - bbox.min.y;
  if (rawH > 0.1){
    var normScale = targetH / rawH;
    inner.scale.set(normScale, normScale, normScale);
    inner.position.y = -bbox.min.y * normScale;
  }

  group.userData.parts = { armL: armL.sh, armR: armR.sh, legL: legL.hip, legR: legR.hip, head: headG, torso: torso };
  group.userData.upper = torso;
  group.userData.hipsG = hips;
  group.userData.hipY = HIPY;
  group.userData.baseTorsoX = baseTorsoX;
  group.userData.baseElbowL = -0.26;
  group.userData.baseElbowR = -0.26;
  group.userData.sub = {
    elbowL: armL.el, elbowR: armR.el, wristL: armL.wrist, wristR: armR.wrist,
    kneeL: legL.knee, kneeR: legR.knee, ankleL: legL.ankle, ankleR: legR.ankle, neck: neck
  };

  var rightPlasmaLevel = 0, leftPlasmaLevel = 0;
  var rightRaiseMix = 0, leftRaiseMix = 0;

  function update(mode, time, dt, walkPhase, isMoving){
    var safeDt = Math.min(0.05, Math.max(0.0001, dt || 0.016));
    var t = time || 0;
    var targetRightPlasma = (mode === 'MUTATION_ONE_HAND' || mode === 'MUTATION_TWO_HAND') ? 1.0 : 0.0;
    var targetLeftPlasma  = (mode === 'MUTATION_TWO_HAND') ? 1.0 : 0.0;

    rightPlasmaLevel = THREE.MathUtils.damp(rightPlasmaLevel, targetRightPlasma, 9.0, safeDt);
    leftPlasmaLevel  = THREE.MathUtils.damp(leftPlasmaLevel,  targetLeftPlasma,  9.0, safeDt);
    rightRaiseMix    = THREE.MathUtils.damp(rightRaiseMix,    targetRightPlasma, 8.5, safeDt);
    leftRaiseMix     = THREE.MathUtils.damp(leftRaiseMix,     targetLeftPlasma,  8.5, safeDt);

    // Pulsating / fading neon veins across body
    var channelBoost = Math.max(rightPlasmaLevel, leftPlasmaLevel);
    var veinPulse = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(t * 3.1));
    var emInt = 0.52 + veinPulse * 0.62 + channelBoost * 0.75;
    torsoSkinMat.emissiveIntensity = emInt;
    skinMat.emissiveIntensity = emInt;
    legSkinMat.emissiveIntensity = emInt;
    handSkinMat.emissiveIntensity = emInt;
    footSkinMat.emissiveIntensity = emInt;
    skinMat2.emissiveIntensity = 0.40 + veinPulse * 0.42 + channelBoost * 0.45;
    eyeGlowMat.emissiveIntensity = 1.9 + 0.55 * Math.sin(t * 4.2) + channelBoost * 0.8;

    // Torso lean & idle breathing
    var breath = Math.sin(t * 2.4) * 0.025;
    var torsoPitch = baseTorsoX + 0.14 * Math.max(rightRaiseMix, leftRaiseMix) + breath * 0.5;
    torso.rotation.x = torsoPitch;
    headG.rotation.x = -0.06 * Math.max(rightRaiseMix, leftRaiseMix) + Math.sin(t * 1.9) * 0.03;

    // Legs (walking stride when moving, planted stance when channeling or idle)
    var w = walkPhase || 0;
    var moveMix = isMoving && channelBoost < 0.25 ? 1 : 0;
    var legSwing = Math.sin(w) * 0.52 * moveMix;
    legL.hip.rotation.x = -legSwing;
    legR.hip.rotation.x =  legSwing;
    legL.knee.rotation.x = Math.max(0, -Math.sin(w)) * 0.52 * moveMix + 0.06;
    legR.knee.rotation.x = Math.max(0,  Math.sin(w)) * 0.52 * moveMix + 0.06;

    // Arms: blend smoothly between relaxed/walking pose and raised forward (+Z) palm channeling pose
    var idleArmL = legSwing * 0.8 - 0.10 + breath;
    var idleArmR = -legSwing * 0.8 - 0.10 - breath;
    var idleElb  = -0.26 - moveMix * 0.18;

    var castShX = -1.42 - torsoPitch + Math.sin(t * 8.0) * 0.03 * channelBoost;
    var castElX = -0.15;

    armL.sh.rotation.x = THREE.MathUtils.lerp(idleArmL, castShX, leftRaiseMix);
    armL.sh.rotation.z = THREE.MathUtils.lerp(0.08, -0.12, leftRaiseMix);
    armL.el.rotation.x = THREE.MathUtils.lerp(idleElb, castElX, leftRaiseMix);
    armL.wrist.rotation.x = THREE.MathUtils.lerp(0, 0.0, leftRaiseMix);

    armR.sh.rotation.x = THREE.MathUtils.lerp(idleArmR, castShX, rightRaiseMix);
    armR.sh.rotation.z = THREE.MathUtils.lerp(-0.08, 0.12, rightRaiseMix);
    armR.el.rotation.x = THREE.MathUtils.lerp(idleElb, castElX, rightRaiseMix);
    armR.wrist.rotation.x = THREE.MathUtils.lerp(0, 0.0, rightRaiseMix);

    // Cancel cumulative X pitch so plasma emitter local +Z ALWAYS points horizontally forward (+Z), never upward
    var totalLeftPitch  = torso.rotation.x + armL.sh.rotation.x + armL.el.rotation.x + armL.wrist.rotation.x;
    var totalRightPitch = torso.rotation.x + armR.sh.rotation.x + armR.el.rotation.x + armR.wrist.rotation.x;
    armL.plasma.group.rotation.x = -totalLeftPitch;
    armR.plasma.group.rotation.x = -totalRightPitch;

    armR.plasma.update(t, safeDt, rightPlasmaLevel);
    armL.plasma.update(t, safeDt, leftPlasmaLevel);
  }

  function dispose(){
    armL.plasma.dispose();
    armR.plasma.dispose();
    for (var i = 0; i < localGeos.length; i++) localGeos[i].dispose();
    for (var j = 0; j < localMats.length; j++) localMats[j].dispose();
  }

  return { group: group, update: update, dispose: dispose };
}
var _mutatorPrewarmGuard = null;
function prewarmMutatorShaders(){
  if (!renderer || !scene || !camera) return;
  if (_mutatorPrewarmGuard && _mutatorPrewarmGuard.dispose){
    _mutatorPrewarmGuard.dispose();
    _mutatorPrewarmGuard = null;
  }
  var textures = getMutatorTextures();
  if (typeof renderer.initTexture === 'function'){
    var tKeys = Object.keys(textures);
    for (var ti = 0; ti < tKeys.length; ti++){
      var tex = textures[tKeys[ti]];
      if (tex && tex.isTexture) renderer.initTexture(tex);
    }
  }
  var mut = buildMutator(textures);
  var lbl = makeLabelSprite('MUTATOR', '#5cffb0');
  lbl.position.y = 2.45; lbl.scale.set(2.5, 0.62, 1);
  mut.group.add(lbl);
  var hb = makeHpBar(1.2);
  hb.visible = true;
  hb.position.y = 2.22;
  mut.group.add(hb);
  // Activate both palm plasma emitters so SpriteMaterial, LineBasicMaterial, PointsMaterial & plasmaGlowMap compile/upload
  mut.update('MUTATION_TWO_HAND', 0.25, 0.05, 0, false);
  mut.group.traverse(function(obj){
    obj.frustumCulled = false;
    if (obj.material){
      var mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (var mi = 0; mi < mats.length; mi++){
        if (mats[mi].transparent && mats[mi].opacity === 0) mats[mi].opacity = 0.01;
      }
    }
  });
  var fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
  mut.group.position.copy(camera.position).addScaledVector(fwd, 2.5);
  mut.group.scale.set(0.001, 0.001, 0.001);
  mut.group.updateMatrixWorld(true);
  scene.add(mut.group);
  if (renderer.shadowMap && renderer.shadowMap.enabled) renderer.shadowMap.needsUpdate = true;
  renderer.compile(scene, camera);
  renderer.render(scene, camera);
  renderer.clear();
  scene.remove(mut.group);
  // Keep materials alive off-scene so Three.js programCache retains the compiled Mutator & plasma WebGLPrograms
  _mutatorPrewarmGuard = mut;
  if (renderer.shadowMap && renderer.shadowMap.enabled) renderer.shadowMap.needsUpdate = true;
}
function animatePerson(mesh, walk, speedFactor){
  var p = mesh.userData.parts; if (!p || !p.armL) return;
  var sf = speedFactor || 1;
  var sw = Math.sin(walk) * 0.55 * sf;
  p.armL.rotation.x = sw; p.armR.rotation.x = -sw;
  p.legL.rotation.x = -sw; p.legR.rotation.x = sw;
  var sub = mesh.userData.sub;
  if (sub && sub.kneeL){
    var s1 = Math.sin(walk);
    sub.kneeL.rotation.x = Math.max(0, -s1) * 0.55 * sf + 0.04;
    sub.kneeR.rotation.x = Math.max(0,  s1) * 0.55 * sf + 0.04;
    var bElL = mesh.userData.baseElbowL !== undefined ? mesh.userData.baseElbowL : -0.18;
    var bElR = mesh.userData.baseElbowR !== undefined ? mesh.userData.baseElbowR : -0.18;
    if (sub.elbowL) sub.elbowL.rotation.x = bElL - Math.max(0, -sw) * 0.28;
    if (sub.elbowR) sub.elbowR.rotation.x = bElR - Math.max(0,  sw) * 0.28;
  }
}
function faceDir(mesh, dir){ mesh.rotation.y = Math.atan2(Math.cos(dir), Math.sin(dir)); }

/* ============================================================
   ZONE 2 PARK PLAYGROUND — KID ANIMATIONS & DISMOUNT-FLEE
   Zero per-frame allocations; all 7 kids remain standard
   infectable S.humans civilians (total population = 150).
   ============================================================ */
var _pgV1 = new THREE.Vector3(), _pgV2 = new THREE.Vector3(), _pgV3 = new THREE.Vector3();
var _pgX = new THREE.Vector3(), _pgY = new THREE.Vector3(), _pgZ = new THREE.Vector3();
var _pgUp = new THREE.Vector3(0, 1, 0);
var _pgM4 = new THREE.Matrix4();
var _pgQ1 = new THREE.Quaternion(), _pgQ2 = new THREE.Quaternion();
var _pgPt = { x: 0, z: 0, dir: 0 };

var PG_PAD_Y = 0.115;
var PG_PLAT_Y = 1.225;
var PG_SEAT_OFF = 0.585;
var PG_CHUTE_ANG = Math.atan2(1.085, 2.10);
var PG_CHUTE_SIN = Math.sin(PG_CHUTE_ANG);
var PG_CHUTE_COS = Math.cos(PG_CHUTE_ANG);

var PG_SLIDE_LOOP = [
  [0.00,  3.18],
  [-0.95, 3.12],
  [-1.38, 1.15],
  [-1.38,-0.70],
  [-1.28,-1.84],
  [0.00, -1.84]
];
var PG_SLIDE_LENS = (function(){
  var acc = [0], tot = 0;
  for (var i = 1; i < PG_SLIDE_LOOP.length; i++){
    var dx = PG_SLIDE_LOOP[i][0] - PG_SLIDE_LOOP[i - 1][0];
    var dz = PG_SLIDE_LOOP[i][1] - PG_SLIDE_LOOP[i - 1][1];
    tot += Math.sqrt(dx * dx + dz * dz);
    acc.push(tot);
  }
  return { acc: acc, tot: tot };
})();

var PG_DOME_HOLDS = [
  [-2.25, 0.42],
  [-1.10, 0.86],
  [ 0.10, 1.22],
  [ 1.28, 0.84],
  [ 2.35, 0.46],
  [ 3.05, 0.72]
];

function _pgClamp(v, a, b){ return v < a ? a : (v > b ? b : v); }
function _pgLerp(a, b, t){ return a + (b - a) * t; }
function _pgSmooth(t){ t = _pgClamp(t, 0, 1); return t * t * (3 - 2 * t); }
function _pgSmoother(t){ t = _pgClamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); }
function _pgWrapAng(a){
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}
function _pgLerpAng(a, b, t){ return a + _pgWrapAng(b - a) * t; }
function _pgFrom3X(x3){ return x3 / SCALE + WORLD.w / 2; }
function _pgFrom3Z(z3){ return z3 / SCALE + WORLD.h / 2; }
function _pgYawForDir(dir){ return Math.atan2(Math.cos(dir), Math.sin(dir)); }

function _pgSlideSurface(pgz3, lz, out){
  out.y = 0.638 + 0.05 * PG_CHUTE_COS - lz * PG_CHUTE_SIN;
  out.z = pgz3 + 1.807 + 0.05 * PG_CHUTE_SIN + lz * PG_CHUTE_COS;
}
var _pgSlideTmp = { y: 0, z: 0 };

function _pgWalkAroundPt(pgx3, pgz3, u, out){
  var tot = PG_SLIDE_LENS.tot, acc = PG_SLIDE_LENS.acc;
  var d = _pgClamp(u, 0, 1) * tot;
  var idx = 0;
  for (var i = 1; i < acc.length; i++){
    if (d <= acc[i] || i === acc.length - 1){ idx = i - 1; break; }
  }
  var segLen = Math.max(0.0001, acc[idx + 1] - acc[idx]);
  var f = _pgClamp((d - acc[idx]) / segLen, 0, 1);
  var p0 = PG_SLIDE_LOOP[idx], p1 = PG_SLIDE_LOOP[idx + 1];
  out.x = pgx3 + _pgLerp(p0[0], p1[0], f);
  out.z = pgz3 + _pgLerp(p0[1], p1[1], f);
  out.dir = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
}

function resetKidRigPose(mesh){
  if (!mesh || !mesh.userData) return;
  var ud = mesh.userData, p = ud.parts, sub = ud.sub;
  mesh.rotation.order = 'XYZ';
  mesh.rotation.set(0, mesh.rotation.y, 0);
  if (ud.hipsG){ ud.hipsG.position.set(0, ud.hipY || 0.90, 0); ud.hipsG.rotation.set(0, 0, 0); }
  if (p){
    if (p.torso) p.torso.rotation.set(ud.baseTorsoX || 0, 0, 0);
    if (p.head) p.head.rotation.set(0, 0, 0);
    if (p.armL) p.armL.rotation.set(0, 0, 0);
    if (p.armR) p.armR.rotation.set(0, 0, 0);
    if (p.legL) p.legL.rotation.set(0, 0, 0);
    if (p.legR) p.legR.rotation.set(0, 0, 0);
  }
  if (sub){
    if (sub.neck) sub.neck.rotation.set(0, 0, 0);
    if (sub.elbowL) sub.elbowL.rotation.set(ud.baseElbowL !== undefined ? ud.baseElbowL : -0.18, 0, 0);
    if (sub.elbowR) sub.elbowR.rotation.set(ud.baseElbowR !== undefined ? ud.baseElbowR : -0.18, 0, 0);
    if (sub.kneeL) sub.kneeL.rotation.set(0, 0, 0);
    if (sub.kneeR) sub.kneeR.rotation.set(0, 0, 0);
  }
}

function initPlaygroundState(){
  if (!S) return;
  S.playground = {
    swings: [
      { angle: 0.32, angVel: 0.75, phase: 0.15, freq: 1.92, amp: 0.72, occupied: true },
      { angle: -0.48, angVel: -0.50, phase: 2.05, freq: 1.76, amp: 0.64, occupied: true }
    ],
    seesaw: {
      tilt: 0.0, angVel: 0, phase: 0.35, speed: 1.45, maxTilt: 0.275,
      occupiedL: true, occupiedR: true
    },
    kids: {}
  };
}

function assignPlaygroundKid(h, slot){
  if (!h || !S) return;
  if (!S.playground) initPlaygroundState();
  var eq = window.__pgEquipRefs;
  h.pAxis = null; h.pPlan = null; h.pAction = null; h.crossing = false;
  h.inPark = true; h.parkRect = PARK;
  h.pgSlot = slot;
  h.pgPhase = 'playing';
  h.pgT = 0;
  h.pgSafeT = 0;
  h.pgReturnT = 0;
  h.pgSub = '';
  h.pgSubT = 0;
  h.pgDismountDur = 0.45;
  h.pgStartX3 = 0; h.pgStartY3 = PG_PAD_Y; h.pgStartZ3 = 0;
  h.pgExitX3 = 0;  h.pgExitY3 = PG_PAD_Y;  h.pgExitZ3 = 0;
  h.pgStartPitch = 0; h.pgStartYaw = 0; h.pgExitDir = 0;
  h.pgDomeIdx = 0; h.pgDomePause = false; h.pgDomeTheta = PG_DOME_HOLDS[0][0]; h.pgDomePhi = PG_DOME_HOLDS[0][1];
  h.pgSlideStage = 'climb'; h.pgSlideU = 0.25;
  h.pgQStart = new THREE.Quaternion();
  if (slot === 'swing0'){
    S.playground.kids.swing0 = h;
    if (eq){ h.x = eq.swx - 0.65 / SCALE; h.y = eq.swy; }
  } else if (slot === 'swing1'){
    S.playground.kids.swing1 = h;
    if (eq){ h.x = eq.swx + 0.65 / SCALE; h.y = eq.swy; }
  } else if (slot === 'slide'){
    S.playground.kids.slide = h;
    if (eq){ h.x = eq.pgx; h.y = eq.pgy - 22; }
  } else if (slot === 'seesaw0'){
    S.playground.kids.seesaw0 = h;
    if (eq){ h.x = eq.ssx - 0.96 / SCALE; h.y = eq.ssy; }
  } else if (slot === 'seesaw1'){
    S.playground.kids.seesaw1 = h;
    if (eq){ h.x = eq.ssx + 0.96 / SCALE; h.y = eq.ssy; }
  } else if (slot === 'dome'){
    S.playground.kids.dome = h;
    if (eq){ h.x = eq.cdx - 16; h.y = eq.cdy - 14; }
  } else if (slot === 'tower'){
    S.playground.kids.tower = h;
    if (eq){ h.x = eq.pgx + 0.44 / SCALE; h.y = eq.pgy; }
  }
  clampWorldBounds(h, h.r);
}

function detachPlaygroundKid(h){
  if (!h || !h.pgSlot || !S || !S.playground) return;
  var pg = S.playground, slot = h.pgSlot;
  if (pg.kids[slot] === h) delete pg.kids[slot];
  if (slot === 'swing0') pg.swings[0].occupied = false;
  if (slot === 'swing1') pg.swings[1].occupied = false;
  if (slot === 'seesaw0') pg.seesaw.occupiedL = false;
  if (slot === 'seesaw1') pg.seesaw.occupiedR = false;
  if (h.mesh) resetKidRigPose(h.mesh);
  h.pgSlot = null;
  h.pgPhase = null;
}

function finishPlaygroundDismount(h){
  if (!h) return;
  var pt = freeNear(_pgFrom3X(h.pgExitX3), _pgFrom3Z(h.pgExitZ3), h.r + 3);
  h.x = pt.x; h.y = pt.y;
  clampWorld(h, h.r);
  h.dir = h.pgExitDir;
  h.pgPhase = 'fled';
  h.pgSafeT = 0;
  h.pgReturnT = 0;
  h.inPark = true; h.parkRect = PARK;
  h.wt = 0;
  h.panicT = Math.max(h.panicT || 0, 4.5 + Math.random() * 1.5);
  if (h.mesh){
    h.mesh.position.set(to3X(h.x), 0, to3Z(h.y));
    resetKidRigPose(h.mesh);
    faceDir(h.mesh, h.dir);
  }
}

function _pgEntrySpot3(slot, eq, out){
  var pgx3 = to3X(eq.pgx), pgz3 = to3Z(eq.pgy);
  var swx3 = to3X(eq.swx), swz3 = to3Z(eq.swy);
  var ssx3 = to3X(eq.ssx), ssz3 = to3Z(eq.ssy);
  var cdx3 = to3X(eq.cdx), cdz3 = to3Z(eq.cdy);
  if (slot === 'swing0'){ out.x = swx3 - 0.65; out.z = swz3 + 1.12; out.dir = -Math.PI / 2; }
  else if (slot === 'swing1'){ out.x = swx3 + 0.65; out.z = swz3 + 1.12; out.dir = -Math.PI / 2; }
  else if (slot === 'slide'){ out.x = pgx3; out.z = pgz3 - 1.84; out.dir = Math.PI / 2; }
  else if (slot === 'seesaw0'){ out.x = ssx3 - 1.06; out.z = ssz3 + 0.86; out.dir = -Math.PI / 2; }
  else if (slot === 'seesaw1'){ out.x = ssx3 + 1.06; out.z = ssz3 + 0.86; out.dir = -Math.PI / 2; }
  else if (slot === 'dome'){
    var th = PG_DOME_HOLDS[0][0];
    out.x = cdx3 + Math.cos(th) * 1.66; out.z = cdz3 + Math.sin(th) * 1.66;
    out.dir = Math.atan2(-Math.sin(th), -Math.cos(th));
  } else {
    out.x = pgx3 + 0.08; out.z = pgz3 - 1.84; out.dir = Math.PI / 2;
  }
}

function _pgWorldPosForSlot(h, pg, eq, out){
  var slot = h.pgSlot;
  var pgx3 = to3X(eq.pgx), pgz3 = to3Z(eq.pgy);
  var swx3 = to3X(eq.swx), swz3 = to3Z(eq.swy);
  var ssx3 = to3X(eq.ssx), ssz3 = to3Z(eq.ssy);
  var cdx3 = to3X(eq.cdx), cdz3 = to3Z(eq.cdy);
  if (slot === 'swing0' || slot === 'swing1'){
    var si = slot === 'swing0' ? 0 : 1;
    var sw = pg.swings[si];
    out.x = swx3 + (si === 0 ? -0.65 : 0.65);
    out.y = 2.15 - (1.50 + PG_SEAT_OFF) * Math.cos(sw.angle);
    out.z = swz3 - (1.50 + PG_SEAT_OFF) * Math.sin(sw.angle);
    out.dir = Math.PI / 2;
    out.pitch = sw.angle;
  } else if (slot === 'seesaw0' || slot === 'seesaw1'){
    var endS = slot === 'seesaw0' ? -1 : 1;
    var tl = pg.seesaw.tilt;
    out.x = ssx3 + endS * 0.96 * Math.cos(tl) - 0.07 * Math.sin(tl);
    var seatY = 0.58 + endS * 0.96 * Math.sin(tl) + 0.07 * Math.cos(tl);
    out.y = seatY - PG_SEAT_OFF;
    out.z = ssz3;
    out.dir = endS < 0 ? 0 : Math.PI;
    out.pitch = 0;
  } else if (slot === 'slide'){
    var st = h.pgSlideStage, u = h.pgSlideU;
    if (st === 'climb'){
      out.x = pgx3;
      if (u < 0.16){
        out.y = PG_PAD_Y;
        out.z = _pgLerp(pgz3 - 1.84, pgz3 - 1.40, u / 0.16);
      } else {
        var cu = (u - 0.16) / 0.84;
        out.y = PG_PAD_Y + cu * 1.11;
        out.z = pgz3 - 1.40 + cu * 0.62;
      }
      out.dir = Math.PI / 2; out.pitch = 0;
    } else if (st === 'topWalkSit'){
      if (u < 0.72){
        var wu = u / 0.72;
        out.x = pgx3 - Math.sin(wu * Math.PI) * 0.16;
        out.y = PG_PLAT_Y;
        out.z = pgz3 + _pgLerp(-0.78, 0.66, wu);
        out.dir = Math.PI / 2; out.pitch = 0;
      } else {
        var su = _pgSmooth((u - 0.72) / 0.28);
        _pgSlideSurface(pgz3, -1.04, _pgSlideTmp);
        out.x = pgx3;
        out.y = _pgLerp(PG_PLAT_Y, _pgSlideTmp.y - PG_SEAT_OFF, su);
        out.z = _pgLerp(pgz3 + 0.66, _pgSlideTmp.z, su);
        out.dir = Math.PI / 2; out.pitch = _pgLerp(0, 0.10, su);
      }
    } else if (st === 'slideDown'){
      var gu = 0.22 * u + 0.78 * u * u;
      var lz = _pgLerp(-1.04, 1.08, gu);
      _pgSlideSurface(pgz3, lz, _pgSlideTmp);
      out.x = pgx3; out.y = _pgSlideTmp.y - PG_SEAT_OFF; out.z = _pgSlideTmp.z;
      out.dir = Math.PI / 2; out.pitch = 0.10;
    } else if (st === 'landRecover'){
      _pgSlideSurface(pgz3, 1.08, _pgSlideTmp);
      var lu = _pgSmooth(Math.min(1, u / 0.45));
      out.x = pgx3;
      out.y = _pgLerp(_pgSlideTmp.y - PG_SEAT_OFF, PG_PAD_Y, lu);
      out.z = _pgLerp(_pgSlideTmp.z, pgz3 + 3.18, lu);
      out.dir = Math.PI / 2; out.pitch = _pgLerp(0.10, 0, lu);
    } else {
      _pgWalkAroundPt(pgx3, pgz3, u, _pgPt);
      out.x = _pgPt.x; out.y = PG_PAD_Y; out.z = _pgPt.z;
      out.dir = _pgPt.dir; out.pitch = 0;
    }
  } else if (slot === 'dome'){
    var cp = Math.cos(h.pgDomePhi), sp = Math.sin(h.pgDomePhi);
    var ux = cp * Math.cos(h.pgDomeTheta), uy = sp, uz = cp * Math.sin(h.pgDomeTheta);
    out.x = cdx3 + ux * 1.30;
    out.y = Math.max(PG_PAD_Y, 0.35 + uy * 1.30 - 0.50);
    out.z = cdz3 + uz * 1.30;
    out.dir = Math.atan2(uz, ux);
    out.pitch = 0;
  } else if (slot === 'tower'){
    out.x = pgx3 + 0.44;
    out.y = PG_PLAT_Y;
    out.z = pgz3 + 0.04;
    out.dir = -0.15;
    out.pitch = 0;
  }
}
var _pgPosTmp = { x: 0, y: 0, z: 0, dir: 0, pitch: 0 };

function triggerPlaygroundDismount(h, threatX, threatY){
  if (!h || !h.pgSlot || h.pgPhase === 'dismount' || h.pgPhase === 'fled') return;
  var pg = S && S.playground, eq = window.__pgEquipRefs;
  if (!pg || !eq){ finishPlaygroundDismount(h); return; }
  var slot = h.pgSlot;
  var pgx3 = to3X(eq.pgx), pgz3 = to3Z(eq.pgy);
  var swx3 = to3X(eq.swx), swz3 = to3Z(eq.swy);
  var ssx3 = to3X(eq.ssx), ssz3 = to3Z(eq.ssy);
  var cdx3 = to3X(eq.cdx), cdz3 = to3Z(eq.cdy);
  var tx3 = to3X(threatX), tz3 = to3Z(threatY);

  /* Check if kid is already safely on the ground outside prop colliders */
  if (h.pgPhase === 'returning'){
    h.pgPhase = 'fled';
    h.pgSafeT = 0;
    h.panicT = Math.max(h.panicT || 0, 4.5 + Math.random() * 1.5);
    return;
  }
  _pgWorldPosForSlot(h, pg, eq, _pgPosTmp);
  if (h.mesh){
    h.pgQStart.copy(h.mesh.quaternion);
    h.pgStartPitch = h.mesh.rotation.x || 0;
    h.pgStartYaw = h.mesh.rotation.y || 0;
  } else {
    h.pgStartPitch = _pgPosTmp.pitch || 0;
    h.pgStartYaw = _pgYawForDir(_pgPosTmp.dir || 0);
  }
  h.pgStartX3 = _pgPosTmp.x;
  h.pgStartY3 = _pgPosTmp.y;
  h.pgStartZ3 = _pgPosTmp.z;
  h.pgPhase = 'dismount';
  h.pgT = 0;
  h.pgSubT = 0;
  h.panicT = Math.max(h.panicT || 0, 4.5 + Math.random() * 1.5);

  if (slot === 'swing0' || slot === 'swing1'){
    var si = slot === 'swing0' ? 0 : 1;
    pg.swings[si].occupied = false;
    h.pgSub = Math.abs(pg.swings[si].angle) > 0.34 ? 'slowing' : 'hop';
    h.pgDismountDur = 0.36;
    var sideZ = (tz3 > swz3) ? -1.14 : 1.14;
    h.pgExitX3 = swx3 + (si === 0 ? -0.68 : 0.68);
    h.pgExitY3 = PG_PAD_Y;
    h.pgExitZ3 = swz3 + sideZ;
    h.pgExitDir = Math.atan2(h.pgExitZ3 - tz3, h.pgExitX3 - tx3);
  } else if (slot === 'seesaw0' || slot === 'seesaw1'){
    var endS = slot === 'seesaw0' ? -1 : 1;
    if (slot === 'seesaw0') pg.seesaw.occupiedL = false;
    else pg.seesaw.occupiedR = false;
    h.pgSub = 'stepoff';
    h.pgDismountDur = 0.40;
    var escZ = (tz3 > ssz3) ? -0.86 : 0.86;
    h.pgExitX3 = ssx3 + endS * 1.06;
    h.pgExitY3 = PG_PAD_Y;
    h.pgExitZ3 = ssz3 + escZ;
    h.pgExitDir = Math.atan2(h.pgExitZ3 - tz3, h.pgExitX3 - tx3);
    /* Seesaw partner immediately dismounts too */
    var pSlot = slot === 'seesaw0' ? 'seesaw1' : 'seesaw0';
    var partner = pg.kids[pSlot];
    if (partner && partner.pgPhase !== 'dismount' && partner.pgPhase !== 'fled'){
      triggerPlaygroundDismount(partner, threatX, threatY);
    }
  } else if (slot === 'slide'){
    var sSideX = (tx3 > pgx3) ? -0.92 : 0.92;
    if (h.pgSlideStage === 'walkAround'){
      /* Already on ground walking around west side of slide: switch right to flee */
      h.pgExitX3 = h.pgStartX3; h.pgExitY3 = PG_PAD_Y; h.pgExitZ3 = h.pgStartZ3;
      h.pgExitDir = Math.atan2(h.pgStartZ3 - tz3, h.pgStartX3 - tx3);
      finishPlaygroundDismount(h);
      return;
    } else if (h.pgSlideStage === 'climb'){
      h.pgSub = 'ladderDown';
      h.pgDismountDur = Math.max(0.24, 0.44 * h.pgSlideU);
      h.pgExitX3 = pgx3; h.pgExitY3 = PG_PAD_Y; h.pgExitZ3 = pgz3 - 1.84;
      h.pgExitDir = Math.atan2(h.pgExitZ3 - tz3, h.pgExitX3 - tx3);
    } else if (h.pgSlideStage === 'topWalkSit'){
      if (tz3 < pgz3){
        h.pgSub = 'fastSlide';
        h.pgDismountDur = 0.56;
        h.pgExitX3 = pgx3 + sSideX; h.pgExitY3 = PG_PAD_Y; h.pgExitZ3 = pgz3 + 3.22;
      } else {
        h.pgSub = 'fastLadder';
        h.pgDismountDur = 0.56;
        h.pgExitX3 = pgx3; h.pgExitY3 = PG_PAD_Y; h.pgExitZ3 = pgz3 - 1.84;
      }
      h.pgExitDir = Math.atan2(h.pgExitZ3 - tz3, h.pgExitX3 - tx3);
    } else if (h.pgSlideStage === 'slideDown'){
      h.pgSub = 'finishSlide';
      h.pgDismountDur = Math.max(0.22, (1 - h.pgSlideU) * 0.48);
      h.pgExitX3 = pgx3 + sSideX; h.pgExitY3 = PG_PAD_Y; h.pgExitZ3 = pgz3 + 3.22;
      h.pgExitDir = Math.atan2(h.pgExitZ3 - tz3, h.pgExitX3 - tx3);
    } else {
      h.pgSub = 'stepLand';
      h.pgDismountDur = 0.24;
      h.pgExitX3 = pgx3 + sSideX; h.pgExitY3 = PG_PAD_Y; h.pgExitZ3 = pgz3 + 3.22;
      h.pgExitDir = Math.atan2(h.pgExitZ3 - tz3, h.pgExitX3 - tx3);
    }
  } else if (slot === 'dome'){
    h.pgSub = 'scramble';
    h.pgDismountDur = 0.48;
    var escTheta = Math.atan2(cdz3 - tz3, cdx3 - tx3);
    h.pgExitTheta = escTheta;
    h.pgExitX3 = cdx3 + Math.cos(escTheta) * 1.66;
    h.pgExitY3 = PG_PAD_Y;
    h.pgExitZ3 = cdz3 + Math.sin(escTheta) * 1.66;
    h.pgExitDir = Math.atan2(h.pgExitZ3 - tz3, h.pgExitX3 - tx3);
  } else if (slot === 'tower'){
    var tSideX = (tx3 > pgx3) ? -0.92 : 0.92;
    if (tz3 < pgz3){
      h.pgSub = 'fastSlide';
      h.pgExitX3 = pgx3 + tSideX; h.pgExitY3 = PG_PAD_Y; h.pgExitZ3 = pgz3 + 3.22;
    } else {
      h.pgSub = 'fastLadder';
      h.pgExitX3 = pgx3; h.pgExitY3 = PG_PAD_Y; h.pgExitZ3 = pgz3 - 1.84;
    }
    h.pgDismountDur = 0.64;
    h.pgExitDir = Math.atan2(h.pgExitZ3 - tz3, h.pgExitX3 - tx3);
  }
}

function updatePlaygroundKids(dt){
  if (!S || !S.playground || !window.__pgEquipRefs) return;
  var pg = S.playground, eq = window.__pgEquipRefs;
  var pgx3 = to3X(eq.pgx), pgz3 = to3Z(eq.pgy);
  var cdx3 = to3X(eq.cdx), cdz3 = to3Z(eq.cdy);

  /* 1. Update swings physics (harmonic pump when occupied, smooth spring-damper settle when empty/slowing) */
  for (var si = 0; si < 2; si++){
    var sw = pg.swings[si];
    var sh = pg.kids[si === 0 ? 'swing0' : 'swing1'];
    if (sh && sh.pgPhase === 'playing' && sw.occupied){
      sw.phase += dt * sw.freq;
      var targetAng = sw.amp * Math.sin(sw.phase) + 0.035 * Math.sin(sw.phase * 2.0 + si);
      var targetVel = sw.amp * sw.freq * Math.cos(sw.phase);
      sw.angle = _pgLerp(sw.angle, targetAng, Math.min(1, dt * 8));
      sw.angVel = targetVel;
    } else {
      var accel = -14.0 * sw.angle - 5.2 * sw.angVel;
      sw.angVel += accel * dt;
      sw.angle += sw.angVel * dt;
      if (Math.abs(sw.angle) < 0.002 && Math.abs(sw.angVel) < 0.005){ sw.angle = 0; sw.angVel = 0; }
    }
  }

  /* 2. Update seesaw physics (smooth rhythmic plateau tilt when both riding, damped settle when dismounting) */
  var ss = pg.seesaw;
  var s0 = pg.kids.seesaw0, s1 = pg.kids.seesaw1;
  var ssPlaying = !!(s0 && s1 && s0.pgPhase === 'playing' && s1.pgPhase === 'playing' && ss.occupiedL && ss.occupiedR);
  if (ssPlaying){
    ss.phase += dt * ss.speed;
    var sWave = Math.sin(ss.phase);
    var tTilt = ss.maxTilt * (Math.tanh(1.60 * sWave) / Math.tanh(1.60));
    ss.angVel = (tTilt - ss.tilt) / Math.max(0.001, dt);
    ss.tilt = tTilt;
  } else {
    var sAcc = -16.0 * ss.tilt - 6.0 * ss.angVel;
    ss.angVel += sAcc * dt;
    ss.tilt += ss.angVel * dt;
    if (Math.abs(ss.tilt) < 0.002 && Math.abs(ss.angVel) < 0.005){ ss.tilt = 0; ss.angVel = 0; }
  }

  /* 3. Update each playground kid state + threat checks */
  var slots = ['swing0', 'swing1', 'slide', 'seesaw0', 'seesaw1', 'dome', 'tower'];
  var tp = S.player;
  var pAlive = !!(tp && tp.hp > 0 && !S.demoEnding);
  var zPark = nearest(S.zombies, { x: PARK.cx, y: PARK.cy });
  var zdPark = zPark ? dist(zPark, { x: PARK.cx, y: PARK.cy }) : 1e9;
  var pdPark = pAlive ? dist(tp, { x: PARK.cx, y: PARK.cy }) : 1e9;

  for (var ki = 0; ki < slots.length; ki++){
    var slot = slots[ki], h = pg.kids[slot];
    if (!h) continue;
    if (h.kind !== 'civ'){ detachPlaygroundKid(h); continue; }

    var threat = nearest(S.zombies, h);
    var td = threat ? dist(h, threat) : 1e9;
    var pd = pAlive ? dist(h, tp) : 1e9;
    var nw = (S.wrecks && S.wrecks.length) ? nearest(S.wrecks, h) : null;
    var wd = nw ? dist(h, nw) : 1e9;

    var infectionActive = !!(S.outbreakStarted || (S.zombies && S.zombies.length > 0));
    var nearestThreat = null;
    var triggered = false;
    if (infectionActive){
      if (td < 225){ triggered = true; nearestThreat = threat; }
      else if (pd < 185){ triggered = true; nearestThreat = tp; }
      else if (wd < 210){ triggered = true; nearestThreat = nw; }
      else if (h.panicT > 0){
        triggered = true;
        nearestThreat = (td < pd && threat) ? threat : (nw && wd < pd ? nw : tp);
      }
    }

    if (triggered && (h.pgPhase === 'playing' || h.pgPhase === 'remount' || h.pgPhase === 'returning')){
      var tx = nearestThreat ? nearestThreat.x : tp.x;
      var ty = nearestThreat ? nearestThreat.y : tp.y;
      panicNearby(h.x, h.y, 220, 4.0);
      triggerPlaygroundDismount(h, tx, ty);
      continue;
    }

    if (h.pgPhase === 'playing'){
      h.pgT += dt;
      if (slot === 'slide'){
        if (h.pgSlideStage === 'climb'){
          h.pgSlideU += dt * 0.56;
          if (h.pgSlideU >= 1){ h.pgSlideU = 0; h.pgSlideStage = 'topWalkSit'; }
        } else if (h.pgSlideStage === 'topWalkSit'){
          h.pgSlideU += dt * 0.52;
          if (h.pgSlideU >= 1){ h.pgSlideU = 0; h.pgSlideStage = 'slideDown'; }
        } else if (h.pgSlideStage === 'slideDown'){
          h.pgSlideU += dt * 0.82;
          if (h.pgSlideU >= 1){ h.pgSlideU = 0; h.pgSlideStage = 'landRecover'; }
        } else if (h.pgSlideStage === 'landRecover'){
          h.pgSlideU += dt * 1.45;
          if (h.pgSlideU >= 1){ h.pgSlideU = 0; h.pgSlideStage = 'walkAround'; }
        } else {
          h.pgSlideU += dt * (1.26 / PG_SLIDE_LENS.tot);
          if (h.pgSlideU >= 1){ h.pgSlideU = 0; h.pgSlideStage = 'climb'; }
        }
      } else if (slot === 'dome'){
        if (h.pgDomePause){
          h.pgSubT += dt;
          if (h.pgSubT >= 1.35){
            h.pgDomePause = false;
            h.pgSubT = 0;
            h.pgDomeFromIdx = h.pgDomeIdx;
            h.pgDomeIdx = (h.pgDomeIdx + 1) % PG_DOME_HOLDS.length;
          }
        } else {
          h.pgSubT += dt / 2.05;
          if (h.pgSubT >= 1){
            h.pgSubT = 0;
            h.pgDomePause = true;
            h.pgDomeTheta = PG_DOME_HOLDS[h.pgDomeIdx][0];
            h.pgDomePhi = PG_DOME_HOLDS[h.pgDomeIdx][1];
          } else {
            var du = _pgSmooth(h.pgSubT);
            var hA = PG_DOME_HOLDS[h.pgDomeFromIdx !== undefined ? h.pgDomeFromIdx : 0];
            var hB = PG_DOME_HOLDS[h.pgDomeIdx];
            h.pgDomeTheta = _pgLerpAng(hA[0], hB[0], du);
            h.pgDomePhi = _pgLerp(hA[1], hB[1], du);
          }
        }
      }
      _pgWorldPosForSlot(h, pg, eq, _pgPosTmp);
      h.x = _pgFrom3X(_pgPosTmp.x);
      h.y = _pgFrom3Z(_pgPosTmp.z);
      h.dir = _pgPosTmp.dir;
    } else if (h.pgPhase === 'dismount'){
      h.pgT += dt;
      if ((slot === 'swing0' || slot === 'swing1') && h.pgSub === 'slowing'){
        var swd = pg.swings[slot === 'swing0' ? 0 : 1];
        h.pgSubT += dt;
        _pgWorldPosForSlot(h, pg, eq, _pgPosTmp);
        h.pgStartX3 = _pgPosTmp.x; h.pgStartY3 = _pgPosTmp.y; h.pgStartZ3 = _pgPosTmp.z;
        h.pgStartPitch = swd.angle;
        if (Math.abs(swd.angle) <= 0.34 || h.pgSubT >= 0.36){
          h.pgSub = 'hop'; h.pgT = 0;
        }
        h.x = _pgFrom3X(h.pgStartX3); h.y = _pgFrom3Z(h.pgStartZ3);
      } else {
        var du2 = _pgClamp(h.pgT / Math.max(0.15, h.pgDismountDur), 0, 1);
        var su2 = _pgSmooth(du2);
        var cx3 = _pgLerp(h.pgStartX3, h.pgExitX3, su2);
        var cz3 = _pgLerp(h.pgStartZ3, h.pgExitZ3, su2);
        h.x = _pgFrom3X(cx3); h.y = _pgFrom3Z(cz3);
        h.dir = h.pgExitDir;
        if (du2 >= 1) finishPlaygroundDismount(h);
      }
    } else if (h.pgPhase === 'fled'){
      var parkUnsafe = (infectionActive && ((zdPark < 340) || (pdPark < 300) || (td < 320) || (pd < 280) || h.panicT > 0)) || S.demoEnding || !pAlive;
      var seesawPartnerReady = true;
      if (slot === 'seesaw0' || slot === 'seesaw1'){
        var partnerS = pg.kids[slot === 'seesaw0' ? 'seesaw1' : 'seesaw0'];
        seesawPartnerReady = !!(partnerS && (partnerS.pgPhase === 'fled' || partnerS.pgPhase === 'returning' || partnerS.pgPhase === 'remount'));
      }
      if (!parkUnsafe && seesawPartnerReady){
        h.pgSafeT = (h.pgSafeT || 0) + dt;
        if (h.pgSafeT >= 8.0){
          h.pgPhase = 'returning';
          h.pgReturnT = 0;
        }
      } else {
        h.pgSafeT = 0;
      }
    } else if (h.pgPhase === 'returning'){
      if ((infectionActive && (td < 240 || pd < 200 || h.panicT > 0)) || S.demoEnding){
        h.pgPhase = 'fled'; h.pgSafeT = 0; continue;
      }
      h.pgReturnT += dt;
      if (h.pgReturnT > 14){ h.pgPhase = 'fled'; h.pgSafeT = 0; continue; }
      _pgEntrySpot3(slot, eq, _pgPt);
      var exW = _pgFrom3X(_pgPt.x), eyW = _pgFrom3Z(_pgPt.z);
      var ddx = exW - h.x, ddy = eyW - h.y;
      if (ddx * ddx + ddy * ddy <= 10 * 10){
        h.pgPhase = 'remount';
        h.pgT = 0;
        h.pgStartX3 = to3X(h.x); h.pgStartY3 = PG_PAD_Y; h.pgStartZ3 = to3Z(h.y);
        h.pgStartYaw = _pgYawForDir(h.dir);
        if (slot === 'swing0'){ h.pgSlideU = 0; pg.swings[0].occupied = true; }
        else if (slot === 'swing1'){ h.pgSlideU = 0; pg.swings[1].occupied = true; }
        else if (slot === 'slide'){ h.pgSlideStage = 'climb'; h.pgSlideU = 0; }
        else if (slot === 'seesaw0'){ pg.seesaw.occupiedL = true; }
        else if (slot === 'seesaw1'){ pg.seesaw.occupiedR = true; }
        else if (slot === 'dome'){ h.pgDomeIdx = 0; h.pgDomePause = true; h.pgDomeTheta = PG_DOME_HOLDS[0][0]; h.pgDomePhi = PG_DOME_HOLDS[0][1]; }
      } else {
        moveEntity(h, exW, eyW, h.speed * 0.72, dt);
      }
    } else if (h.pgPhase === 'remount'){
      h.pgT += dt;
      var ru = _pgClamp(h.pgT / 0.50, 0, 1);
      _pgWorldPosForSlot(h, pg, eq, _pgPosTmp);
      var rsu = _pgSmooth(ru);
      h.x = _pgFrom3X(_pgLerp(h.pgStartX3, _pgPosTmp.x, rsu));
      h.y = _pgFrom3Z(_pgLerp(h.pgStartZ3, _pgPosTmp.z, rsu));
      h.dir = _pgPosTmp.dir;
      if (ru >= 1){
        h.pgPhase = 'playing';
        h.pgT = 0; h.pgSubT = 0;
      }
    }
  }
}

/* ============================================================
   ARTICULATED POSE EVALUATION FOR EACH PLAYGROUND EQUIPMENT
   ============================================================ */
function _pgPoseSwing(h, sw, eq, si){
  var m = h.mesh, ud = m.userData, p = ud.parts, sub = ud.sub;
  var swx3 = to3X(eq.swx), swz3 = to3Z(eq.swy);
  var sx = si === 0 ? -0.65 : 0.65;
  var ang = sw.angle;
  var normAng = ang / Math.max(0.2, sw.amp); /* -1 = max forward (+Z), +1 = max back (-Z) */
  var pumpFwd = _pgClamp(-normAng, -1, 1);   /* +1 forward arc, -1 back arc */
  var fwdVel = _pgClamp(-sw.angVel / 1.5, -1, 1);

  m.rotation.order = 'XYZ';
  m.position.set(swx3 + sx, 2.15 - (1.50 + PG_SEAT_OFF) * Math.cos(ang), swz3 - (1.50 + PG_SEAT_OFF) * Math.sin(ang));
  m.rotation.set(ang, 0, 0);
  if (ud.hipsG) ud.hipsG.position.set(0, ud.hipY || 0.90, 0);

  /* Torso counter-leans back slightly on forward upswing, leans slightly forward on backswing */
  p.torso.rotation.set(-0.15 - pumpFwd * 0.16, 0, 0);
  p.head.rotation.set(0.10 + pumpFwd * 0.10, Math.sin(cityTime * 0.7 + si * 2.1) * 0.14, 0);
  if (sub.neck) sub.neck.rotation.set(0, 0, 0);

  /* Both hands up gripping left/right swing chains (chains at x = +-0.19) */
  p.armL.rotation.set(-2.18 + pumpFwd * 0.08, 0, -0.06);
  p.armR.rotation.set(-2.18 + pumpFwd * 0.08, 0,  0.06);
  if (sub.elbowL) sub.elbowL.rotation.set(-0.56 - pumpFwd * 0.10, 0, 0);
  if (sub.elbowR) sub.elbowR.rotation.set(-0.56 - pumpFwd * 0.10, 0, 0);

  /* Legs extend forward on forward swing & tuck cleanly back on return */
  var ext = _pgClamp((pumpFwd + fwdVel * 0.45 + 1) * 0.5, 0, 1);
  var legX = _pgLerp(-1.14, -1.48, ext);
  var kneeX = _pgLerp(1.52, 0.18, ext);
  p.legL.rotation.set(legX, 0, -0.04);
  p.legR.rotation.set(legX, 0,  0.04);
  if (sub.kneeL) sub.kneeL.rotation.set(kneeX, 0, 0);
  if (sub.kneeR) sub.kneeR.rotation.set(kneeX, 0, 0);
}

function _pgPoseSeesaw(h, ss, eq, endSign){
  var m = h.mesh, ud = m.userData, p = ud.parts, sub = ud.sub;
  var ssx3 = to3X(eq.ssx), ssz3 = to3Z(eq.ssy);
  var tl = ss.tilt;
  var x3 = ssx3 + endSign * 0.96 * Math.cos(tl) - 0.07 * Math.sin(tl);
  var ySeat = 0.58 + endSign * 0.96 * Math.sin(tl) + 0.07 * Math.cos(tl);

  m.rotation.order = 'XYZ';
  m.position.set(x3, ySeat - PG_SEAT_OFF, ssz3);
  m.rotation.set(0, endSign < 0 ? Math.PI / 2 : -Math.PI / 2, 0);
  if (ud.hipsG) ud.hipsG.position.set(0, ud.hipY || 0.90, 0);

  /* downFactor: +1 at bottom (pushing off ground), -1 at top */
  var downFactor = _pgClamp((0.65 - ySeat) / 0.26, -1, 1);
  var uDown = _pgClamp((downFactor + 1) * 0.5, 0, 1);

  /* Torso stays centered with slight forward grip lean & counter-lean rhythm */
  p.torso.rotation.set(0.22 + downFactor * 0.08, 0, 0);
  p.head.rotation.set(-0.08 - downFactor * 0.06, Math.sin(cityTime * 1.1 + (endSign > 0 ? 1.8 : 0)) * 0.12, 0);
  if (sub.neck) sub.neck.rotation.set(0, 0, 0);

  /* Both hands gripping the steel U-handle in front */
  p.armL.rotation.set(-1.04 - downFactor * 0.10, 0,  0.08);
  p.armR.rotation.set(-1.04 - downFactor * 0.10, 0, -0.08);
  if (sub.elbowL) sub.elbowL.rotation.set(-0.34 - uDown * 0.08, 0, 0);
  if (sub.elbowR) sub.elbowR.rotation.set(-0.34 - uDown * 0.08, 0, 0);

  /* Straddle yellow plank; extend legs to push off pad at bottom, bend knees when riding high */
  var legX = _pgLerp(-1.42, -1.24, uDown);
  var kneeX = _pgLerp(1.36, 0.34, uDown);
  p.legL.rotation.set(legX, 0, -0.17);
  p.legR.rotation.set(legX, 0,  0.17);
  if (sub.kneeL) sub.kneeL.rotation.set(kneeX, 0, 0);
  if (sub.kneeR) sub.kneeR.rotation.set(kneeX, 0, 0);
}

function _pgPoseSlide(h, eq){
  var m = h.mesh, ud = m.userData, p = ud.parts, sub = ud.sub;
  var pgx3 = to3X(eq.pgx), pgz3 = to3Z(eq.pgy);
  var st = h.pgSlideStage, u = h.pgSlideU;

  m.rotation.order = 'XYZ';
  if (ud.hipsG) ud.hipsG.position.set(0, ud.hipY || 0.90, 0);
  p.legL.rotation.set(0, 0, 0); p.legR.rotation.set(0, 0, 0);
  if (sub.kneeL) sub.kneeL.rotation.set(0, 0, 0);
  if (sub.kneeR) sub.kneeR.rotation.set(0, 0, 0);

  if (st === 'climb'){
    var cy, cz;
    if (u < 0.16){
      var stepIn = u / 0.16;
      cy = PG_PAD_Y;
      cz = _pgLerp(pgz3 - 1.84, pgz3 - 1.40, stepIn);
      m.position.set(pgx3, cy, cz);
      m.rotation.set(0, 0, 0);
      p.torso.rotation.set(0.06, 0, 0);
      p.head.rotation.set(-0.10, 0, 0);
      if (sub.neck) sub.neck.rotation.set(0, 0, 0);
      p.armL.rotation.z = 0; p.armR.rotation.z = 0;
      p.legL.rotation.z = 0; p.legR.rotation.z = 0;
      animatePerson(m, stepIn * Math.PI * 2, 0.9);
      return;
    }
    var cu = (u - 0.16) / 0.84;
    cy = PG_PAD_Y + cu * 1.11;
    cz = pgz3 - 1.40 + cu * 0.62;
    m.position.set(pgx3, cy, cz);
    m.rotation.set(0, 0, 0);
    var ph = cu * Math.PI * 6;
    var swL = Math.sin(ph), swR = -swL;
    p.torso.rotation.set(0.18, Math.sin(ph) * 0.06, 0);
    p.head.rotation.set(-0.22, 0, 0);
    /* Alternating climbing arms reaching for side rails + alternating knees stepping up rungs */
    p.armL.rotation.set(-1.35 - Math.max(0, swL) * 0.55, 0, -0.14);
    p.armR.rotation.set(-1.35 - Math.max(0, swR) * 0.55, 0,  0.14);
    if (sub.elbowL) sub.elbowL.rotation.set(-0.52 - Math.max(0, -swL) * 0.32, 0, 0);
    if (sub.elbowR) sub.elbowR.rotation.set(-0.52 - Math.max(0, -swR) * 0.32, 0, 0);
    p.legL.rotation.set(-0.45 - Math.max(0, swR) * 0.62, 0, 0);
    p.legR.rotation.set(-0.45 - Math.max(0, swL) * 0.62, 0, 0);
    if (sub.kneeL) sub.kneeL.rotation.set(0.45 + Math.max(0, swR) * 0.72, 0, 0);
    if (sub.kneeR) sub.kneeR.rotation.set(0.45 + Math.max(0, swL) * 0.72, 0, 0);
  } else if (st === 'topWalkSit'){
    if (u < 0.72){
      var wu = u / 0.72;
      var wx = pgx3 - Math.sin(wu * Math.PI) * 0.16;
      var wz = pgz3 + _pgLerp(-0.78, 0.66, wu);
      m.position.set(wx, PG_PLAT_Y, wz);
      var wyaw = -Math.cos(wu * Math.PI) * 0.25;
      m.rotation.set(0, wyaw, 0);
      p.torso.rotation.set(0.06, 0, 0);
      p.head.rotation.set(0.10, 0, 0);
      if (sub.neck) sub.neck.rotation.set(0, 0, 0);
      p.armL.rotation.z = 0; p.armR.rotation.z = 0;
      p.legL.rotation.z = 0; p.legR.rotation.z = 0;
      animatePerson(m, wu * Math.PI * 4, 0.85);
    } else {
      var su = _pgSmooth((u - 0.72) / 0.28);
      _pgSlideSurface(pgz3, -1.04, _pgSlideTmp);
      m.position.set(pgx3, _pgLerp(PG_PLAT_Y, _pgSlideTmp.y - PG_SEAT_OFF, su), _pgLerp(pgz3 + 0.66, _pgSlideTmp.z, su));
      m.rotation.set(_pgLerp(0, 0.10, su), 0, 0);
      p.torso.rotation.set(_pgLerp(0.06, -0.08, su), 0, 0);
      p.head.rotation.set(_pgLerp(0.10, 0.14, su), 0, 0);
      p.armL.rotation.set(_pgLerp(0, -0.35, su), 0, _pgLerp(0, -0.36, su));
      p.armR.rotation.set(_pgLerp(0, -0.35, su), 0, _pgLerp(0,  0.36, su));
      if (sub.elbowL) sub.elbowL.rotation.set(_pgLerp(-0.18, -0.48, su), 0, 0);
      if (sub.elbowR) sub.elbowR.rotation.set(_pgLerp(-0.18, -0.48, su), 0, 0);
      p.legL.rotation.set(_pgLerp(0, -1.10, su), 0, _pgLerp(0, -0.05, su));
      p.legR.rotation.set(_pgLerp(0, -1.10, su), 0, _pgLerp(0,  0.05, su));
      if (sub.kneeL) sub.kneeL.rotation.set(_pgLerp(0, 0.14, su), 0, 0);
      if (sub.kneeR) sub.kneeR.rotation.set(_pgLerp(0, 0.14, su), 0, 0);
    }
  } else if (st === 'slideDown'){
    var gu = 0.22 * u + 0.78 * u * u;
    var lz = _pgLerp(-1.04, 1.08, gu);
    _pgSlideSurface(pgz3, lz, _pgSlideTmp);
    m.position.set(pgx3, _pgSlideTmp.y - PG_SEAT_OFF, _pgSlideTmp.z);
    m.rotation.set(0.10, 0, 0);
    p.torso.rotation.set(-0.08, 0, 0);
    p.head.rotation.set(0.16, Math.sin(u * 4) * 0.08, 0);
    p.armL.rotation.set(-0.35, 0, -0.36);
    p.armR.rotation.set(-0.35, 0,  0.36);
    if (sub.elbowL) sub.elbowL.rotation.set(-0.48, 0, 0);
    if (sub.elbowR) sub.elbowR.rotation.set(-0.48, 0, 0);
    p.legL.rotation.set(-1.10, 0, -0.05);
    p.legR.rotation.set(-1.10, 0,  0.05);
    if (sub.kneeL) sub.kneeL.rotation.set(0.14, 0, 0);
    if (sub.kneeR) sub.kneeR.rotation.set(0.14, 0, 0);
  } else if (st === 'landRecover'){
    _pgSlideSurface(pgz3, 1.08, _pgSlideTmp);
    var lu = _pgSmooth(Math.min(1, u / 0.45));
    var rec = _pgSmooth(Math.max(0, (u - 0.35) / 0.65));
    var crouch = Math.sin(Math.min(1, u / 0.85) * Math.PI);
    m.position.set(pgx3, _pgLerp(_pgSlideTmp.y - PG_SEAT_OFF, PG_PAD_Y, lu), _pgLerp(_pgSlideTmp.z, pgz3 + 3.18, lu));
    m.rotation.set(_pgLerp(0.10, 0, lu), 0, 0);
    if (ud.hipsG) ud.hipsG.position.set(0, (ud.hipY || 0.90) - crouch * 0.14, 0);
    p.torso.rotation.set(_pgLerp(-0.08, 0.24 * crouch, lu), 0, 0);
    p.head.rotation.set(_pgLerp(0.14, 0, rec), 0, 0);
    p.armL.rotation.set(_pgLerp(-0.35, 0.15 * crouch, lu), 0, _pgLerp(-0.36, -0.18 * (1 - rec), lu));
    p.armR.rotation.set(_pgLerp(-0.35, 0.15 * crouch, lu), 0, _pgLerp( 0.36,  0.18 * (1 - rec), lu));
    p.legL.rotation.set(_pgLerp(-1.10, -0.45 * crouch, lu), 0, 0);
    p.legR.rotation.set(_pgLerp(-1.10, -0.45 * crouch, lu), 0, 0);
    if (sub.kneeL) sub.kneeL.rotation.set(_pgLerp(0.14, 0.85 * crouch, lu), 0, 0);
    if (sub.kneeR) sub.kneeR.rotation.set(_pgLerp(0.14, 0.85 * crouch, lu), 0, 0);
  } else {
    _pgWalkAroundPt(pgx3, pgz3, u, _pgPt);
    m.position.set(_pgPt.x, PG_PAD_Y + Math.abs(Math.sin(u * Math.PI * 14)) * 0.03, _pgPt.z);
    m.rotation.set(0, _pgYawForDir(_pgPt.dir), 0);
    p.torso.rotation.set(0.06, 0, 0);
    p.head.rotation.set(0, 0, 0);
    if (sub.neck) sub.neck.rotation.set(0, 0, 0);
    p.armL.rotation.z = 0; p.armR.rotation.z = 0;
    p.legL.rotation.z = 0; p.legR.rotation.z = 0;
    animatePerson(m, u * Math.PI * 14, 1.05);
  }
}

function _pgPoseDome(h, eq){
  var m = h.mesh, ud = m.userData, p = ud.parts, sub = ud.sub;
  var cdx3 = to3X(eq.cdx), cdz3 = to3Z(eq.cdy);
  var cp = Math.cos(h.pgDomePhi), sp = Math.sin(h.pgDomePhi);
  _pgV1.set(cp * Math.cos(h.pgDomeTheta), sp, cp * Math.sin(h.pgDomeTheta)).normalize(); /* uHat outward */
  _pgZ.copy(_pgV1).negate(); /* fwd (+Z) faces inward toward dome bars */
  _pgY.copy(_pgUp).addScaledVector(_pgV1, -_pgUp.dot(_pgV1));
  if (_pgY.lengthSq() < 0.001) _pgY.set(0, 0, 1);
  _pgY.normalize();
  _pgX.crossVectors(_pgY, _pgZ).normalize();
  _pgY.crossVectors(_pgZ, _pgX).normalize();
  _pgM4.makeBasis(_pgX, _pgY, _pgZ);
  m.quaternion.setFromRotationMatrix(_pgM4);

  m.position.set(
    cdx3 + _pgV1.x * 1.30 - _pgY.x * 0.666,
    0.35 + _pgV1.y * 1.30 - _pgY.y * 0.666,
    cdz3 + _pgV1.z * 1.30 - _pgY.z * 0.666
  );
  if (ud.hipsG) ud.hipsG.position.set(0, ud.hipY || 0.90, 0);

  if (h.pgDomePause){
    var lk = Math.sin(cityTime * 2.1) * 0.48;
    p.torso.rotation.set(0.10, 0, 0);
    p.head.rotation.set(-0.18, lk, 0);
    if (sub.neck) sub.neck.rotation.set(0, lk * 0.4, 0);
    p.armL.rotation.set(-1.92, 0, -0.24);
    p.armR.rotation.set(-1.92, 0,  0.24);
    if (sub.elbowL) sub.elbowL.rotation.set(-0.68, 0, 0);
    if (sub.elbowR) sub.elbowR.rotation.set(-0.68, 0, 0);
    p.legL.rotation.set(-1.05, 0, -0.20);
    p.legR.rotation.set(-1.05, 0,  0.20);
    if (sub.kneeL) sub.kneeL.rotation.set(1.48, 0, 0);
    if (sub.kneeR) sub.kneeR.rotation.set(1.48, 0, 0);
  } else {
    var cph = h.pgSubT * Math.PI * 4;
    var cs = Math.sin(cph);
    p.torso.rotation.set(0.14, cs * 0.08, 0);
    p.head.rotation.set(-0.26, cs * 0.14, 0);
    if (sub.neck) sub.neck.rotation.set(0, 0, 0);
    p.armL.rotation.set(-1.96 - Math.max(0,  cs) * 0.42, 0, -0.22);
    p.armR.rotation.set(-1.96 - Math.max(0, -cs) * 0.42, 0,  0.22);
    if (sub.elbowL) sub.elbowL.rotation.set(-0.55 - Math.max(0, -cs) * 0.35, 0, 0);
    if (sub.elbowR) sub.elbowR.rotation.set(-0.55 - Math.max(0,  cs) * 0.35, 0, 0);
    p.legL.rotation.set(-1.02 - Math.max(0, -cs) * 0.34, 0, -0.20);
    p.legR.rotation.set(-1.02 - Math.max(0,  cs) * 0.34, 0,  0.20);
    if (sub.kneeL) sub.kneeL.rotation.set(1.42 + Math.max(0, -cs) * 0.25, 0, 0);
    if (sub.kneeR) sub.kneeR.rotation.set(1.42 + Math.max(0,  cs) * 0.25, 0, 0);
  }
}

function _pgPoseTower(h, eq){
  var m = h.mesh, ud = m.userData, p = ud.parts, sub = ud.sub;
  var pgx3 = to3X(eq.pgx), pgz3 = to3Z(eq.pgy);
  var shift = Math.sin(h.pgT * 1.35);
  var sway = Math.sin(h.pgT * 0.72);

  m.rotation.order = 'XYZ';
  m.position.set(pgx3 + 0.44 + shift * 0.025, PG_PLAT_Y, pgz3 + 0.04 + sway * 0.02);
  m.rotation.set(0, _pgYawForDir(-0.15 + sway * 0.08), 0);
  if (ud.hipsG) ud.hipsG.position.set(0, (ud.hipY || 0.90) - Math.abs(shift) * 0.015, 0);

  p.torso.rotation.set(0.14 + Math.sin(h.pgT * 2.1) * 0.03, sway * 0.08, shift * 0.04);
  var lookYaw = Math.sin(h.pgT * 0.95) * 0.42;
  p.head.rotation.set(0.06 + Math.sin(h.pgT * 1.4) * 0.06, lookYaw, 0);
  if (sub.neck) sub.neck.rotation.set(0, lookYaw * 0.3, 0);

  /* Left hand resting on East guardrail */
  p.armL.rotation.set(-0.84, 0, -0.10);
  if (sub.elbowL) sub.elbowL.rotation.set(-0.76, 0, 0);

  /* Right hand alternates resting on rail and waving cheerfully out over the park */
  var cyc = h.pgT % 5.6;
  if (cyc > 3.2){
    var wu = (cyc - 3.2) / 2.4;
    var raise = _pgSmooth(Math.min(1, wu * 4)) * _pgSmooth(Math.min(1, (1 - wu) * 4));
    var wave = Math.sin(wu * Math.PI * 5.0) * 0.32 * raise;
    p.armR.rotation.set(_pgLerp(-0.78, -2.42, raise), 0, 0.14 + raise * 0.25 + wave);
    if (sub.elbowR) sub.elbowR.rotation.set(_pgLerp(-0.74, -0.35, raise) - wave * 0.35, 0, 0);
  } else {
    p.armR.rotation.set(-0.78, 0, 0.10);
    if (sub.elbowR) sub.elbowR.rotation.set(-0.74, 0, 0);
  }

  /* Soft standing knee weight shift */
  var bL = Math.max(0,  shift) * 0.14;
  var bR = Math.max(0, -shift) * 0.14;
  p.legL.rotation.set(-bL * 0.5, 0, -0.04);
  p.legR.rotation.set(-bR * 0.5, 0,  0.04);
  if (sub.kneeL) sub.kneeL.rotation.set(bL, 0, 0);
  if (sub.kneeR) sub.kneeR.rotation.set(bR, 0, 0);
}

function _pgPoseDismount(h, pg, eq){
  var m = h.mesh, ud = m.userData, p = ud.parts, sub = ud.sub;
  var pgx3 = to3X(eq.pgx), pgz3 = to3Z(eq.pgy);
  var cdx3 = to3X(eq.cdx), cdz3 = to3Z(eq.cdy);
  var slot = h.pgSlot;

  if ((slot === 'swing0' || slot === 'swing1') && h.pgSub === 'slowing'){
    _pgPoseSwing(h, pg.swings[slot === 'swing0' ? 0 : 1], eq, slot === 'swing0' ? 0 : 1);
    p.head.rotation.set(0.05, Math.sin(cityTime * 14) * 0.25, 0);
    return;
  }

  var u = _pgClamp(h.pgT / Math.max(0.15, h.pgDismountDur), 0, 1);
  var su = _pgSmooth(u);
  if (ud.hipsG) ud.hipsG.position.set(0, ud.hipY || 0.90, 0);

  if (slot === 'swing0' || slot === 'swing1' || slot === 'seesaw0' || slot === 'seesaw1'){
    var hopY = _pgLerp(h.pgStartY3, h.pgExitY3, su) + Math.sin(u * Math.PI) * (slot.indexOf('swing') === 0 ? 0.28 : 0.18);
    m.rotation.order = 'XYZ';
    m.position.set(_pgLerp(h.pgStartX3, h.pgExitX3, su), hopY, _pgLerp(h.pgStartZ3, h.pgExitZ3, su));
    m.rotation.set(_pgLerp(h.pgStartPitch, 0, su), _pgLerpAng(h.pgStartYaw, _pgYawForDir(h.pgExitDir), su), 0);
    p.torso.rotation.set(0.16, 0, 0);
    p.head.rotation.set(0, 0, 0);
    p.armL.rotation.set(_pgLerp(-1.2, -0.3, su), 0, _pgLerp(-0.1, -1.8, su));
    p.armR.rotation.set(_pgLerp(-1.2, -0.3, su), 0, _pgLerp( 0.1,  1.8, su));
    if (sub.elbowL) sub.elbowL.rotation.set(-0.35, 0, 0);
    if (sub.elbowR) sub.elbowR.rotation.set(-0.35, 0, 0);
    p.legL.rotation.set(_pgLerp(-1.1, -0.25 * Math.sin(u * Math.PI), su), 0, 0);
    p.legR.rotation.set(_pgLerp(-1.1, -0.25 * Math.sin(u * Math.PI), su), 0, 0);
    if (sub.kneeL) sub.kneeL.rotation.set(_pgLerp(0.8, 0.35 * Math.sin(u * Math.PI), su), 0, 0);
    if (sub.kneeR) sub.kneeR.rotation.set(_pgLerp(0.8, 0.35 * Math.sin(u * Math.PI), su), 0, 0);
  } else if (slot === 'dome'){
    m.rotation.order = 'XYZ';
    var ddu = _pgSmooth(Math.min(1, u / 0.72));
    var phi = _pgLerp(h.pgDomePhi, 0.08, ddu);
    var th = _pgLerpAng(h.pgDomeTheta, h.pgExitTheta, ddu);
    var cp = Math.cos(phi), sp = Math.sin(phi);
    _pgV1.set(cp * Math.cos(th), sp, cp * Math.sin(th)).normalize();
    _pgY.copy(_pgUp).addScaledVector(_pgV1, -_pgUp.dot(_pgV1));
    if (_pgY.lengthSq() < 0.001) _pgY.set(0, 0, 1);
    _pgY.normalize();
    var bx3 = cdx3 + _pgV1.x * 1.30 - _pgY.x * 0.666;
    var by3 = Math.max(PG_PAD_Y, 0.35 + _pgV1.y * 1.30 - _pgY.y * 0.666);
    var bz3 = cdz3 + _pgV1.z * 1.30 - _pgY.z * 0.666;
    if (u < 0.72){
      m.position.set(bx3, by3, bz3);
      _pgQ2.setFromAxisAngle(_pgUp, _pgYawForDir(h.pgExitDir));
      m.quaternion.copy(h.pgQStart).slerp(_pgQ2, ddu * 0.80);
    } else {
      var hpu = _pgSmooth((u - 0.72) / 0.28);
      m.position.set(_pgLerp(bx3, h.pgExitX3, hpu), _pgLerp(by3, PG_PAD_Y, hpu) + Math.sin(hpu * Math.PI) * 0.14, _pgLerp(bz3, h.pgExitZ3, hpu));
      _pgQ2.setFromAxisAngle(_pgUp, _pgYawForDir(h.pgExitDir));
      m.quaternion.copy(h.pgQStart).slerp(_pgQ2, 0.80 + 0.20 * hpu);
    }
    p.torso.rotation.set(0.10, 0, 0); p.head.rotation.set(0, 0, 0);
    if (sub.neck) sub.neck.rotation.set(0, 0, 0);
    p.armL.rotation.z = _pgLerp(-0.22, 0, su); p.armR.rotation.z = _pgLerp(0.22, 0, su);
    p.legL.rotation.z = _pgLerp(-0.20, 0, su); p.legR.rotation.z = _pgLerp(0.20, 0, su);
    animatePerson(m, u * 16, 1.4);
  } else if (h.pgSub === 'ladderDown' || h.pgSub === 'fastLadder'){
    m.rotation.order = 'XYZ';
    var lStep = 0;
    if (h.pgSub === 'fastLadder' && u < 0.32){
      var pmu = _pgSmooth(u / 0.32);
      m.position.set(_pgLerp(h.pgStartX3, pgx3, pmu), PG_PLAT_Y, _pgLerp(h.pgStartZ3, pgz3 - 0.76, pmu));
      m.rotation.set(0, _pgLerpAng(h.pgStartYaw, Math.PI, pmu), 0);
      animatePerson(m, u * 18, 1.3);
    } else {
      var lStartU = (h.pgSub === 'ladderDown') ? Math.max(0, (h.pgSlideU - 0.16) / 0.84) : 1.0;
      var lFrac = (h.pgSub === 'fastLadder') ? (u - 0.32) / 0.68 : u;
      var lu = _pgLerp(lStartU, 0, _pgSmooth(lFrac));
      m.position.set(pgx3, PG_PAD_Y + lu * 1.11, _pgLerp(h.pgExitZ3, pgz3 - 0.78, lu));
      m.rotation.set(0, lFrac > 0.82 ? _pgLerpAng(0, _pgYawForDir(h.pgExitDir), (lFrac - 0.82) / 0.18) : 0, 0);
      lStep = Math.sin(u * 22) * 0.75;
      p.armL.rotation.set(-1.45 - lStep * 0.35, 0, -0.14);
      p.armR.rotation.set(-1.45 + lStep * 0.35, 0,  0.14);
      p.legL.rotation.set(-0.55 + lStep * 0.35, 0, 0);
      p.legR.rotation.set(-0.55 - lStep * 0.35, 0, 0);
      if (sub.kneeL) sub.kneeL.rotation.set(0.65, 0, 0);
      if (sub.kneeR) sub.kneeR.rotation.set(0.65, 0, 0);
    }
  } else if (h.pgSub === 'fastSlide' || h.pgSub === 'finishSlide'){
    m.rotation.order = 'XYZ';
    if (h.pgSub === 'fastSlide' && u < 0.28){
      var ssu = _pgSmooth(u / 0.28);
      _pgSlideSurface(pgz3, -1.04, _pgSlideTmp);
      m.position.set(_pgLerp(h.pgStartX3, pgx3, ssu), _pgLerp(h.pgStartY3, _pgSlideTmp.y - PG_SEAT_OFF, ssu), _pgLerp(h.pgStartZ3, _pgSlideTmp.z, ssu));
      m.rotation.set(_pgLerp(0, 0.12, ssu), _pgLerpAng(h.pgStartYaw, 0, ssu), 0);
      p.legL.rotation.set(-1.10 * ssu, 0, 0); p.legR.rotation.set(-1.10 * ssu, 0, 0);
    } else if (u < 0.84){
      var sf = h.pgSub === 'finishSlide' ? (u / 0.84) : ((u - 0.28) / 0.56);
      var lzStart = h.pgSub === 'finishSlide' ? _pgLerp(-1.04, 1.08, h.pgSlideU) : -1.04;
      _pgSlideSurface(pgz3, _pgLerp(lzStart, 1.08, sf), _pgSlideTmp);
      m.position.set(pgx3, _pgSlideTmp.y - PG_SEAT_OFF, _pgSlideTmp.z);
      m.rotation.set(0.12, 0, 0);
      p.armL.rotation.set(-0.35, 0, -0.35); p.armR.rotation.set(-0.35, 0, 0.35);
      p.legL.rotation.set(-1.10, 0, 0); p.legR.rotation.set(-1.10, 0, 0);
      if (sub.kneeL) sub.kneeL.rotation.set(0.14, 0, 0);
      if (sub.kneeR) sub.kneeR.rotation.set(0.14, 0, 0);
    } else {
      var lru = _pgSmooth((u - 0.84) / 0.16);
      _pgSlideSurface(pgz3, 1.08, _pgSlideTmp);
      m.position.set(_pgLerp(pgx3, h.pgExitX3, lru), _pgLerp(_pgSlideTmp.y - PG_SEAT_OFF, PG_PAD_Y, lru), _pgLerp(_pgSlideTmp.z, h.pgExitZ3, lru));
      m.rotation.set(_pgLerp(0.12, 0, lru), _pgLerpAng(0, _pgYawForDir(h.pgExitDir), lru), 0);
      p.legL.rotation.set(_pgLerp(-1.10, 0, lru), 0, 0); p.legR.rotation.set(_pgLerp(-1.10, 0, lru), 0, 0);
    }
  } else {
    m.rotation.order = 'XYZ';
    m.position.set(_pgLerp(h.pgStartX3, h.pgExitX3, su), _pgLerp(h.pgStartY3, PG_PAD_Y, su), _pgLerp(h.pgStartZ3, h.pgExitZ3, su));
    m.rotation.set(_pgLerp(h.pgStartPitch, 0, su), _pgLerpAng(h.pgStartYaw, _pgYawForDir(h.pgExitDir), su), 0);
    animatePerson(m, u * 14, 1.3);
  }
}

function syncPlaygroundMeshes(t, dt){
  if (!S || !S.playground || !window.__pgEquipRefs) return;
  var pg = S.playground, eq = window.__pgEquipRefs;
  if (eq.swingPivots){
    if (eq.swingPivots[0]) eq.swingPivots[0].rotation.x = pg.swings[0].angle;
    if (eq.swingPivots[1]) eq.swingPivots[1].rotation.x = pg.swings[1].angle;
  }
  if (eq.seesawPivot) eq.seesawPivot.rotation.z = pg.seesaw.tilt;
}

function syncPlaygroundKidMesh(h){
  if (!h || !h.mesh || !S || !S.playground || !window.__pgEquipRefs) return false;
  if (!h.pgSlot || h.pgPhase === 'fled' || h.pgPhase === 'returning') return false;
  var pg = S.playground, eq = window.__pgEquipRefs;
  var slot = h.pgSlot;
  if (h.pgPhase === 'remount'){
    var ru = _pgSmooth(_pgClamp(h.pgT / 0.50, 0, 1));
    _pgWorldPosForSlot(h, pg, eq, _pgPosTmp);
    h.mesh.rotation.order = 'XYZ';
    h.mesh.position.set(_pgLerp(h.pgStartX3, _pgPosTmp.x, ru), _pgLerp(h.pgStartY3, _pgPosTmp.y, ru) + Math.sin(ru * Math.PI) * 0.18, _pgLerp(h.pgStartZ3, _pgPosTmp.z, ru));
    h.mesh.rotation.set(_pgLerp(0, _pgPosTmp.pitch || 0, ru), _pgLerpAng(h.pgStartYaw, _pgYawForDir(_pgPosTmp.dir), ru), 0);
    animatePerson(h.mesh, ru * 10, 1);
  } else if (h.pgPhase === 'dismount'){
    _pgPoseDismount(h, pg, eq);
  } else if (slot === 'swing0'){
    _pgPoseSwing(h, pg.swings[0], eq, 0);
  } else if (slot === 'swing1'){
    _pgPoseSwing(h, pg.swings[1], eq, 1);
  } else if (slot === 'seesaw0'){
    _pgPoseSeesaw(h, pg.seesaw, eq, -1);
  } else if (slot === 'seesaw1'){
    _pgPoseSeesaw(h, pg.seesaw, eq,  1);
  } else if (slot === 'slide'){
    _pgPoseSlide(h, eq);
  } else if (slot === 'dome'){
    _pgPoseDome(h, eq);
  } else if (slot === 'tower'){
    _pgPoseTower(h, eq);
  } else {
    return false;
  }
  if (h.hpBar && h.maxhp) setHpBar(h.hpBar, h.hp / h.maxhp, h.hp / h.maxhp < .3 ? 0xff5a4e : 0x57e389);
  return true;
}

/* ============================================================
   GAME STATE (same rules as the 2D prototype)
   ============================================================ */
var S = null;
var CIV_COLORS = [0xd9a441,0x7fb069,0x5b8e7d,0xbc4b51,0x8e6cc8,0x4f86c6,0xc97b2d,0xa3a380];
var COSTS = { infector: 20, runner: 40, brutal: 60, mutator: 50 };
var BIO_MAX = 100; /* the Biomass meter tops out at 100 */
var INFECT_RANGE = 72; /* shared by the drawn green ring and doInfect() */
var ZONE_POP = 150; /* fixed Zone 2 population: 12 police + 138 civilians */
function buildPlayerVisual(){
  var pm = makePatientZeroMesh();
  scene.add(pm); S.player.mesh = pm;
  var lbl = makeLabelSprite('YOU', '#7dff9e'); lbl.position.y = 2.6;
  lbl.material.depthTest = false; lbl.renderOrder = 999; pm.add(lbl);
  return pm;
}
function newGame(isDemo){
  stopAmbientBed();
  var demoMode = !!isDemo;
  // clear old meshes
  if (S){
    S.humans.forEach(function(h){ removeMesh(h); });
    S.zombies.forEach(function(z){ removeMesh(z); });
    S.vehicles.forEach(function(v){ if (v.mesh) scene.remove(v.mesh); });
    (S.roadblocks || []).forEach(function(rb){ if (rb.mesh) scene.remove(rb.mesh); });
    (S.wrecks || []).forEach(function(wk){ if (wk.mesh) scene.remove(wk.mesh); });
    (S.explosions || []).forEach(function(ex){ if (ex.mesh) scene.remove(ex.mesh); });
    (S.husks || []).forEach(function(m){ scene.remove(m); });
    (S.extraProps || []).forEach(function(ep){ scene.remove(ep); });
    (S.basketballs || []).forEach(function(bb){ if (bb.mesh) scene.remove(bb.mesh); });
    S.shots.forEach(function(s){ if (s.mesh) scene.remove(s.mesh); });
    S.grenades.forEach(function(g){
      if (g.mesh){ scene.remove(g.mesh); if (g.mesh.material) g.mesh.material.dispose(); }
      if (g.ring){ scene.remove(g.ring); if (g.ring.material) g.ring.material.dispose(); }
    });
    (S.gasClouds || []).forEach(function(gc){
      if (gc.mesh) scene.remove(gc.mesh);
      if (gc.mats) for (var mi = 0; mi < gc.mats.length; mi++) gc.mats[mi].dispose();
    });
    (S.smashes || []).forEach(function(sm){
      if (sm.mesh){ scene.remove(sm.mesh); if (sm.mesh.material) sm.mesh.material.dispose(); }
      if (sm.mesh2){ scene.remove(sm.mesh2); if (sm.mesh2.material) sm.mesh2.material.dispose(); }
      if (sm.fill){ scene.remove(sm.fill); if (sm.fill.material) sm.fill.material.dispose(); }
      if (sm.disc){ scene.remove(sm.disc); if (sm.disc.material) sm.disc.material.dispose(); }
    });
    (S.infectBursts || []).forEach(function(ib){
      if (ib.ring){ scene.remove(ib.ring); ib.ring.material.dispose(); }
      if (ib.fill){ scene.remove(ib.fill); ib.fill.material.dispose(); }
      if (ib.puff){ scene.remove(ib.puff); ib.puff.material.dispose(); }
    });
    S.parts.forEach(function(q){ if (q.mesh) scene.remove(q.mesh); });
    (S.traffic || []).forEach(function(c){ if (c.mesh) scene.remove(c.mesh); });
    if (S.player.mesh) scene.remove(S.player.mesh);
    if (S.player.ring) scene.remove(S.player.ring);
    if (S.player.humanMarker){
      scene.remove(S.player.humanMarker);
      if (S.player.humanMarker.userData){
        var mudOld = S.player.humanMarker.userData;
        if (mudOld.core){ mudOld.core.geometry.dispose(); mudOld.core.material.dispose(); }
        if (mudOld.pulse){ mudOld.pulse.geometry.dispose(); mudOld.pulse.material.dispose(); }
      }
    }
  }
  var hadParkedConverted = !!(S && S.parkedConverted);
  /* Safe open sidewalk spawn points spread across Zone 2 Residential (5100 x 3660) */
  var PLAYER_SPAWNS = [
    { x: 1595, y: 1240, dir: -Math.PI / 2 }, /* Beside School & Playground Park (x=1500 east sidewalk) */
    { x: 1405, y: 1240, dir: -Math.PI / 2 }, /* School front sidewalk (x=1500 west sidewalk) */
    { x: 1090, y: 725,  dir: 0 },            /* North-West residential: y=820 north sidewalk */
    { x: 540,  y: 315,  dir: 0 },            /* Far North-West: y=220 south sidewalk */
    { x: 2045, y: 690,  dir: Math.PI / 2 },  /* Beside Maple Court cul-de-sac entrance */
    { x: 3580, y: 315,  dir: Math.PI },      /* North-Central residential: y=220 south sidewalk */
    { x: 955,  y: 1730, dir: -Math.PI / 2 }, /* Beside Fire Station (x=860 east sidewalk) */
    { x: 2875, y: 2320, dir: 0 },            /* Beside Pond Park west sidewalk (x=2780) */
    { x: 1595, y: 2490, dir: Math.PI / 2 },  /* Beside Oak Court cul-de-sac entrance */
    { x: 4155, y: 2150, dir: -Math.PI / 2 }, /* Beside Pine Court cul-de-sac entrance */
    { x: 3325, y: 3125, dir: 0 },            /* Pond Park south sidewalk (y=3220 north sidewalk) */
    { x: 4565, y: 2920, dir: -Math.PI / 2 }  /* South-East residential (x=4660 west sidewalk) */
  ];
  var chosenSpawn = demoMode
    ? PLAYER_SPAWNS[[0, 2, 7][Math.floor(Math.random() * 3)]]
    : PLAYER_SPAWNS[Math.floor(Math.random() * PLAYER_SPAWNS.length)];
  var startPt = freeNear(chosenSpawn.x, chosenSpawn.y, 18);
  var startX = startPt.x, startY = startPt.y;
  S = {
    running: demoMode, demo: demoMode, demoEnding: false, demoRestartT: 0,
    over: false, paused: false, t: 0,
    biomass: 0, bioEarned: 0, infected: 0, killedByBrute: 0, brutalsMade: 0,
    threat: 0, spawnTimer: 0, shake: 0, humanShots: 0, humanHits: 0,
    outbreakStarted: false, outbreakT: 0, policeWarnT: 0, dmgDirT: 0, dmgDirX: 0, dmgDirY: 0,
    parkedConverted: false, severeParkedStats: null,
    player: { x: startX, y: startY, r: 11, hp: 100, maxhp: 100, speed: 235,
              face: 1, dir: chosenSpawn.dir, infectCd: 0, ringMissT: 0, walk: 0, healT: 0,
              isInfector: false, grenadeCd: 0, throwAnimT: 0, mesh: null, ring: null },
    humans: [], zombies: [], vehicles: [], roadblocks: [], wrecks: [], explosions: [],
    husks: [], huskBoxes: [], extraProps: [], basketballs: [],
    parts: [], shots: [], grenades: [], gasClouds: [], traffic: [], smashes: [], infectBursts: [], parkToast: false,
    camX: to3X(startX), camZ: to3Z(startY)
  };
  fpYaw = S.player.dir;
  if (typeof keys !== 'undefined') keys = {};
  if (typeof joy !== 'undefined'){ joy.active = false; joy.id = null; joy.dx = 0; joy.dy = 0; }
  var jk = document.getElementById('joyKnob'); if (jk) jk.style.transform = 'translate(-50%,-50%)';
  var bp = document.getElementById('btnPause'); if (bp) bp.textContent = '⏸ Pause';
  var dwEl = document.getElementById('dmgDirWrap'); if (dwEl) dwEl.style.opacity = '0';
  if (!demoMode && typeof setViewMode === 'function' && viewMode !== 'third') setViewMode('third');
  if (typeof resetDemoControllers === 'function') resetDemoControllers(demoMode);
  if (hadParkedConverted && window.__rebuildParkedCarsMesh) window.__rebuildParkedCarsMesh(null);
  if (window.__parkedCarsGroup) window.__parkedCarsGroup.visible = true;
  if (typeof _hudCache !== 'undefined') _hudCache = {};
  if (typeof _lastDayProg !== 'undefined') _lastDayProg = -1;
  if (typeof _lastLightPhase !== 'undefined') _lastLightPhase = -1;
  if (typeof _hGridValid !== 'undefined') _hGridValid = false;
  if (typeof _zGridValid !== 'undefined') _zGridValid = false;
  // player mesh: Patient Zero (plain dark gray suit, mask + glowing green eyes, pulsing green veins)
  buildPlayerVisual();
  var ring = new THREE.Mesh(new THREE.RingGeometry(INFECT_RANGE*SCALE*0.92, INFECT_RANGE*SCALE, 40),
    new THREE.MeshBasicMaterial({ color: 0x57e389, transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false, depthTest: true }));
  ring.rotation.x = -Math.PI/2; ring.position.y = 0.14; ring.renderOrder = 4; scene.add(ring); S.player.ring = ring;
  var hmGrp = new THREE.Group();
  var hmCore = new THREE.Mesh(new THREE.CircleGeometry(0.22, 20),
    new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false, depthTest: false }));
  hmCore.rotation.x = -Math.PI/2; hmCore.renderOrder = 6;
  var hmPulse = new THREE.Mesh(new THREE.RingGeometry(0.26, 0.40, 24),
    new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false, depthTest: false }));
  hmPulse.rotation.x = -Math.PI/2; hmPulse.renderOrder = 5;
  hmGrp.add(hmPulse); hmGrp.add(hmCore);
  hmGrp.position.y = 0.16; hmGrp.visible = false; hmGrp.userData = { core: hmCore, pulse: hmPulse };
  scene.add(hmGrp); S.player.humanMarker = hmGrp;

  /* FIXED ZONE 2 POPULATION — exactly 150 humans total (12 police + 138 civilians):
     15 drivers in traffic (11 cars/pickups/vans + 1 mail truck + 1 garbage truck + 2 police patrol cars)
     + 135 on foot (10 police + 125 civilians including kids) = 150 humans total. */
  /* 1. 10 on-foot police (+ 2 patrol car drivers = 12 police total) */
  var policeSpots = [
    [1390, 1280], [1600, 1020], [740, 1495], [2780, 1495], [3420, 1495],
    [2140, 2095], [1500, 2095], [4060, 2095], [860, 915], [2875, 2550]
  ];
  for (var pj = 0; pj < 10; pj++) spawnHuman('police', { x: policeSpots[pj][0], y: policeSpots[pj][1] });

  /* 2. School crossing guard (1 civ) */
  spawnHuman('civ', { x: 1405, y: 1120, foot: true, isCrossingGuard: true, dir: 0, holdX: 1405, holdY: 1120, holdR: 48 });

  /* 3. Pond anglers fishing at Pond Park's centered pond edge & dock (5 civs) */
  var anglerSpots = [
    { x: 2960, y: 2372, dir: 0 },
    { x: 3022, y: 2266, dir: Math.atan2(2372 - 2266, 3154 - 3022) },
    { x: 3154, y: 2240, dir: Math.PI / 2 },
    { x: 3348, y: 2372, dir: Math.PI },
    { x: 3154, y: 2508, dir: -Math.PI / 2 }
  ];
  anglerSpots.forEach(function(ap){
    spawnHuman('civ', { x: ap.x, y: ap.y, foot: true, isAngler: true, dir: ap.dir });
  });

  /* 4. Kids playing basketball in the 3 cul-de-sac streets (9 kids) */
  for (var ci = 0; ci < CUL_DE_SACS.length; ci++){
    var cds = CUL_DE_SACS[ci];
    var hoop = (window.__basketballHoops && window.__basketballHoops[ci]) || { x: cds.bulbX + 40, y: cds.bulbY - 40 };
    var bbMesh = makeBasketballMesh();
    bbMesh.position.set(to3X(cds.bulbX), 0.16, to3Z(cds.bulbY));
    scene.add(bbMesh);
    var bbObj = {
      mesh: bbMesh, cdsIdx: ci, bx: cds.bulbX, by: cds.bulbY, hoopX: hoop.x, hoopY: hoop.y,
      x: cds.bulbX, y: cds.bulbY, z: 0.16, t: ci * 0.7, holderIdx: 0, shooting: false, players: []
    };
    S.basketballs.push(bbObj);
    for (var bk = 0; bk < 3; bk++){
      var ba = (bk / 3) * Math.PI * 2 + ci * 0.5;
      var kx = cds.bulbX + Math.cos(ba) * 34, ky = cds.bulbY + Math.sin(ba) * 34;
      var kh = spawnHuman('civ', { x: kx, y: ky, foot: true, isKid: true, cdsIdx: ci, basketballGroup: bbObj, bballIdx: bk, dir: ba + Math.PI });
      bbObj.players.push(kh);
    }
  }

  /* 5. Kids riding bikes along sidewalks (10 kids) */
  var bikeSpots = [
    [955, 520], [1595, 520], [2780, 1120], [3420, 1120], [4060, 1120],
    [955, 1920], [2140, 2320], [2780, 2920], [2140, 2920], [4660, 2320]
  ];
  bikeSpots.forEach(function(sp){ spawnHuman('civ', { x: sp[0], y: sp[1], isKid: true, hasBike: true }); });

  /* 6. People walking dogs on leashes (8 adults) */
  var dogWalkerSpots = [
    [1595, 1480], [2235, 1495], [2875, 1820], [1405, 1740],
    [955, 2920], [3515, 3125], [4155, 2420], [640, 915]
  ];
  dogWalkerSpots.forEach(function(sp){ spawnHuman('civ', { x: sp[0], y: sp[1], hasDog: true }); });

  /* 7. Fenced Dog Park visitors with off-leash dogs inside Pond Park (3 adults) */
  var dogParkSpots = [
    [3645, 2795], [3785, 2845], [3695, 2945]
  ];
  dogParkSpots.forEach(function(sp){
    spawnHuman('civ', { x: sp[0], y: sp[1], park: true, parkRect: DOG_PARK, hasDog: true, offLeash: true });
  });

  /* 8. Families walking together — 4 families x 3 members = 12 civilians (parents + kids) */
  var familyAnchors = [
    { x: 1595, y: 1060 },
    { x: 3060, y: 2220, park: true, parkRect: PARK2 },
    { x: 1820, y: 1190, park: true, parkRect: PARK },
    { x: 2780, y: 1620 }
  ];
  familyAnchors.forEach(function(fa){
    var fOpts = fa.park ? { x: fa.x, y: fa.y, park: true, parkRect: fa.parkRect } : { x: fa.x, y: fa.y };
    var leader = spawnHuman('civ', fOpts);
    spawnHuman('civ', { x: leader.x + 18, y: leader.y + 6, foot: true, familyLeader: leader, familyOffset: { side: 19, back: -2 } });
    spawnHuman('civ', { x: leader.x - 16, y: leader.y + 10, foot: true, isKid: true, familyLeader: leader, familyOffset: { side: -17, back: 6 } });
  });

  /* 9. Joggers (8 adults) */
  var joggerSpots = [
    [1595, 1340], [3020, 2205, true, PARK2], [3485, 2320, true, PARK2], [1740, 1020, true, PARK],
    [2140, 1740], [2780, 1180], [860, 1325], [4060, 2820]
  ];
  joggerSpots.forEach(function(js){
    spawnHuman('civ', js[2] ? { x: js[0], y: js[1], park: true, parkRect: js[3], isJogger: true } : { x: js[0], y: js[1], isJogger: true });
  });

  /* 10. Playground Park visitors (8: 5 existing kids assigned to Swings/Slide/Seesaw + 3 adults) + 4 ordinary residential street civilians (1 kid + 3 adults) */
  initPlaygroundState();
  var yardSpots = [
    [1720, 1045, true, PARK], [1770, 1120, true, PARK], [1865, 1060, true, PARK], [1915, 1185, true, PARK],
    [1810, 1215, true, PARK], [1695, 1195, false, PARK], [1940, 1015, false, PARK], [1845, 1130, false, PARK]
  ];
  var yardSlots = ['swing0', 'swing1', 'slide', 'seesaw0', 'seesaw1'];
  var yardSlotIdx = 0;
  yardSpots.forEach(function(ys){
    var yh = spawnHuman('civ', { x: ys[0], y: ys[1], park: true, parkRect: ys[3], isKid: ys[2] });
    if (ys[2] && yardSlotIdx < yardSlots.length){
      assignPlaygroundKid(yh, yardSlots[yardSlotIdx++]);
    }
  });
  var resWalkers = [
    { x: 2460, y: 2115, isKid: true },
    { x: 3100, y: 1325, isKid: false },
    { x: 1820, y: 2525, isKid: false },
    { x: 3740, y: 1325, isKid: false }
  ];
  resWalkers.forEach(function(rw){
    spawnHuman('civ', { x: rw.x, y: rw.y, isKid: rw.isKid });
  });

  /* 11. Active neighbors near player spawn (16: 4 kids + 12 adults) */
  for (var ni = 0; ni < 16; ni++){
    var angN = (ni / 16) * Math.PI * 2;
    var radN = 75 + (ni % 4) * 65;
    spawnHuman('civ', {
      x: Math.max(120, Math.min(WORLD.w - 120, startX + Math.cos(angN) * radN)),
      y: Math.max(120, Math.min(WORLD.h - 120, startY + Math.sin(angN) * radN)),
      isKid: (ni % 4 === 1)
    });
  }

  /* 12. Remaining scattered neighborhood civilians (36: ~25% kids, ~75% adults) to hit exact ZONE_POP = 150.
         Reassign the first 2 existing scattered kids cleanly to Dome Climber & Tower (no extra spawns). */
  var remainingCivs = ZONE_POP - (S.humans.length + 20); /* 20 drivers, Aaron 2026-12-16 */
  var extraPgSlots = ['dome', 'tower'];
  var extraPgIdx = 0;
  for (var si = 0; si < remainingCivs; si++){
    var sh = spawnHuman('civ', (si % 4 === 0) ? { isKid: true } : undefined);
    if (sh && sh.isKid && extraPgIdx < extraPgSlots.length){
      assignPlaygroundKid(sh, extraPgSlots[extraPgIdx++]);
    }
  }

  /* Ensure no randomly spawned pedestrian starts directly on top of the player */
  for (var hi = 0; hi < S.humans.length; hi++){
    var hh = S.humans[hi];
    if (dist2(hh, S.player) < 48 * 48 && hh.pAxis){
      var limit = hh.pAxis === 'V' ? WORLD.h : WORLD.w;
      hh.pPos = Math.max(90, Math.min(limit - 90, hh.pPos + (hh.pPos < (hh.pAxis === 'V' ? startY : startX) ? -70 : 70)));
      snapPed(hh);
      clampWorld(hh, hh.r);
    }
  }
  spawnTraffic();
  resolveCharVehicleOverlaps();
  updateDayLighting();
  syncAllMeshes(0);
  updateHUD(); refreshMutationButtons();
  if (typeof layoutMinimap === 'function') layoutMinimap();
}
/* ============================================================
   LIVING TRAFFIC — cars drive on the right, follow the open road
   grid (staying out of Pond Park and the 3 cul-de-sacs), stop at
   red lights and stop signs, yield to crosswalk pedestrians.
   Includes residential cars/pickups/vans, 1 Mail Truck whose
   carrier parks & delivers mail, 1 Garbage Truck that slows &
   empties curb bins, and 2 Police Patrol Cars.
   ============================================================ */
function dirAngle(d){ return [0, Math.PI / 2, Math.PI, -Math.PI / 2][d]; }
function dirSign(d){ return (d === 0 || d === 1) ? 1 : -1; }
function laneOffsetFor(d){ return (d === 0 || d === 3) ? LANE_OFF : -LANE_OFF; }
var _carXY = { x: 0, y: 0 }, _turnTmpCar = { dir: 0, roadIdx: 0, pos: 0, pull: 0 };
function carLaneXY(c){
  var pull = c.pull || 0, pullSign = (c.dir === 0 || c.dir === 3) ? 1 : -1;
  if (c.dir === 0 || c.dir === 2){ _carXY.x = c.pos; _carXY.y = ROAD_YS[c.roadIdx] + laneOffsetFor(c.dir) + pullSign * pull; }
  else { _carXY.x = ROAD_XS[c.roadIdx] + laneOffsetFor(c.dir) + pullSign * pull; _carXY.y = c.pos; }
  return _carXY;
}
function isCarDirAllowedAtInter(inter, dir){
  if (!inter) return true;
  if (dir === 0 && inter.col + 1 < ROAD_XS.length && isClosedSegmentSpan('H', inter.y, inter.x, ROAD_XS[inter.col + 1])) return false;
  if (dir === 2 && inter.col - 1 >= 0 && isClosedSegmentSpan('H', inter.y, ROAD_XS[inter.col - 1], inter.x)) return false;
  if (dir === 1 && inter.row + 1 < ROAD_YS.length && isClosedSegmentSpan('V', inter.x, inter.y, ROAD_YS[inter.row + 1])) return false;
  if (dir === 3 && inter.row - 1 >= 0 && isClosedSegmentSpan('V', inter.x, ROAD_YS[inter.row - 1], inter.y)) return false;
  return true;
}
function _isRoadPosClosed(dir, roadIdx, pos){
  var axis = (dir === 0 || dir === 2) ? 'H' : 'V';
  var coord = axis === 'H' ? ROAD_YS[roadIdx] : ROAD_XS[roadIdx];
  var list = axis === 'H' ? ROAD_XS : ROAD_YS;
  for (var i = 0; i < list.length - 1; i++){
    if (pos >= list[i] - 4 && pos <= list[i + 1] + 4){
      return isClosedSegmentSpan(axis, coord, list[i], list[i + 1]);
    }
  }
  return false;
}
function nextInterAhead(c){
  var list = (c.dir === 0 || c.dir === 2) ? ROAD_XS : ROAD_YS;
  var best = null, bd = 1e9;
  for (var i = 0; i < list.length; i++){
    var delta = (list[i] - c.pos) * dirSign(c.dir);
    if (delta > -ROAD_HALF - 6 && delta < bd){ bd = delta; best = { coord: list[i], idx: i, delta: delta }; }
  }
  if (!best) return null;
  best.inter = (c.dir === 0 || c.dir === 2) ? findInter(best.coord, ROAD_YS[c.roadIdx]) : findInter(ROAD_XS[c.roadIdx], best.coord);
  return best;
}
function spawnTraffic(){
  if (!S) return;
  var colors = [0x8a2f27, 0x2f4d8a, 0xd8dade, 0x3a3f45, 0xc9a227, 0x4a6741, 0xd96c2c, 0x5b8e7d, 0x7a4a8a, 0xb8bcc0];
  var trafficKinds = ['car', 'pickup', 'van', 'car', 'mailtruck', 'car', 'van', 'pickup', 'car', 'garbagetruck', 'car', 'pickup', 'van', 'squad', 'squad', 'car', 'pickup', 'car', 'van', 'car']; /* 20 drivers: 16 civilian + mail + garbage + 2 patrol, Aaron 2026-12-16 */
  for (var i = 0; i < trafficKinds.length; i++){
    var dir = i % 4;
    var tLen = (dir === 0 || dir === 2) ? WORLD.w : WORLD.h;
    var rIdx = (dir === 0 || dir === 2) ? (i * 2 + 1) % ROAD_YS.length : (i * 3 + 2) % ROAD_XS.length;
    var pos = 260 + ((i * 521) % (tLen - 520));
    var vKind = trafficKinds[i];
    var isMail = vKind === 'mailtruck';
    var isGarb = vKind === 'garbagetruck';
    var isPatrol = vKind === 'squad';
    if (isMail){ dir = 0; rIdx = 2; pos = 1660; }
    else if (isGarb){ dir = 0; rIdx = 3; pos = 1660; }
    for (var tries = 0; tries < 12; tries++){
      if (!_isRoadPosClosed(dir, rIdx, pos)) break;
      pos = 260 + ((pos + 640) % (tLen - 520));
    }
    if (_isRoadPosClosed(dir, rIdx, pos)){
      rIdx = (rIdx + 1) % ((dir === 0 || dir === 2) ? ROAD_YS.length : ROAD_XS.length);
    }
    var vExt = VEH_HALF_EXTENTS[vKind] || VEH_HALF_EXTENTS.car;
    var vAng = dirAngle(dir);
    var car = { dir: dir, kind: vKind, r: vExt.r, hl: vExt.hl, hw: vExt.hw, hp: 300, maxhp: 300, stunT: 0,
      mesh: makeTrafficVehicleMesh(vKind, colors[i % colors.length]),
      roadIdx: rIdx,
      pos: pos, speed: 40, baseSpeed: isGarb ? 62 : isMail ? 74 : isPatrol ? 88 : (82 + Math.random() * 34),
      angle: vAng, _ca: Math.cos(vAng), _sa: Math.sin(vAng), x: 0, y: 0, planKey: null, planDir: null, clearedKey: null, passedKey: null,
      stopWait: 0, turn: null, pull: 0, state: 'drive', flee: null, brake: false, honkCd: 2 + Math.random() * 5,
      isMailTruck: isMail, mailState: isMail ? 'drive' : null, mailT: isMail ? 2.5 : 0, mailCarrier: null,
      isGarbageTruck: isGarb, garbState: isGarb ? 'drive' : null, garbT: 0, garbCd: 0, lastBinIdx: -1,
      isPolicePatrol: isPatrol };
    var xy = carLaneXY(car); car.x = xy.x; car.y = xy.y;
    scene.add(car.mesh);
    S.traffic.push(car);
  }
}
function startCarTurn(c, ahead){
  var inter = ahead.inter, nd = c.planDir;
  var fx = c.x, fy = c.y;
  var curAng = c.angle !== undefined ? c.angle : dirAngle(c.dir);
  var u0x = Math.cos(curAng), u0y = Math.sin(curAng);
  var ndAng = dirAngle(nd);
  var u1x = Math.cos(ndAng), u1y = Math.sin(ndAng);

  var newRoad = (nd === 0 || nd === 2) ? inter.row : inter.col;
  var newPos = ((nd === 0 || nd === 2) ? inter.x : inter.y) + dirSign(nd) * (ROAD_HALF + 26);
  _turnTmpCar.dir = nd; _turnTmpCar.roadIdx = newRoad; _turnTmpCar.pos = newPos; _turnTmpCar.pull = 0;
  var end = carLaneXY(_turnTmpCar), ex = end.x, ey = end.y;

  var fwdNew = (ex - fx) * u1x + (ey - fy) * u1y;
  if (fwdNew < 56){
    newPos += dirSign(nd) * (56 - fwdNew);
    _turnTmpCar.pos = newPos;
    end = carLaneXY(_turnTmpCar); ex = end.x; ey = end.y;
  }

  var chord = Math.hypot(ex - fx, ey - fy);
  var cornerX = (c.dir === 0 || c.dir === 2) ? ex : fx;
  var cornerY = (c.dir === 0 || c.dir === 2) ? fy : ey;
  var dIn = (cornerX - fx) * u0x + (cornerY - fy) * u0y;
  var dOut = (ex - cornerX) * u1x + (ey - cornerY) * u1y;

  var l1 = dIn > 16 ? Math.max(24, dIn * 0.62) : Math.max(28, chord * 0.42);
  var l2 = dOut > 16 ? Math.max(28, dOut * 0.62) : Math.max(32, chord * 0.42);
  var p1x = fx + u0x * l1, p1y = fy + u0y * l1;
  var p2x = ex - u1x * l2, p2y = ey - u1y * l2;

  var estLen = 0.5 * (chord + Math.hypot(p1x - fx, p1y - fy) + Math.hypot(p2x - p1x, p2y - p1y) + Math.hypot(ex - p2x, ey - p2y));
  var turnSpeed = Math.max(46, Math.min(130, (c.speed || 60) * 0.72));
  var dur = Math.max(0.88, Math.min(1.95, estLen / turnSpeed));

  c.turn = { t: 0, dur: dur, x0: fx, y0: fy, p1x: p1x, p1y: p1y, p2x: p2x, p2y: p2y, x1: ex, y1: ey,
             newDir: nd, newRoad: newRoad, newPos: newPos, key: inter.key, speed: estLen / dur };
}
function setCarLights(c, braking, planDir, hazard){
  var ud = c.mesh && c.mesh.userData; if (!ud || !ud.brakeMat) return;
  ud.brakeMat.color.setHex(braking ? 0xff2418 : 0x5a1210);
  var blinkOn = (cityTime * 2.2) % 1 < 0.55, lOn = false, rOn = false;
  if (c.turn){ lOn = c.turn.newDir === (c.dir + 3) % 4 && blinkOn; rOn = c.turn.newDir === (c.dir + 1) % 4 && blinkOn; }
  else if (hazard){ lOn = blinkOn; rOn = blinkOn; }
  else if (planDir !== null && planDir !== undefined){
    lOn = planDir === (c.dir + 3) % 4 && blinkOn;
    rOn = planDir === (c.dir + 1) % 4 && blinkOn;
  }
  if (ud.indLMat) ud.indLMat.color.setHex(lOn ? 0xffa726 : 0x4a2c08);
  if (ud.indRMat) ud.indRMat.color.setHex(rOn ? 0xffa726 : 0x4a2c08);
}
var _crossingHumans = [];
function _trafficBlockedAhead(c, cx, cy, ca, sa, lookFwd, latHalf){
  var best = null, minGap = 1e9;
  var chl = c.hl || 25.5, chw = (latHalf !== undefined ? latHalf : (c.hw || 12.5));
  function checkBox(ox, oy, ohl, ohw, oca, osa, spd){
    var dx = ox - cx, dy = oy - cy;
    var fwd = dx * ca + dy * sa;
    if (fwd <= 0 || fwd > chl + ohl + ohl + lookFwd) return;
    var lat = Math.abs(-dx * sa + dy * ca);
    var projFwd = Math.abs(ca * oca + sa * osa) * ohl + Math.abs(-ca * osa + sa * oca) * ohw;
    var projLat = Math.abs(-sa * oca + ca * osa) * ohl + Math.abs(sa * osa + ca * oca) * ohw;
    if (lat < chw + projLat + 3){
      var gap = fwd - chl - projFwd;
      if (gap > -18 && gap < lookFwd && gap < minGap){
        minGap = gap;
        best = { gap: gap, speed: spd || 0 };
      }
    }
  }
  if (S && S.traffic){
    for (var oi = 0; oi < S.traffic.length; oi++){
      var o = S.traffic[oi];
      if (o === c) continue;
      var oca = o._ca !== undefined ? o._ca : Math.cos(o.angle || 0);
      var osa = o._sa !== undefined ? o._sa : Math.sin(o.angle || 0);
      checkBox(o.x, o.y, o.hl || 25.5, o.hw || 12.5, oca, osa, o.speed || 0);
    }
  }
  if (S && S.vehicles){
    for (var vi = 0; vi < S.vehicles.length; vi++){
      var v = S.vehicles[vi];
      var vfa = v.moveDir !== undefined ? v.moveDir : (v.dir !== undefined ? v.dir : (v.angle || 0));
      var vca = v._ca !== undefined ? v._ca : Math.cos(vfa);
      var vsa = v._sa !== undefined ? v._sa : Math.sin(vfa);
      checkBox(v.x, v.y, v.hl || 28, v.hw || 14, vca, vsa, v.speed || 0);
    }
  }
  if (S && S.roadblocks){
    for (var rbi = 0; rbi < S.roadblocks.length; rbi++){
      var rb = S.roadblocks[rbi];
      checkBox(rb.x, rb.y, rb.hw || 46, rb.hh || 24, 1, 0, 0);
    }
  }
  if (S && S.wrecks){
    for (var wki = 0; wki < S.wrecks.length; wki++){
      var wk = S.wrecks[wki];
      var wca = wk.ca !== undefined ? wk.ca : Math.cos(wk.angle || 0);
      var wsa = wk.sa !== undefined ? wk.sa : Math.sin(wk.angle || 0);
      checkBox(wk.x, wk.y, wk.hl || 28, wk.hw || 14, wca, wsa, 0);
    }
  }
  return best;
}
function _isInterBusyForTurn(inter, selfCar){
  if (!inter || !S) return false;
  if (S.traffic){
    for (var i = 0; i < S.traffic.length; i++){
      var o = S.traffic[i];
      if (o === selfCar) continue;
      if (Math.abs(o.x - inter.x) < 58 && Math.abs(o.y - inter.y) < 58 && (o.turn || o.dir !== selfCar.dir)){
        return true;
      }
    }
  }
  if (S.vehicles){
    for (var vi = 0; vi < S.vehicles.length; vi++){
      var v = S.vehicles[vi];
      if (Math.abs(v.x - inter.x) < 58 && Math.abs(v.y - inter.y) < 58) return true;
    }
  }
  return false;
}
function _relocateTrafficCar(c){
  for (var attempt = 0; attempt < 24; attempt++){
    var ndir = Math.floor(Math.random() * 4);
    var nrIdx = Math.floor(Math.random() * ((ndir === 0 || ndir === 2) ? ROAD_YS.length : ROAD_XS.length));
    var lim = (ndir === 0 || ndir === 2) ? WORLD.w : WORLD.h;
    var npos = 220 + Math.random() * (lim - 440);
    if (_isRoadPosClosed(ndir, nrIdx, npos)) continue;
    _turnTmpCar.dir = ndir; _turnTmpCar.roadIdx = nrIdx; _turnTmpCar.pos = npos; _turnTmpCar.pull = 0;
    var pt = carLaneXY(_turnTmpCar);
    var clear = !collide(pt.x, pt.y, (c.r || 26) + 12, true);
    if (clear && S.player && !S.demo && Math.hypot(pt.x - S.player.x, pt.y - S.player.y) < 140) clear = false;
    if (clear && S.traffic){
      for (var ti = 0; ti < S.traffic.length; ti++){
        var oc = S.traffic[ti];
        if (oc !== c && Math.hypot(pt.x - oc.x, pt.y - oc.y) < 92){ clear = false; break; }
      }
    }
    if (clear && S.vehicles){
      for (var vi = 0; vi < S.vehicles.length; vi++){
        var ov = S.vehicles[vi];
        if (Math.hypot(pt.x - ov.x, pt.y - ov.y) < 92){ clear = false; break; }
      }
    }
    if (clear){
      c.dir = ndir; c.roadIdx = nrIdx; c.pos = npos; c.pull = 0;
      c.turn = null; c.planKey = null; c.planDir = null; c.passedKey = null; c.clearedKey = null;
      c.blockedT = 0; c._unstuckTried = false; c.speed = 32;
      var nxy = carLaneXY(c); c.x = nxy.x; c.y = nxy.y;
      c.angle = dirAngle(c.dir); c._ca = Math.cos(c.angle); c._sa = Math.sin(c.angle);
      return true;
    }
  }
  c.blockedT = 0;
  return false;
}
function _nudgePedOutOfCar(c){
  if (!S || !S.humans) return;
  var ca = c._ca !== undefined ? c._ca : Math.cos(c.angle || 0);
  var sa = c._sa !== undefined ? c._sa : Math.sin(c.angle || 0);
  var chl = c.hl || 25.5, chw = c.hw || 12.5;
  var rMax = chl + 26;
  for (var hi = 0; hi < S.humans.length; hi++){
    var h = S.humans[hi];
    if (Math.abs(h.x - c.x) > rMax || Math.abs(h.y - c.y) > rMax) continue;
    if (_collideOBB(h.x, h.y, h.r + 3, c.x, c.y, chl, chw, ca, sa)){
      h.x = _colOut.x; h.y = _colOut.y;
      clampWorld(h, h.r);
      if (h.pAxis && !S.outbreakStarted) syncPedPosFromWorld(h);
    }
  }
}
function updateTraffic(dt){
  if (!S || !S.traffic) return;
  var outbreak = S.outbreakStarted;
  _crossingHumans.length = 0;
  for (var chi = 0; chi < S.humans.length; chi++){
    if (S.humans[chi].crossing) _crossingHumans.push(S.humans[chi]);
  }
  for (var i = S.traffic.length - 1; i >= 0; i--){
    var c = S.traffic[i];
    var ahead = null;
    if (outbreak && c.isPolicePatrol && !c.driverGone && !c.turn){
      var pPos = { x: c.x, y: c.y }, pAng = c.angle || 0;
      removeMesh(c); S.traffic.splice(i, 1);
      var sv = spawnVehicle('squad', pPos, { crewCount: 1, officersInside: 1, silent: true });
      sv.angle = pAng; sv.moveDir = pAng; sv._ca = Math.cos(pAng); sv._sa = Math.sin(pAng);
      continue;
    }
    if (outbreak && c.isMailTruck && c.mailCarrier){
      c.mailCarrier.isMailCarrier = false;
      c.mailCarrier.mailTruck = null;
      c.mailCarrier.panicT = 4.5;
      c.mailCarrier = null;
      c.mailState = 'abandoned';
      c.state = 'abandoned';
      c.driverGone = true;
    }
    if (outbreak && c.flee === null && !c.turn && !c.driverGone){
      var ahOut = nextInterAhead(c);
      c.garbState = 'drive';
      c.flee = Math.random() < 0.55;
      if (c.flee) c.baseSpeed = Math.min(235, c.baseSpeed * 2.15);
      else if (!ahOut || ahOut.delta > 72) c.state = 'abandoning';
      else c.flee = null; /* finish clearing intersection before pulling over */
    }
    if (c.turn){
      var tn = c.turn;
      var tCa = c._ca !== undefined ? c._ca : Math.cos(c.angle || 0);
      var tSa = c._sa !== undefined ? c._sa : Math.sin(c.angle || 0);
      var tBlk = _trafficBlockedAhead(c, c.x, c.y, tCa, tSa, 22, 12.5);
      if (tBlk && tBlk.gap < 14){
        c.speed = 0; c.brake = true;
        c.blockedT = (c.blockedT || 0) + dt;
        setCarLights(c, true, null, false);
        if (c.blockedT >= 4.2){
          if (c.driverGone){ removeMesh(c); S.traffic.splice(i, 1); continue; }
          _relocateTrafficCar(c);
        }
        continue;
      }
      c.blockedT = 0; c._unstuckTried = false;
      tn.t += dt / tn.dur;
      var k = Math.min(1, tn.t), u = 1 - k;
      var u2 = u * u, k2 = k * k;
      c.x = u2 * u * tn.x0 + 3 * u2 * k * tn.p1x + 3 * u * k2 * tn.p2x + k2 * k * tn.x1;
      c.y = u2 * u * tn.y0 + 3 * u2 * k * tn.p1y + 3 * u * k2 * tn.p2y + k2 * k * tn.y1;
      var tdx = 3 * u2 * (tn.p1x - tn.x0) + 6 * u * k * (tn.p2x - tn.p1x) + 3 * k2 * (tn.x1 - tn.p2x);
      var tdy = 3 * u2 * (tn.p1y - tn.y0) + 6 * u * k * (tn.p2y - tn.p1y) + 3 * k2 * (tn.y1 - tn.p2y);
      if (tdx * tdx + tdy * tdy > 1e-6) c.angle = Math.atan2(tdy, tdx);
      c.speed = tn.speed;
      setCarLights(c, false, null, false);
      if (k >= 1){
        c.dir = tn.newDir; c.roadIdx = tn.newRoad; c.pos = tn.newPos; c.pull = 0;
        c.clearedKey = tn.key; c.passedKey = tn.key; c.planKey = null; c.planDir = null; c.turn = null;
        var xy2 = carLaneXY(c); c.x = xy2.x; c.y = xy2.y; c.angle = dirAngle(c.dir);
      }
      c._ca = Math.cos(c.angle); c._sa = Math.sin(c.angle);
      _nudgePedOutOfCar(c);
      continue;
    }
    var desired = c.baseSpeed, stopAt = null, waitingCtrl = false;
    if (c.stunT > 0){
      c.stunT = Math.max(0, c.stunT - dt);
      desired = 0; c.speed = 0; c.brake = true;
      setCarLights(c, true, null, true);
      continue;
    }
    if (c.state === 'abandoning' || c.state === 'abandoned'){
      desired = 0;
      /* Cap pull at 16 so abandoned cars remain cleanly on asphalt and never touch sidewalks */
      c.pull = Math.min(16, (c.pull || 0) + dt * 14);
      if (c.state === 'abandoning' && c.speed < 3 && c.pull >= 15){
        c.state = 'abandoned';
        if (!c.driverGone){
          c.driverGone = true;
          var dxy = carLaneXY(c);
          spawnHuman(c.isPolicePatrol ? 'police' : 'civ', { x: dxy.x + 28, y: dxy.y + 18 });
          var nh = S.humans[S.humans.length - 1];
          if (nh && nh.kind === 'civ') nh.panicT = 4;
        }
      }
    } else {
      var fleeing = outbreak && c.flee;
      ahead = nextInterAhead(c);
      if (!outbreak && c.isMailTruck){
        if (c.mailState === 'drive'){
          c.mailT -= dt;
          if (c.mailT <= 0 && (!ahead || ahead.delta > 110) && !_isRoadPosClosed(c.dir, c.roadIdx, c.pos)){
            c.mailState = 'parking';
          }
        } else if (c.mailState === 'parking'){
          desired = 0;
          c.pull = Math.min(16, (c.pull || 0) + dt * 16);
          if (c.speed < 2 && c.pull >= 15){
            c.mailState = 'delivering';
            c.mailT = 8.5;
            c.driverGone = true;
            var mxy = carLaneXY(c), psign = (c.dir === 0 || c.dir === 3) ? 1 : -1;
            var nxSide = (c.dir === 0 || c.dir === 2) ? 0 : psign;
            var nySide = (c.dir === 0 || c.dir === 2) ? psign : 0;
            var mc = spawnHuman('civ', {
              x: mxy.x + nxSide * 24, y: mxy.y + nySide * 24,
              foot: true, isMailCarrier: true, mailTruck: c,
              mailTx: mxy.x + nxSide * 78, mailTy: mxy.y + nySide * 78, mailPhase: 0
            });
            c.mailCarrier = mc;
          }
        } else if (c.mailState === 'delivering'){
          desired = 0;
          c.mailT -= dt;
          if (!c.mailCarrier || S.humans.indexOf(c.mailCarrier) < 0){
            c.mailState = 'abandoned'; c.state = 'abandoned'; c.driverGone = true; c.mailCarrier = null;
          } else if (c.mailT <= 0 && (dist(c.mailCarrier, c) < 42 || c.mailT < -4)){
            var mci = S.humans.indexOf(c.mailCarrier);
            if (mci >= 0){ removeMesh(c.mailCarrier); S.humans.splice(mci, 1); }
            c.mailCarrier = null; c.driverGone = false; c.mailState = 'leaving';
          }
        } else if (c.mailState === 'leaving'){
          desired = 0;
          c.pull = Math.max(0, (c.pull || 0) - dt * 18);
          if (c.pull <= 0.5){ c.pull = 0; c.mailState = 'drive'; c.mailT = 8 + Math.random() * 4; }
        }
      }
      if (!outbreak && c.isGarbageTruck){
        c.garbCd = Math.max(0, (c.garbCd || 0) - dt);
        if (c.garbState === 'pickup'){
          desired = 0;
          c.garbT -= dt;
          if (c.garbT <= 0){ c.garbState = 'drive'; c.garbCd = 3.2; }
        } else {
          var approachingBin = false;
          if (c.garbCd <= 0 && window.__binSpots && window.__binSpots.length){
            var bSpots = window.__binSpots;
            var pullSignG = (c.dir === 0 || c.dir === 3) ? 1 : -1;
            var roadCoordG = (c.dir === 0 || c.dir === 2) ? ROAD_YS[c.roadIdx] : ROAD_XS[c.roadIdx];
            for (var bsi = 0; bsi < bSpots.length; bsi++){
              if (bsi === c.lastBinIdx) continue;
              var bsp = bSpots[bsi];
              var bAl = (c.dir === 0 || c.dir === 2) ? bsp.x : bsp.y;
              var bLat = (c.dir === 0 || c.dir === 2) ? bsp.y : bsp.x;
              var latOffG = (bLat - roadCoordG) * pullSignG;
              var bGap = (bAl - c.pos) * dirSign(c.dir);
              if (bGap > 4 && bGap < 155 && latOffG >= 80 && latOffG <= 145){
                approachingBin = true;
                desired = Math.min(desired, Math.max(14, bGap * 0.45));
                c.pull = Math.min(16, (c.pull || 0) + dt * 20);
                if (bGap < 38){
                  c.garbState = 'pickup'; c.garbT = 2.6; c.lastBinIdx = bsi; desired = 0;
                }
                break;
              }
            }
          }
          if (!approachingBin && c.pull > 0){
            c.pull = Math.max(0, c.pull - dt * 16);
          }
        }
      }
      if (ahead && ahead.inter && !(c.isMailTruck && c.mailState !== 'drive') && !(c.isGarbageTruck && c.garbState === 'pickup')){
        var inter = ahead.inter;
        if ((ahead.delta < 210 && c.planKey !== inter.key) || (c.planKey === inter.key && c.planDir !== null && !isCarDirAllowedAtInter(inter, c.planDir))){
          c.planKey = inter.key;
          var straightOk = isCarDirAllowedAtInter(inter, c.dir);
          var leftD = (c.dir + 3) % 4, rightD = (c.dir + 1) % 4;
          var turns = [];
          if (isCarDirAllowedAtInter(inter, leftD)) turns.push(leftD);
          if (isCarDirAllowedAtInter(inter, rightD)) turns.push(rightD);
          var rr = Math.random();
          if (straightOk && (!turns.length || rr < 0.55)) c.planDir = c.dir;
          else if (turns.length) c.planDir = turns[Math.floor(Math.random() * turns.length)];
          else c.planDir = c.dir;
        }
        if (!fleeing && ahead.delta > 4){
          var axis = (c.dir === 0 || c.dir === 2) ? 'EW' : 'NS';
          var stopDist = ahead.delta - (SW_OFF + SW_W / 2 + 30);
          if (inter.type === 'light'){
            var ls = lightState(axis, inter);
            if (ls === 'red' || (ls === 'yellow' && stopDist > 20)){ stopAt = stopDist; if (stopDist <= 3) waitingCtrl = true; }
          } else if (c.clearedKey !== inter.key){ stopAt = stopDist; if (stopDist <= 3) waitingCtrl = true; }
        }
        if (!fleeing && _crossingHumans.length){
          for (var pi = 0; pi < _crossingHumans.length; pi++){
            var ph = _crossingHumans[pi];
            var along = (c.dir === 0 || c.dir === 2) ? ph.x : ph.y;
            var lat = (c.dir === 0 || c.dir === 2) ? ph.y : ph.x;
            var myLat = (c.dir === 0 || c.dir === 2) ? c.y : c.x;
            var pd = (along - c.pos) * dirSign(c.dir);
            if (pd > 2 && pd < ROAD_HALF + 68 && Math.abs(lat - myLat) < ROAD_HALF + 12){
              stopAt = Math.min(stopAt === null ? 1e9 : stopAt, pd - 28);
              waitingCtrl = true;
            }
          }
        }
        var mustTurnNow = !isCarDirAllowedAtInter(inter, c.dir);
        var wantsTurn = (c.planKey === inter.key && c.planDir !== null && c.planDir !== c.dir);
        if (c.passedKey !== inter.key){
          if (wantsTurn && (ahead.delta <= 56 || (mustTurnNow && ahead.delta <= 62))){
            if (_isInterBusyForTurn(inter, c) && (c.blockedT || 0) < 2.2){
              desired = 0;
              stopAt = Math.min(stopAt === null ? 1e9 : stopAt, Math.max(0, ahead.delta - 52));
            } else if (c.speed > 3 || mustTurnNow || ahead.delta <= 14){
              c.passedKey = inter.key;
              startCarTurn(c, ahead);
              if (c.turn) continue;
            }
          } else if (!wantsTurn && (ahead.delta <= 2 || (mustTurnNow && ahead.delta <= 14))){
            c.passedKey = inter.key;
            c.clearedKey = inter.key;
          }
        }
      }
      var fBlk = _trafficBlockedAhead(c, c.x, c.y, c._ca !== undefined ? c._ca : Math.cos(c.angle || 0), c._sa !== undefined ? c._sa : Math.sin(c.angle || 0), 42, 12.5);
      if (fBlk){
        if (fBlk.gap < 18) desired = 0;
        else desired = Math.min(desired, Math.max(8, fBlk.speed * 0.85));
        stopAt = Math.min(stopAt === null ? 1e9 : stopAt, Math.max(0, fBlk.gap - 4));
      }
      if (stopAt !== null){
        if (stopAt <= 2) desired = 0;
        else desired = Math.min(desired, Math.max(0, stopAt * 1.6));
      }
    }
    if (c.state === 'drive' && desired === 0 && stopAt !== null && stopAt <= 3 && !(outbreak && c.flee)){
      if (ahead && ahead.inter && ahead.inter.type === 'stop' && c.clearedKey !== ahead.inter.key){
        c.stopWait += dt;
        if (c.stopWait > 0.85){ c.clearedKey = ahead.inter.key; c.stopWait = 0; }
      }
    } else if (desired > 0) c.stopWait = 0;
    /* Deadlock unstuck: reverse slightly if rear is clear, then relocate/despawn cleanly */
    var lim = (c.dir === 0 || c.dir === 2) ? WORLD.w : WORLD.h;
    if (c.state === 'drive' && !(c.isMailTruck && c.mailState !== 'drive') && !(c.isGarbageTruck && c.garbState === 'pickup') && !waitingCtrl && desired <= 2 && c.speed < 4){
      c.blockedT = (c.blockedT || 0) + dt;
      if (c.blockedT >= 1.8 && !c._unstuckTried){
        c._unstuckTried = true;
        var rBlk = _trafficBlockedAhead(c, c.x, c.y, -(c._ca || 1), -(c._sa || 0), 28, 12.5);
        if (!rBlk && c.pos > 72 && c.pos < lim - 72){
          c.pos -= dirSign(c.dir) * 20;
          c.planKey = null;
          var rxy = carLaneXY(c); c.x = rxy.x; c.y = rxy.y;
        }
      }
      if (c.blockedT >= 4.2){
        if (c.driverGone){ removeMesh(c); S.traffic.splice(i, 1); continue; }
        if (_relocateTrafficCar(c)) continue;
      }
    } else {
      c.blockedT = 0;
      c._unstuckTried = false;
    }
    var rate = desired < c.speed ? 150 : 55;
    c.speed += Math.max(-rate * dt, Math.min(rate * dt, desired - c.speed));
    if (c.speed < 0.5 && desired === 0) c.speed = 0;
    c.brake = desired < c.speed - 3 || (desired === 0 && c.speed > 2);
    var step = c.speed * dt;
    if (stopAt !== null && desired === 0 && step > Math.max(0, stopAt)) step = Math.max(0, stopAt);
    c.pos += dirSign(c.dir) * step;
    if (c.pos > lim - 42){ c.pos = 46; c.planKey = null; c.passedKey = null; c.clearedKey = null; }
    if (c.pos < 42){ c.pos = lim - 46; c.planKey = null; c.passedKey = null; c.clearedKey = null; }
    var xy3 = carLaneXY(c); c.x = xy3.x; c.y = xy3.y;
    c.angle = dirAngle(c.dir);
    c._ca = Math.cos(c.angle); c._sa = Math.sin(c.angle);
    _nudgePedOutOfCar(c);
    setCarLights(c, c.brake,
      (ahead && ahead.inter && c.planKey === ahead.inter.key && ahead.delta < 150) ? c.planDir : null,
      c.state === 'abandoned' || (c.isMailTruck && c.mailState === 'delivering'));
    if (outbreak && c.flee && c.state === 'drive'){
      c.honkCd -= dt;
      if (c.honkCd <= 0){ c.honkCd = 2.5 + Math.random() * 4; if (dist(c, S.player) < 380) playCarHonkSound(); }
    }
  }
}

function randPos(){
  for (var k = 0; k < 24; k++){
    var x = 90 + Math.random()*(WORLD.w-180), y = 90 + Math.random()*(WORLD.h-180);
    if (!collide(x, y, 20) && !isPointInCulDeSac(x, y, 10)) return { x: x, y: y };
  }
  return { x: 200, y: 200 };
}
var DOG_COLORS = [0xb8844c, 0x3b2c22, 0xd8b882, 0x7a4c2a, 0xcfd3d6, 0x62432e];
function spawnHuman(kind, atPos){
  var p = atPos ? freeNear(atPos.x, atPos.y, 18) : randPos();
  var isKid = !!(atPos && atPos.isKid);
  var base = { x: p.x, y: p.y, kind: kind, dir: (atPos && atPos.dir !== undefined) ? atPos.dir : Math.random()*Math.PI*2,
    wt: Math.random()*2, walk: Math.random()*6, shotCd: 1 + Math.random()*1.5, burstLeft: 0, burstTick: 0, meleeCd: 0, mesh: null,
    panicT: 0, screamCd: 0, sawPanic: false, isKid: isKid };
  if (kind === 'civ'){
    base.r = isKid ? 11 : 13; base.hp = 20; base.maxhp = 20; base.speed = 62;
    base.color = (atPos && atPos.isMailCarrier) ? 0x5c80b4 : CIV_COLORS[Math.floor(Math.random()*CIV_COLORS.length)];
    base.mesh = isKid ? makeKidMesh(base.color) : makeCivilianMesh(base.color);
    if (atPos && atPos.isCrossingGuard){ base.isCrossingGuard = true; base.holdX = atPos.holdX; base.holdY = atPos.holdY; attachCrossingGuardGear(base.mesh); }
    if (atPos && atPos.isAngler){ base.isAngler = true; base.homeDir = base.dir; attachFishingRod(base.mesh); }
    if (atPos && atPos.isMailCarrier){
      base.isMailCarrier = true; base.mailTruck = atPos.mailTruck;
      base.mailTx = atPos.mailTx; base.mailTy = atPos.mailTy; base.mailPhase = 0;
      attachMailSatchel(base.mesh);
    }
    if (atPos && atPos.isJogger) base.isJogger = true;
    if (atPos && atPos.hasBike){
      base.hasBike = true;
      var bikeM = makeBikeMesh(base.color, isKid ? 0.85 : 1.0);
      bikeM.position.set(0, 0, 0.08);
      base.mesh.add(bikeM);
      base.bikeMesh = bikeM;
      base.mesh.userData.bikeMesh = bikeM;
    }
    if (atPos && atPos.hasDog){
      base.hasDog = true;
      base.offLeash = !!atPos.offLeash;
      var dogFur = DOG_COLORS[Math.floor(Math.random() * DOG_COLORS.length)];
      var dm = makeDogMesh(dogFur);
      base.dogX = base.x + 14; base.dogY = base.y + 12; base.dogDir = base.dir; base.dogWalk = Math.random() * 6;
      dm.position.set(to3X(base.dogX), 0, to3Z(base.dogY));
      scene.add(dm);
      base.dogMesh = dm;
      if (!base.offLeash){
        var lGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.8, 0), new THREE.Vector3(0, 0.4, 0.5)]);
        var lMat = new THREE.LineBasicMaterial({ color: 0x3b2a1e });
        var lLine = new THREE.Line(lGeo, lMat);
        scene.add(lLine);
        base.leashLine = lLine;
      }
    }
    if (atPos && atPos.basketballGroup){
      base.basketballGroup = atPos.basketballGroup;
      base.bballIdx = atPos.bballIdx;
      base.homeX = base.x; base.homeY = base.y;
    }
    if (atPos && atPos.familyLeader){
      base.familyLeader = atPos.familyLeader;
      base.familyOffset = atPos.familyOffset || { side: 18, back: 0 };
    }
  }
  if (kind === 'police'){ base.r = 14; base.hp = 45; base.maxhp = 45; base.speed = 96; base.color = 0x2b50aa;
    base.mesh = makePoliceMesh(); }
  if (kind === 'swat'){ base.r = 14; base.hp = 65; base.maxhp = 65; base.speed = 100; base.color = 0x2a2e36;
    base.mesh = makeSwatMesh(); }
  if (kind === 'mil'){ base.r = 15; base.hp = 85; base.maxhp = 85; base.speed = 104; base.color = 0x5a6248;
    base.mesh = makeMilitaryMesh(); }
  clampWorld(base, base.r);
  if (atPos && atPos.park){ base.inPark = true; base.parkRect = atPos.parkRect || PARK; base.parkTx = base.x; base.parkTy = base.y; base.parkWt = 0; }
  else if ((kind === 'civ' || kind === 'police') && !(atPos && atPos.foot)) initPed(base);
  var hb = makeHpBar(1.2); hb.position.y = isKid ? 1.85 : 2.15; base.mesh.add(hb); base.hpBar = hb;
  scene.add(base.mesh);
  S.humans.push(base);
  return base;
}
/* ============================================================
   SIDEWALK PEDESTRIANS — stay on open neighborhood sidewalks and
   never enter Pond Park's closed interior span or cul-de-sac dead ends.
   ============================================================ */
function initPed(h){
  var bi = 0, bd = 1e9, bj = 0, hd = 1e9, i, d;
  for (i = 0; i < ROAD_XS.length; i++){
    d = Math.abs(h.x - ROAD_XS[i]);
    if (d < bd && !_isRoadPosClosed(1, i, h.y)){ bd = d; bi = i; }
  }
  for (i = 0; i < ROAD_YS.length; i++){
    d = Math.abs(h.y - ROAD_YS[i]);
    if (d < hd && !_isRoadPosClosed(0, i, h.x)){ hd = d; bj = i; }
  }
  if (bd < hd){ h.pAxis = 'V'; h.pRoad = bi; h.pSide = h.x >= ROAD_XS[bi] ? 1 : -1; h.pPos = h.y; }
  else { h.pAxis = 'H'; h.pRoad = bj; h.pSide = h.y >= ROAD_YS[bj] ? 1 : -1; h.pPos = h.x; }
  if (_isRoadPosClosed(h.pAxis === 'V' ? 1 : 0, h.pRoad, h.pPos)){
    h.pAxis = h.pAxis === 'V' ? 'H' : 'V';
    h.pRoad = h.pAxis === 'V' ? bi : bj;
    h.pPos = h.pAxis === 'V' ? h.y : h.x;
  }
  h.pDir = Math.random() < .5 ? 1 : -1;
  h.pLatOff = 0;
  h.pPlan = null; h.pAction = null; h.waitT = 0; h.crossing = false;
  snapPed(h);
}
function snapPed(h){
  var lat = h.pLatOff || 0;
  if (h.pAxis === 'V'){ h.x = ROAD_XS[h.pRoad] + h.pSide * SW_OFF + lat; h.y = h.pPos; h.dir = h.pDir > 0 ? Math.PI / 2 : -Math.PI / 2; }
  else { h.y = ROAD_YS[h.pRoad] + h.pSide * SW_OFF + lat; h.x = h.pPos; h.dir = h.pDir > 0 ? 0 : Math.PI; }
}
var _pedPt = { x: 0, y: 0 }, _pedFrameTick = 0;
function _pedPointXY(h, posVal, latVal){
  if (h.pAxis === 'V'){ _pedPt.x = ROAD_XS[h.pRoad] + h.pSide * SW_OFF + latVal; _pedPt.y = posVal; }
  else { _pedPt.x = posVal; _pedPt.y = ROAD_YS[h.pRoad] + h.pSide * SW_OFF + latVal; }
  return _pedPt;
}
function _pedObsHit(h, px, py){
  var rr = (h.r || 13) + 4;
  if (px < rr || px > WORLD.w - rr || py < rr || py > WORLD.h - rr) return true;
  if (collide(px, py, rr)) return true;
  if (S && S.traffic){
    for (var ti = 0; ti < S.traffic.length; ti++){
      var tc = S.traffic[ti];
      var lim = rr + (tc.r || 26) + 4;
      var dx = px - tc.x, dy = py - tc.y;
      if (dx * dx + dy * dy < lim * lim) return true;
    }
  }
  if (S && S.vehicles){
    for (var vi = 0; vi < S.vehicles.length; vi++){
      var vh = S.vehicles[vi];
      var limV = rr + (vh.r || 26) + 4;
      var vdx = px - vh.x, vdy = py - vh.y;
      if (vdx * vdx + vdy * vdy < limV * limV) return true;
    }
  }
  return false;
}
function _pedPathClear(h, alongPos, latVal){
  var p1 = _pedPointXY(h, alongPos, latVal);
  if (_pedObsHit(h, p1.x, p1.y)) return false;
  var p2 = _pedPointXY(h, alongPos + h.pDir * 22, latVal);
  if (_pedObsHit(h, p2.x, p2.y)) return false;
  return true;
}
function parkPedUpdate(h, dt){
  h.parkWt -= dt;
  var dx = h.parkTx - h.x, dy = h.parkTy - h.y, d = Math.sqrt(dx * dx + dy * dy);
  if (d < 14 || h.parkWt <= 0){
    var pr = h.parkRect || PARK;
    var np = freeNear(pr.x + 36 + Math.random() * (pr.w - 72), pr.y + 36 + Math.random() * (pr.h - 72), 16);
    h.parkTx = np.x; h.parkTy = np.y; h.parkWt = h.isJogger ? (1.5 + Math.random() * 2) : (7 + Math.random() * 6);
    return;
  }
  var spMul = h.isJogger ? 1.15 : 0.55;
  moveEntity(h, h.parkTx, h.parkTy, h.speed * spMul, dt);
}
function _isPedTurnOpen(axis, roadCoord, crossCoord, crossIdx, side){
  var list = axis === 'V' ? ROAD_YS : ROAD_XS;
  var otherAxis = axis === 'V' ? 'H' : 'V';
  if (side > 0 && crossIdx + 1 < list.length) return !isClosedSegmentSpan(otherAxis, roadCoord, crossCoord, list[crossIdx + 1]);
  if (side < 0 && crossIdx - 1 >= 0) return !isClosedSegmentSpan(otherAxis, roadCoord, list[crossIdx - 1], crossCoord);
  return true;
}
function calmPedUpdate(h, dt, idx){
  if (h.waitT > 0){ h.waitT -= dt; if (!_collideDynamicVehiclesOnly(h.x, h.y, h.r + 2)) snapPed(h); return; }
  if (!h.hasBike && !h.isJogger && Math.random() < dt * 0.012){ h.waitT = 1 + Math.random() * 1.8; return; }
  var speed = h.kind === 'police' ? 41 : h.hasBike ? 78 : h.isJogger ? 60 : 33;
  var list = h.pAxis === 'V' ? ROAD_YS : ROAD_XS;
  var lim = h.pAxis === 'V' ? WORLD.h : WORLD.w;
  var best = null, bd = 1e9, bi = -1;
  for (var i = 0; i < list.length; i++){
    var delta = (list[i] - h.pPos) * h.pDir;
    if (delta > -SW_OFF - 12 && delta < bd){ bd = delta; best = list[i]; bi = i; }
  }
  var inter = best !== null ? (h.pAxis === 'V' ? findInter(ROAD_XS[h.pRoad], best) : findInter(best, ROAD_YS[h.pRoad])) : null;
  if (inter){
    if (bd < 160 && bd > -6 && h.pPlan !== inter.key){
      h.pPlan = inter.key;
      var roadCoord = h.pAxis === 'V' ? ROAD_XS[h.pRoad] : ROAD_YS[h.pRoad];
      var straightOpen = true;
      if (h.pDir > 0 && bi + 1 < list.length) straightOpen = !isClosedSegmentSpan(h.pAxis, roadCoord, best, list[bi + 1]);
      else if (h.pDir < 0 && bi - 1 >= 0) straightOpen = !isClosedSegmentSpan(h.pAxis, roadCoord, list[bi - 1], best);
      var turnOpen = _isPedTurnOpen(h.pAxis, best, roadCoord, h.pRoad, 1) || _isPedTurnOpen(h.pAxis, best, roadCoord, h.pRoad, -1);
      var r = Math.random();
      h.pAction = (straightOpen && r < 0.58) ? 'straight' : ((turnOpen && r < 0.88) ? 'turn' : 'reverse');
      if (!straightOpen && h.pAction === 'straight') h.pAction = turnOpen ? 'turn' : 'reverse';
      if (inter.type === 'stop' && h.pAction === 'straight') h.waitT = Math.max(h.waitT, 0.35);
    }
    if (h.pAction === 'turn' && bd <= SW_OFF && bd >= -2){
      var oldRoadCoord = h.pAxis === 'V' ? ROAD_XS[h.pRoad] : ROAD_YS[h.pRoad];
      var newPos = oldRoadCoord + h.pSide * SW_OFF;
      var newSide = -h.pDir;
      var nDir = Math.random() < .5 ? 1 : -1;
      if (!_isPedTurnOpen(h.pAxis, best, oldRoadCoord, h.pRoad, nDir)) nDir = -nDir;
      h.pRoad = bi; h.pAxis = h.pAxis === 'V' ? 'H' : 'V';
      h.pSide = newSide; h.pPos = newPos; h.pDir = nDir; h.pLatOff = 0;
      h.pAction = null; snapPed(h); return;
    }
    if (h.pAction === 'reverse' && bd <= SW_OFF + 4 && bd >= -2){
      h.pDir *= -1; h.pLatOff = 0; h.pAction = null; snapPed(h); return;
    }
    if (h.pAction === 'straight'){
      var enter = ROAD_HALF + 8;
      if (!h.crossing && bd <= enter && bd >= -2){
        if (walkAllowed(h.pAxis === 'V' ? 'NS' : 'EW', inter)) h.crossing = true;
        else { h.pPos = best - h.pDir * enter; snapPed(h); return; }
      }
      if (h.crossing && bd < -enter){ h.crossing = false; h.pAction = null; }
    }
  }
  /* Sidewalk obstacle detour: check every 3rd frame per ped when unobstructed, every frame when actively dodging */
  var curLat = h.pLatOff || 0;
  var targetLat = (h._targetLat !== undefined) ? h._targetLat : curLat;
  if (Math.abs(curLat) > 0.2 || (((idx || 0) + _pedFrameTick) % 3) === 0){
    var curClear = _pedPathClear(h, h.pPos, curLat) && _pedPathClear(h, h.pPos + h.pDir * 16, curLat);
    if (curClear && Math.abs(curLat) > 0.2){
      var centerClear = _pedPathClear(h, h.pPos, 0) && _pedPathClear(h, h.pPos + h.pDir * 16, 0) && _pedPathClear(h, h.pPos - h.pDir * 12, 0);
      if (centerClear) targetLat = 0;
    } else if (!curClear){
      var sOut = h.pSide;
      var candOffs = [10 * sOut, -10 * sOut, 20 * sOut, -20 * sOut, 30 * sOut, -30 * sOut, 40 * sOut, -40 * sOut];
      var foundLat = null;
      for (var coi = 0; coi < candOffs.length; coi++){
        var clat = candOffs[coi];
        if (_pedPathClear(h, h.pPos + h.pDir * 4, clat) && _pedPathClear(h, h.pPos + h.pDir * 18, clat)){
          foundLat = clat; break;
        }
      }
      if (foundLat !== null){
        targetLat = foundLat;
      } else {
        h.pDir *= -1; h.pLatOff = 0; h._targetLat = 0; snapPed(h); return;
      }
    }
    h._targetLat = targetLat;
  }
  if (Math.abs(targetLat - curLat) > 0.1){
    var latStep = Math.sign(targetLat - curLat) * Math.min(Math.abs(targetLat - curLat), 58 * dt);
    var testLat = curLat + latStep;
    var tpNow = _pedPointXY(h, h.pPos, testLat);
    if (!_pedObsHit(h, tpNow.x, tpNow.y)) h.pLatOff = testLat;
  }
  var nextPos = h.pPos + h.pDir * speed * dt;
  var nextXY = _pedPointXY(h, nextPos, h.pLatOff || 0);
  if (!_pedObsHit(h, nextXY.x, nextXY.y)){
    h.pPos = nextPos;
  } else if (Math.abs(targetLat - (h.pLatOff || 0)) < 2){
    h.pDir *= -1;
  }
  h.walk += dt * (h.isJogger ? 11.5 : h.hasBike ? 10 : 7.5);
  if (h.pPos < 90){ h.pPos = 90; h.pDir = 1; h.pLatOff = 0; h._targetLat = 0; }
  if (h.pPos > lim - 90){ h.pPos = lim - 90; h.pDir = -1; h.pLatOff = 0; h._targetLat = 0; }
  snapPed(h);
  if (h.x < h.r || h.x > WORLD.w - h.r || h.y < h.r || h.y > WORLD.h - h.r){
    clampWorld(h, h.r);
  }
}

/* ============================================================
   RESPONSE VEHICLES — the challenge escalates with the threat
   level. Threat 1 (police responding): police SQUAD CARS roll
   in, pull up to the horde (or the player), stop, and put TWO
   OFFICERS out on foot to fight — they never shoot from the car.
   Threat 2: military JEEPS join in — open-top, with a standing
   GUNNER in the back who shoots at the player character AND the
   zombies. Threat 3 (severe): more jeeps and squad cars.
   There are NO tanks in this game.
   Both vehicle types carry a crew that can be TURNED: press
   INFECT beside one, or land an Infector's Biomass grenade on
   one, and it stops dead while its whole crew climbs out as
   zombies — two officers from a squad car, the driver AND the
   gunner from a jeep (see infectVehicleCrew).
   ============================================================ */
var _squadShared = null;
function getSquadShared(){
  if (_squadShared) return _squadShared;
  var doorG = new THREE.BoxGeometry(1.15, 0.34, 0.03);
  _squadShared = {
    doorMat: new THREE.MeshStandardMaterial({ color: 0xdfe5ea, roughness: .4, metalness: .3 }),
    barMat: new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: .6 }),
    doorsGeo: _mergeParts([
      _bakePart(doorG.clone(), -0.05, 0.5, -0.57),
      _bakePart(doorG.clone(), -0.05, 0.5,  0.57)
    ]),
    barBaseGeo: _bakePart(new THREE.BoxGeometry(0.85, 0.07, 0.3), -0.1, 1.24, 0),
    barBulbGeo: new THREE.BoxGeometry(0.36, 0.13, 0.26)
  };
  return _squadShared;
}
function makeSquadCarMesh(){
  var grp = makeCar(0x1d2a4a);
  var ss = getSquadShared();
  grp.add(new THREE.Mesh(ss.doorsGeo, ss.doorMat));
  grp.add(new THREE.Mesh(ss.barBaseGeo, ss.barMat));
  var redMat = new THREE.MeshBasicMaterial({ color: 0xff2d20 });
  var blueMat = new THREE.MeshBasicMaterial({ color: 0x2d6bff });
  var rl = new THREE.Mesh(ss.barBulbGeo, redMat);
  rl.position.set(-0.1, 1.34, -0.14); grp.add(rl);
  var bl = new THREE.Mesh(ss.barBulbGeo, blueMat);
  bl.position.set(-0.1, 1.34, 0.14); grp.add(bl);
  grp.userData.barMats = [redMat, blueMat];
  return grp;
}
/* Signed-off Studio military jeep (Dec 20 2026) ported intact:
   army brownish-green olive drab #3d3e21, white circle-star hood,
   seated driver, standing rear gunner + rotating turret, spinning wheels.
   Source: assets/zone3/military-jeep/ (buildJeep.ts/buildSoldiers.ts). */
var _jeepShared = null;
function getJeepShared(){
  if (_jeepShared) return _jeepShared;
  function cnv(w,h,fn){ var c=document.createElement('canvas'); c.width=w; c.height=h; fn(c.getContext('2d'),w,h);
    var t=new THREE.CanvasTexture(c); return t; }
  var camoTex = cnv(128,128,function(g){ g.fillStyle='#3a3d28'; g.fillRect(0,0,128,128);
    var cols=['#2e3018','#4a4830','#241e10','#55523a','#363a22'];
    for(var i=0;i<70;i++){ g.fillStyle=cols[i%cols.length]; g.beginPath();
      g.ellipse((i*37)%128,(i*53)%128,8+(i%5)*5,5+(i%4)*4,i,0,7); g.fill(); } });
  camoTex.wrapS=camoTex.wrapT=THREE.RepeatWrapping;
  var starTex = cnv(256,256,function(g){ g.clearRect(0,0,256,256); g.strokeStyle='#fafaf5'; g.lineWidth=13;
    g.beginPath(); g.arc(128,128,104,0,7); g.stroke(); g.fillStyle='#fafaf5'; g.beginPath();
    for(var i=0;i<10;i++){ var r=i%2?42:102, a=-Math.PI/2+i*Math.PI/5;
      var x=128+Math.cos(a)*r, y=128+Math.sin(a)*r; if(i===0)g.moveTo(x,y); else g.lineTo(x,y); }
    g.closePath(); g.fill(); });
  _jeepShared = {
    olive: new THREE.MeshStandardMaterial({ color: 0x3d3e21, roughness: .9, metalness: .08 }),
    oliveDark: new THREE.MeshStandardMaterial({ color: 0x2c2d17, roughness: .88, metalness: .12 }),
    chassis: new THREE.MeshStandardMaterial({ color: 0x262924, roughness: .65, metalness: .52 }),
    tire: new THREE.MeshStandardMaterial({ color: 0x1e2022, roughness: .92 }),
    rim: new THREE.MeshStandardMaterial({ color: 0x464827, roughness: .7, metalness: .3 }),
    rimDark: new THREE.MeshStandardMaterial({ color: 0x252725, roughness: .6, metalness: .4 }),
    glass: new THREE.MeshStandardMaterial({ color: 0xd9edf7, roughness: .15, metalness: .2, transparent: true, opacity: .5 }),
    seat: new THREE.MeshStandardMaterial({ color: 0x6f6741, roughness: .95 }),
    light: new THREE.MeshStandardMaterial({ color: 0xfff8dc, emissive: 0xfff0c0, emissiveIntensity: .5 }),
    camo: new THREE.MeshStandardMaterial({ map: camoTex, roughness: .95 }),
    skin: new THREE.MeshStandardMaterial({ color: 0xd9aa7d, roughness: .65 }),
    boot: new THREE.MeshStandardMaterial({ color: 0x2a1e16, roughness: .85 }),
    gun: new THREE.MeshStandardMaterial({ color: 0x2b2f33, roughness: .34, metalness: .78 }),
    gunDark: new THREE.MeshStandardMaterial({ color: 0x1d2023, roughness: .46, metalness: .68 }),
    star: new THREE.MeshBasicMaterial({ map: starTex, transparent: true, depthWrite: false }),
    flash: new THREE.MeshBasicMaterial({ color: 0xffc845, transparent: true, opacity: .95 })
  };
  return _jeepShared;
}
function _jeepBox(parent,mat,w,h,d,x,y,z,rz){ var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z); if(rz)m.rotation.z=rz; m.castShadow=true; parent.add(m); return m; }
function _jeepSoldierHead(parent,js,x,y,z){
  var head=new THREE.Mesh(new THREE.SphereGeometry(0.145,14,12),js.skin);
  head.scale.set(0.92,1.05,0.95); head.position.set(x,y,z); parent.add(head);
  var helm=new THREE.Mesh(new THREE.SphereGeometry(0.165,14,10,0,Math.PI*2,0,Math.PI*0.55),js.oliveDark);
  helm.position.set(x,y+0.035,z); parent.add(helm);
  var brim=new THREE.Mesh(new THREE.CylinderGeometry(0.185,0.185,0.025,16),js.oliveDark);
  brim.position.set(x,y+0.045,z); parent.add(brim);
  /* eyes + mouth on +X face */
  [-0.05,0.05].forEach(function(dz){ var e=new THREE.Mesh(new THREE.BoxGeometry(0.02,0.035,0.045),
    new THREE.MeshBasicMaterial({color:0x141414})); e.position.set(x+0.13,y+0.01,z+dz); parent.add(e); });
  var mouth=new THREE.Mesh(new THREE.BoxGeometry(0.02,0.018,0.07),
    new THREE.MeshBasicMaterial({color:0x6b3a2a})); mouth.position.set(x+0.135,y-0.07,z); parent.add(mouth);
}
function _jeepArm(parent,js,x,y,z,rz,rx,len){
  var a=new THREE.Mesh(new THREE.CylinderGeometry(0.055,0.05,len||0.42,8),js.camo);
  a.position.set(x,y,z); a.rotation.z=rz||0; if(rx)a.rotation.x=rx; parent.add(a); return a;
}
function makeJeepMesh(){
  var js=getJeepShared();
  var grp=new THREE.Group();
  /* chassis + tub + hood (forward = +X, as game vehicles) */
  _jeepBox(grp,js.chassis,2.45,0.16,1.18,0,0.42,0);
  _jeepBox(grp,js.olive,2.55,0.42,1.34,-0.05,0.68,0);
  _jeepBox(grp,js.olive,0.95,0.34,1.16,0.88,0.82,0);           /* hood block */
  _jeepBox(grp,js.olive,0.98,0.07,1.2,0.88,1.0,0);             /* hood top */
  var star=new THREE.Mesh(new THREE.PlaneGeometry(0.82,0.82),js.star);
  star.rotation.set(-Math.PI/2,0,-Math.PI/2); star.position.set(0.88,1.045,0); star.renderOrder=2; grp.add(star);
  /* grille + headlights + bumper */
  _jeepBox(grp,js.oliveDark,0.08,0.52,1.16,1.38,0.72,0);
  for(var gi=-3;gi<=3;gi++) _jeepBox(grp,js.olive,0.05,0.4,0.045,1.43,0.72,gi*0.14);
  [-0.48,0.48].forEach(function(z){ var hl=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.09,0.07,12),js.light);
    hl.rotation.z=Math.PI/2; hl.position.set(1.44,0.86,z); grp.add(hl); });
  _jeepBox(grp,js.chassis,0.12,0.14,1.3,1.46,0.4,0);
  /* fenders */
  [-0.72,0.72].forEach(function(z){ _jeepBox(grp,js.olive,0.85,0.07,0.3,0.9,0.92,z);
    _jeepBox(grp,js.olive,0.9,0.07,0.26,-0.88,0.92,z); });
  /* windshield frame + glass */
  var shield=new THREE.Group(); shield.position.set(0.38,0.92,0); shield.rotation.z=-0.1; grp.add(shield);
  _jeepBox(shield,js.olive,0.06,0.58,0.07,0,0.29,-0.62); _jeepBox(shield,js.olive,0.06,0.58,0.07,0,0.29,0.62);
  _jeepBox(shield,js.olive,0.06,0.07,1.3,0,0.58,0); _jeepBox(shield,js.olive,0.06,0.07,1.3,0,0.02,0);
  _jeepBox(shield,js.glass,0.03,0.5,1.18,0,0.3,0);
  /* seats + rear bed walls */
  [-0.34,0.34].forEach(function(z){ _jeepBox(grp,js.seat,0.46,0.1,0.46,0.02,0.82,z);
    _jeepBox(grp,js.seat,0.1,0.48,0.46,-0.22,1.05,z); });
  _jeepBox(grp,js.olive,1.05,0.34,0.08,-0.82,0.95,-0.63);
  _jeepBox(grp,js.olive,1.05,0.34,0.08,-0.82,0.95,0.63);
  _jeepBox(grp,js.olive,0.08,0.42,1.34,-1.34,0.9,0);
  /* wheels: clean olive rims, aligned spokes, spin as rigid groups */
  var wheels=[];
  [[0.9,-0.66],[0.9,0.66],[-0.88,-0.66],[-0.88,0.66]].forEach(function(p){
    var wg=new THREE.Group(); wg.position.set(p[0],0.34,p[1]); grp.add(wg);
    var tire=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.34,0.24,20),js.tire);
    tire.rotation.x=Math.PI/2; tire.castShadow=true; wg.add(tire);
    var dish=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.2,0.26,16),js.rimDark);
    dish.rotation.x=Math.PI/2; wg.add(dish);
    for(var s=0;s<5;s++){ var sp=new THREE.Mesh(new THREE.BoxGeometry(0.07,0.34,0.27),js.rim);
      sp.rotation.z=s*Math.PI*2/5; wg.add(sp); }
    var hub=new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.075,0.3,12),js.rimDark);
    hub.rotation.x=Math.PI/2; wg.add(hub);
    wheels.push(wg);
  });
  grp.userData.wheels=wheels;
  /* driver: seated camo soldier, hands to steering wheel */
  var driver=new THREE.Group(); driver.position.set(0.02,0.88,-0.34); grp.add(driver);
  _jeepBox(driver,js.camo,0.34,0.52,0.4,0,0.32,0);
  _jeepSoldierHead(driver,js,0.02,0.78,0);
  _jeepArm(driver,js,0.22,0.42,-0.24,1.15); _jeepArm(driver,js,0.22,0.42,0.24,1.15);
  [-0.12,0.12].forEach(function(z){ _jeepBox(driver,js.camo,0.42,0.13,0.14,0.2,0.02,z);
    _jeepBox(driver,js.boot,0.2,0.09,0.12,0.46,-0.16,z); });
  var sw=new THREE.Mesh(new THREE.TorusGeometry(0.19,0.028,8,20),js.chassis);
  sw.position.set(0.34,1.28,-0.34); sw.rotation.y=Math.PI/2; sw.rotation.x=0.25; grp.add(sw);
  grp.userData.driver=driver;
  /* turret: pedestal + standing gunner + M2-style gun, rotates to aim */
  var turret=new THREE.Group(); turret.position.set(-0.78,0.82,0); grp.add(turret);
  var base=new THREE.Mesh(new THREE.CylinderGeometry(0.24,0.28,0.08,16),js.gunDark);
  base.position.y=0.04; turret.add(base);
  var post=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.1,0.85,12),js.gunDark);
  post.position.set(0.18,0.48,0); turret.add(post);
  var gunner=new THREE.Group(); gunner.position.set(-0.22,0,0); turret.add(gunner);
  [-0.11,0.11].forEach(function(z){ _jeepBox(gunner,js.camo,0.15,0.62,0.15,0,0.36,z);
    _jeepBox(gunner,js.boot,0.24,0.09,0.13,0.04,0.05,z); });
  _jeepBox(gunner,js.camo,0.36,0.55,0.42,0,0.95,0);
  _jeepSoldierHead(gunner,js,0.02,1.42,0);
  _jeepArm(gunner,js,0.28,1.02,-0.24,1.25); _jeepArm(gunner,js,0.28,1.02,0.24,1.25);
  var gun=new THREE.Group(); gun.position.set(0.18,0.95,0); turret.add(gun);
  _jeepBox(gun,js.gun,0.62,0.16,0.15,0.1,0,0);
  _jeepBox(gun,js.gunDark,0.4,0.05,0.13,0.12,0.11,0);
  var barrel=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.04,0.62,10),js.gunDark);
  barrel.rotation.z=Math.PI/2; barrel.position.set(0.68,0.02,0); gun.add(barrel);
  _jeepBox(gun,js.oliveDark,0.22,0.24,0.1,0.05,-0.18,0.14); /* ammo box */
  var flash=new THREE.Mesh(new THREE.ConeGeometry(0.11,0.34,8),js.flash);
  flash.rotation.z=-Math.PI/2; flash.position.set(1.12,0.02,0); flash.visible=false; gun.add(flash);
  grp.userData.gunner=gunner;
  grp.userData.driverCrew=driver;
  grp.userData.gunnerTurret=turret;
  grp.userData.muzzleFlash=flash;
  return grp;
}
var _swatVanShared = null;
function getSwatVanShared(){
  if (_swatVanShared) return _swatVanShared;
  var wGeo = new THREE.CylinderGeometry(0.30, 0.30, 0.22, 12);
  var sGeo = new THREE.BoxGeometry(2.05, 0.12, 0.03);
  var hGeo = new THREE.BoxGeometry(0.08, 0.14, 0.26);
  _swatVanShared = {
    hullMat: new THREE.MeshStandardMaterial({ color: 0x1b2028, roughness: .52, metalness: .45 }),
    trimMat: new THREE.MeshStandardMaterial({ color: 0x101318, roughness: .7, metalness: .35 }),
    glassMat: new THREE.MeshStandardMaterial({ color: 0x202c3a, roughness: .18, metalness: .45 }),
    stripeMat: new THREE.MeshStandardMaterial({ color: 0x9eb0c8, roughness: .4 }),
    wheelMat: new THREE.MeshStandardMaterial({ color: 0x121418, roughness: .9 }),
    headMat: new THREE.MeshBasicMaterial({ color: 0xffe9a8 }),
    hullCabGeo: _mergeParts([
      _bakePart(new THREE.BoxGeometry(2.25, 1.05, 1.38), -0.22, 0.80, 0),
      _bakePart(new THREE.BoxGeometry(0.76, 0.84, 1.32), 1.18, 0.69, 0)
    ]),
    windshieldGeo: _bakePart(new THREE.BoxGeometry(0.10, 0.34, 1.18), 1.22, 0.90, 0, 1, 1, 1, 0, 0, -0.24),
    trimStaticGeo: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.22, 0.24, 1.44), 1.56, 0.36, 0),
      _bakePart(new THREE.BoxGeometry(0.32, 0.08, 0.94), 0.88, 1.36, 0)
    ]),
    stripesGeo: _mergeParts([
      _bakePart(sGeo.clone(), -0.20, 0.72, -0.70),
      _bakePart(sGeo.clone(), -0.20, 0.72,  0.70)
    ]),
    wheelsGeo: _mergeParts([[-0.95,-0.68],[0.95,-0.68],[-0.95,0.68],[0.95,0.68]].map(function(p){
      return _bakePart(wGeo.clone(), p[0], 0.30, p[1], 1, 1, 1, Math.PI / 2);
    })),
    headsGeo: _mergeParts([
      _bakePart(hGeo.clone(), 1.57, 0.54, -0.44),
      _bakePart(hGeo.clone(), 1.57, 0.54,  0.44)
    ]),
    barBulbGeo: new THREE.BoxGeometry(0.28, 0.13, 0.38),
    doorGeoL: _bakePart(new THREE.BoxGeometry(0.07, 0.88, 0.64), 0, 0, 0.33),
    doorGeoR: _bakePart(new THREE.BoxGeometry(0.07, 0.88, 0.64), 0, 0, -0.33)
  };
  return _swatVanShared;
}
function makeSwatVanMesh(){
  var sv = getSwatVanShared();
  var grp = new THREE.Group();
  grp.add(new THREE.Mesh(sv.hullCabGeo, sv.hullMat));
  grp.add(new THREE.Mesh(sv.windshieldGeo, sv.glassMat));
  grp.add(new THREE.Mesh(sv.trimStaticGeo, sv.trimMat));
  grp.add(new THREE.Mesh(sv.stripesGeo, sv.stripeMat));
  grp.add(new THREE.Mesh(sv.wheelsGeo, sv.wheelMat));
  grp.add(new THREE.Mesh(sv.headsGeo, sv.headMat));
  var redMat = new THREE.MeshBasicMaterial({ color: 0xff2d20 });
  var blueMat = new THREE.MeshBasicMaterial({ color: 0x2d6bff });
  var rl = new THREE.Mesh(sv.barBulbGeo, redMat);
  rl.position.set(0.88, 1.44, -0.24); grp.add(rl);
  var bl = new THREE.Mesh(sv.barBulbGeo, blueMat);
  bl.position.set(0.88, 1.44, 0.24); grp.add(bl);
  grp.userData.barMats = [redMat, blueMat];
  var doorL = new THREE.Group(); doorL.position.set(-1.35, 0.78, -0.66); grp.add(doorL);
  doorL.add(new THREE.Mesh(sv.doorGeoL, sv.trimMat));
  var doorR = new THREE.Group(); doorR.position.set(-1.35, 0.78, 0.66); grp.add(doorR);
  doorR.add(new THREE.Mesh(sv.doorGeoR, sv.trimMat));
  grp.userData.doorL = doorL;
  grp.userData.doorR = doorR;
  return grp;
}
var VEH_STATS = {
  /* Vehicle health vs the Brute: the Brute's slam deals 130, so
     health sits in the band where TWO slams leave the vehicle alive and
     exactly THREE destroy it — squad 300, swatvan 320, jeep 390. */
  squad:   { hp: 300, r: 30, speed: 118, range: 178, dmg: 2,  cd: 1.3,  big: false, label: 'SQUAD CAR',     color: '#9fc2ff', barW: 1.9, barY: 2.1,  lblY: 2.45 },
  swatvan: { hp: 320, r: 34, speed: 108, range: 185, dmg: 3,  cd: 1.4,  big: false, label: 'SWAT VAN',      color: '#cbd5e1', barW: 2.2, barY: 2.55, lblY: 2.95 },
  jeep:    { hp: 390, r: 30, speed: 106, range: 235, dmg: 6, /* Aaron 2026-12-23: jeep gunner damage 5->6, burst stays 6 */  cd: 1.35, big: false, label: 'JEEP · GUNNER', color: '#ffd9a0', barW: 2.0, barY: 2.3,  lblY: 2.7  }
};
function countVehicles(kind){
  var n = 0;
  for (var i = 0; i < S.vehicles.length; i++) if (S.vehicles[i].kind === kind) n++;
  return n;
}
function spawnVehicle(kind, atPos, meta){
  kind = kind || 'squad';
  meta = meta || {};
  var st = VEH_STATS[kind];
  var edge = Math.floor(Math.random()*4);
  var crewCount = meta.crewCount !== undefined ? meta.crewCount : 0;
  var vExt = VEH_HALF_EXTENTS[kind] || VEH_HALF_EXTENTS.squad;
  var v = {
    isVeh: true, r: st.r, hl: vExt.hl, hw: vExt.hw, hp: st.hp, maxhp: st.hp, speed: st.speed, angle: 0, moveDir: 0, aimAngle: 0, _ca: 1, _sa: 0,
    shotCd: 0.45, burstLeft: 0, burstTick: 0, kind: kind, mesh: null,
    crewCount: crewCount, officersInside: meta.officersInside !== undefined ? meta.officersInside : (kind === 'swatvan' ? Math.max(0, crewCount - 1) : crewCount),
    deployed: false, doorsOpen: false, parked: false, patrolDir: Math.random() * Math.PI * 2, patrolT: 0
  };
  if (atPos){ v.x = atPos.x; v.y = atPos.y; }
  else if (edge === 0){ v.x = 80; v.y = Math.random()*WORLD.h; }
  else if (edge === 1){ v.x = WORLD.w-80; v.y = Math.random()*WORLD.h; }
  else if (edge === 2){ v.x = Math.random()*WORLD.w; v.y = 80; }
  else { v.x = Math.random()*WORLD.w; v.y = WORLD.h-80; }
  v.mesh = kind === 'squad' ? makeSquadCarMesh() : kind === 'swatvan' ? makeSwatVanMesh() : makeJeepMesh();
  if (crewCount <= 0 && v.mesh && v.mesh.userData && v.mesh.userData.gunner) v.mesh.userData.gunner.visible = false; if (v.mesh.userData.driverCrew) v.mesh.userData.driverCrew.visible = false;
  scene.add(v.mesh);
  var lbl = makeLabelSprite(st.label, st.color); lbl.position.y = st.lblY; v.mesh.add(lbl);
  var hb = makeHpBar(st.barW); hb.position.y = st.barY; v.mesh.add(hb); v.hpBar = hb;
  S.vehicles.push(v);
  if (!meta.silent){
    playVehicleSpawnSound(kind);
  }
  return v;
}
function makeZombieMeshFor(cls){
  if (cls === 'brutal'){ var b = makeBrutalMesh();
    var l1 = makeLabelSprite('BRUTE', '#ff8a7a'); l1.position.y = 3.55; b.add(l1); return b; }
  if (cls === 'infector'){ var l = makeInfectorMesh();
    var l2 = makeLabelSprite('INFECTOR', '#a8ff6b'); l2.position.y = 2.55; l2.scale.set(2.6, .65, 1); l.add(l2); return l; }
  if (cls === 'runner'){ var r = makeStriderMesh();
    var l3 = makeLabelSprite('RUNNER', '#ffe27a'); l3.position.y = 2.42; l3.scale.set(2.4, .6, 1); r.add(l3); return r; }
  if (cls === 'mutator'){ var mut = buildMutator(getMutatorTextures());
    var l4 = makeLabelSprite('MUTATOR', '#5cffb0'); l4.position.y = 2.45; l4.scale.set(2.5, .62, 1); mut.group.add(l4);
    mut.group.userData.mutatorCtrl = mut; return mut.group; }
  return makeStandardZombieMesh();
}
var ZOMBIE_SPEEDS = {
  standard: { base: 72, chase: 149, lunge: 240 },
  infector: { base: 85 },
  runner:   { base: 164, leap: 395 },
  brutal:   { base: 68, chaseMid: 88, chaseFar: 118 },
  mutator:  { base: 77 }
};
function makeZombie(cls, x, y){
  var z = { cls: cls, x: x, y: y, dir: Math.random()*Math.PI*2, wt: 0, walk: Math.random()*6,
    atkCd: 0, grenadeCd: 1.5 + Math.random()*1.2, leapT: 0, shudderT: 0, target: null, chasing: false, mesh: null };
  /* Health by class: Standard 20 · Infector 30 · Runner 30 · Mutator 50 · Brute 60. */
  if (cls === 'standard'){ z.r = 14; z.hp = 20; z.maxhp = 20; z.speed = ZOMBIE_SPEEDS.standard.base; z.dmg = 9; }
  if (cls === 'infector'){ z.r = 15; z.hp = 30; z.maxhp = 30; z.speed = ZOMBIE_SPEEDS.infector.base; z.dmg = 8;
    z.throwAnimT = 0; z.lungeAnimT = 0; }
  if (cls === 'runner'){ z.r = 13; z.hp = 30; z.maxhp = 30; z.speed = ZOMBIE_SPEEDS.runner.base; z.dmg = 11;
    z.chaseT = 0; z.chaseTarget = null; z.chaseMaxed = false; /* Tireless Chase build-up */ }
  if (cls === 'brutal'){ z.r = 30; z.hp = 60; z.maxhp = 60; z.speed = ZOMBIE_SPEEDS.brutal.base; z.dmg = 34;
    z.smashCd = 0.4; z.smashRadius = 118; z.smashAnimT = 0; z.smashPending = false; }
  if (cls === 'mutator'){ z.r = 14; z.hp = 50; z.maxhp = 50; z.speed = ZOMBIE_SPEEDS.mutator.base; z.dmg = 0;
    z.mutateCd = 0; z.mutateAnimT = 0; z.mutateTarget = null; z.mutateTargetCls = 'infector'; z.mutateMode = 'IDLE'; z.walking = false; }
  z.mesh = makeZombieMeshFor(cls); scene.add(z.mesh);
  var hb = makeHpBar(cls === 'brutal' ? 2.4 : 1.2);
  hb.position.y = cls === 'brutal' ? 3.2 : cls === 'infector' ? 2.35 : cls === 'mutator' ? 2.22 : cls === 'runner' ? 2.2 : 2.1;
  z.mesh.add(hb); z.hpBar = hb;
  return z;
}
function removeMesh(e){
  if (!e) return;
  if (e.mutateHighlightRing){
    if (e.mutateHighlightRing.parent) e.mutateHighlightRing.parent.remove(e.mutateHighlightRing);
    e.mutateHighlightRing = null;
  }
  if (e.mutateHighlightMat){ e.mutateHighlightMat.dispose(); e.mutateHighlightMat = null; }
  if (e.mesh){
    if (e.mesh.userData && e.mesh.userData.mutatorCtrl && e.mesh.userData.mutatorCtrl.dispose){
      e.mesh.userData.mutatorCtrl.dispose();
    }
    scene.remove(e.mesh); e.mesh = null;
  }
  if (e.dogMesh){
    scene.remove(e.dogMesh); e.dogMesh = null;
  }
  if (e.leashLine){
    scene.remove(e.leashLine);
    if (e.leashLine.geometry) e.leashLine.geometry.dispose();
    if (e.leashLine.material) e.leashLine.material.dispose();
    e.leashLine = null;
  }
}

/* ---------------- Infection & Biomass ---------------- */
function gainBiomass(n, x, y){
  S.biomass = Math.min(BIO_MAX, S.biomass + n); S.bioEarned += n;
  refreshMutationButtons(); updateHUD();
}
/* Panic spreads through nearby civilians: they scream, throw their arms up
   (handled in the mesh sync) and run. Panicked civilians panic others they pass. */
function panicNearby(x, y, radius, dur){
  if (!S) return;
  var r2 = radius * radius;
  for (var i = 0; i < S.humans.length; i++){
    var h = S.humans[i];
    if (h.kind !== 'civ') continue;
    var dx = h.x - x, dy = h.y - y;
    if (dx*dx + dy*dy < r2){
      var fresh = h.panicT <= 0;
      h.panicT = Math.max(h.panicT, (dur || 4) + Math.random() * 2);
      if (fresh) h.screamCd = 1 + Math.random() * 3;
    }
  }
}
/* The turning point: first infection -> witnesses freak out, traffic flees or is
   abandoned, and police respond with a brief warning beat before lethal fire. */
function triggerOutbreak(x, y){
  if (!S || S.outbreakStarted) return;
  S.outbreakStarted = true; S.outbreakT = S.t;
  S.policeWarnT = 2.6;
  panicNearby(x, y, 480, 6);
  playOutbreakAlarmSound();
}
/* Biomass awards — what an infection pays depends on WHO lands it.
   The player and the evolved classes (Infector, Runner, Brute) earn the
   full rate; a regular Standard Zombie earns the lower rate. */
function bioValue(kind, elite){
  if (kind === 'civ') return elite ? 2 : 1;
  if (kind === 'police') return elite ? 4 : 3;
  if (kind === 'swat') return elite ? 5 : 4;
  return elite ? 6 : 5; /* military */
}
function infectHuman(h, byPlayer, elite){
  var idx = S.humans.indexOf(h); if (idx < 0) return;
  var hx = h.x, hy = h.y;
  if (h.pgSlot){
    detachPlaygroundKid(h);
    var safePt = freeNear(hx, hy, 14);
    hx = safePt.x; hy = safePt.y;
  }
  S.humans.splice(idx, 1); removeMesh(h);
  var nz = makeZombie('standard', hx, hy);
  clampWorld(nz, nz.r);
  nz.shudderT = 0.55;
  S.zombies.push(nz);
  S.infected++;
  gainBiomass(bioValue(h.kind, elite), hx, hy);
  spawnInfectBurst(hx, hy);
  if (byPlayer) playInfectSound();
  if (!S.outbreakStarted) triggerOutbreak(hx, hy);
  else panicNearby(hx, hy, 320, 4.0);
  checkThreat(); updateHUD();
}
/* ============================================================
   DRIVER INFECTION — a moving traffic car has a driver, and the
   driver can be turned. Walk up to a driving car and press
   INFECT, or land an Infector's Biomass grenade on one: the car
   brakes to a stop at the curb, the driver climbs out already
   turned — a new Standard Zombie — and immediately hunts the
   nearest people like any other zombie. The driver counts as a
   civilian infection at the attacker's rate.
   ============================================================ */
function infectDriver(c, byPlayer){
  if (!c || c.driverGone || (c.state !== 'drive' && c.state !== 'abandoning')) return false;
  if (c.turn){
    c.pos = (c.dir === 0 || c.dir === 2) ? c.x : c.y;
    c.turn = null;
    c.pull = 16;
  }
  c.flee = false; c.state = 'abandoned'; c.driverGone = true; c.speed = 0; c.brake = true;
  if (c.mesh) setCarLights(c, true, null, true);
  var px = Math.cos((c.angle || 0) + Math.PI / 2), py = Math.sin((c.angle || 0) + Math.PI / 2);
  var door = freeNear(c.x + px * 30, c.y + py * 30, 14);
  var nz = makeZombie('standard', door.x, door.y);
  nz.shudderT = 0.55;
  S.zombies.push(nz);
  S.infected++;
  gainBiomass(bioValue(c.isPolicePatrol ? 'police' : 'civ', true), door.x, door.y);
  spawnInfectBurst(door.x, door.y);
  burst(c.x, c.y, 0xffc857, 6);
  if (byPlayer) playInfectSound();
  if (!S.outbreakStarted) triggerOutbreak(door.x, door.y);
  else panicNearby(door.x, door.y, 260, 3.5);
  checkThreat(); updateHUD();
  return true;
}
/* ============================================================
   RESPONSE-VEHICLE CREWS — a squad car or a jeep is only as good
   as the people inside it, and those people can be TURNED.
   leaveHusk() stops the vehicle dead where it stands: it leaves
   S.vehicles (so nothing hunts it, shoots from it, or syncs it
   any more) and its mesh stays in the street as an empty shell —
   label and HP bar hidden, and a jeep's gunner gone (he climbed
   out). deployOfficers() is the squad car's normal move: pull
   up, stop, and put TWO live officers out on foot to fight.
   infectVehicleCrew() is the infection version: the whole crew
   climbs out already TURNED — two officers from a squad car,
   the driver AND the gunner from a jeep — each paying out at
   the full (elite) rate for their kind.
   ============================================================ */
function leaveHusk(v){
  var hExt = VEH_HALF_EXTENTS[v.kind] || VEH_HALF_EXTENTS.squad;
  var faceA = v.moveDir !== undefined ? v.moveDir : (v.dir !== undefined ? v.dir : (v.angle || 0));
  if (S && S.huskBoxes){
    S.huskBoxes.push({
      x: v.x, y: v.y, hl: v.hl || hExt.hl, hw: v.hw || hExt.hw,
      ca: Math.cos(faceA), sa: Math.sin(faceA)
    });
  }
  if (v.mesh){
    v.mesh.traverse(function(o){ if (o.isSprite) o.visible = false; });
    if (v.mesh.userData.gunner) v.mesh.userData.gunner.visible = false; if (v.mesh.userData.driverCrew) v.mesh.userData.driverCrew.visible = false;
    if (v.mesh.userData.doorL) v.mesh.userData.doorL.rotation.y = -2.0;
    if (v.mesh.userData.doorR) v.mesh.userData.doorR.rotation.y = 2.0;
    S.husks.push(v.mesh);
    v.mesh = null;
  }
  v.hpBar = null;
}
function crewDoors(v){
  var a = (v.angle !== undefined ? v.angle : 0) + Math.PI / 2;
  var px = Math.cos(a), py = Math.sin(a), out = [];
  for (var s = -1; s <= 1; s += 2) out.push(freeNear(v.x + px * s * 36, v.y + py * s * 36, 14));
  return out;
}
function deployOfficers(v){
  var idx = S.vehicles.indexOf(v); if (idx < 0) return;
  var count = v.crewCount !== undefined ? v.crewCount : 2;
  v.crewCount = 0; v.officersInside = 0;
  S.vehicles.splice(idx, 1);
  leaveHusk(v);
  if (count > 0){
    var doors = crewDoors(v);
    for (var di = 0; di < count; di++){
      var pt = doors[di % doors.length];
      spawnHuman('police', { x: pt.x, y: pt.y, foot: true });
    }
  }
  burst(v.x, v.y, 0x9fc2ff, 8);
  playDeploySound('police');
}
function deploySwatVan(v){
  if (!v || v.deployed) return;
  v.deployed = true;
  v.doorsOpen = true;
  v.parked = true;
  v.speed = 0;
  var count = v.officersInside !== undefined ? v.officersInside : 4;
  var prevCrew = v.crewCount !== undefined ? v.crewCount : (1 + count);
  count = Math.max(0, Math.min(count, prevCrew));
  var backA = (v.moveDir !== undefined ? v.moveDir : v.angle || 0) + Math.PI;
  var bx = Math.cos(backA), by = Math.sin(backA);
  var px = -by, py = bx;
  var offsets = [-34, -12, 12, 34];
  for (var i = 0; i < count; i++){
    var lat = offsets[i % offsets.length];
    var distB = 46 + Math.floor(i / 4) * 26;
    var spot = freeNear(v.x + bx * distB + px * lat, v.y + by * distB + py * lat, 14);
    spawnHuman('swat', { x: spot.x, y: spot.y, foot: true });
  }
  v.officersInside = 0;
  v.crewCount = Math.max(0, prevCrew - count); /* only the remaining driver stays inside the parked SWAT van */
  burst(v.x + bx * 40, v.y + by * 40, 0xcbd5e1, 10);
  playDeploySound('swat');
}
function infectVehicleCrew(v, byPlayer){
  var idx = S.vehicles.indexOf(v); if (idx < 0) return false;
  var crew = v.crewCount !== undefined ? v.crewCount : 2;
  v.crewCount = 0;
  v.officersInside = 0;
  v.deploying = false;
  v.deployT = 0;
  v.speed = 0;
  S.vehicles.splice(idx, 1);
  leaveHusk(v);
  if (crew <= 0){
    burst(v.x, v.y, 0x7dff9e, 6);
    if (byPlayer) playInfectSound();
    updateHUD();
    return true;
  }
  var kind = v.kind === 'squad' ? 'police' : v.kind === 'swatvan' ? 'swat' : 'mil';
  var bioPerCrew = (kind === 'swat') ? 4 : bioValue(kind, true);
  var doors = crewDoors(v);
  for (var i = 0; i < crew; i++){
    var baseDoor = doors[i % doors.length];
    var pt = i < doors.length ? baseDoor : freeNear(baseDoor.x + (i % 2 ? 18 : -18), baseDoor.y + (i * 14 - 20), 14);
    var cnz = makeZombie('standard', pt.x, pt.y);
    cnz.shudderT = 0.55;
    S.zombies.push(cnz);
    S.infected++;
    gainBiomass(bioPerCrew, pt.x, pt.y);
    spawnInfectBurst(pt.x, pt.y);
  }
  burst(v.x, v.y, 0xffc857, 8);
  if (byPlayer) playInfectSound();
  if (!S.outbreakStarted) triggerOutbreak(v.x, v.y);
  else panicNearby(v.x, v.y, 260, 3.5);
  checkThreat(); updateHUD();
  return true;
}
/* ============================================================
   ROLE CONVERSIONS + RESPONSE VEHICLES FROM THE FIXED POPULATION
   Nobody new ever spawns. When threat rises, existing people change
   role where they stand, and response vehicles are CONVERTED from
   regular traffic + foot people (exact zero change in totalHumans).
   Threat thresholds (v0.9):
     Moderate (10):        up to 6 civilians -> police
     High (20):            up to 4 civilians -> police, up to 3 civilians -> swat, +2 squad cars, +2 SWAT vans (4 SWAT deploy)
     Moderately High (30): up to 4 civilians + 2 police -> swat, up to 6 civilians + 5 police -> military, +4 jeeps, +1 SWAT van
     Severe (40):          55% of remaining vehicles (parked & moving alike) -> hunting military jeeps; 55% of remaining on-foot people (civilians + police) -> military soldiers (SWAT stay SWAT); + intersection roadblocks
   ============================================================ */
function makeHumanMeshFor(kind){
  if (kind === 'police') return makePoliceMesh();
  if (kind === 'swat') return makeSwatMesh();
  if (kind === 'mil'){ window.__pzMilN=(window.__pzMilN||0)+1; return makeMilitaryMesh(null, window.__pzMilN%5===0); }
  return makeCivilianMesh(CIV_COLORS[Math.floor(Math.random()*CIV_COLORS.length)]);
}
function convertHumanRole(h, newKind){
  if (!h || h.kind === newKind) return false;
  if (h.pgSlot){
    detachPlaygroundKid(h);
    var safePt = freeNear(h.x, h.y, 14);
    h.x = safePt.x; h.y = safePt.y;
  }
  removeMesh(h);
  h.kind = newKind; h.pAxis = null; h.pPlan = null; h.pAction = null; h.inPark = false; h.crossing = false; h.panicT = 0;
  h.isKid = false; h.hasBike = false; h.bikeMesh = null; h.hasDog = false; h.isJogger = false;
  h.isAngler = false; h.isCrossingGuard = false; h.isMailCarrier = false;
  h.familyLeader = null; h.familyOffset = null; h.basketballGroup = null;
  h.burstLeft = 0; h.burstTick = 0;
  if (newKind === 'civ'){ h.r = 13; h.hp = 20; h.maxhp = 20; h.speed = 62; h.color = CIV_COLORS[Math.floor(Math.random()*CIV_COLORS.length)]; h.holdX = undefined; h.holdY = undefined; h.holdR = undefined; }
  if (newKind === 'police'){ h.r = 14; h.hp = 45; h.maxhp = 45; h.speed = 96; h.color = 0x2b50aa; }
  if (newKind === 'swat'){ h.r = 14; h.hp = 65; h.maxhp = 65; h.speed = 100; h.color = 0x2a2e36; }
  if (newKind === 'mil'){ h.r = 15; h.hp = 85; h.maxhp = 85; h.speed = 104; h.color = 0x5a6248; }
  h.mesh = makeHumanMeshFor(newKind); scene.add(h.mesh);
  var hb = makeHpBar(1.2); hb.position.y = 2.15; h.mesh.add(hb); h.hpBar = hb;
  h.shotCd = 0.8 + Math.random();
  burst(h.x, h.y, newKind === 'mil' ? 0xffd9a0 : newKind === 'swat' ? 0xcbd5e1 : newKind === 'police' ? 0x9fc2ff : 0xffd166, 8);
  return true;
}
function convertSome(fromKind, toKind, count){
  var done = 0, list = S.humans.slice(), i;
  for (i = 0; i < list.length && done < count; i++)
    if (list[i].kind === fromKind && !list[i].isKid && convertHumanRole(list[i], toKind)) done++;
  for (i = 0; i < list.length && done < count; i++)
    if (list[i].kind === fromKind && convertHumanRole(list[i], toKind)) done++;
  return done;
}
function spawnVehicleByConversion(kind){
  if (!S || !S.traffic) return false;
  var carIdx = -1, i;
  for (i = 0; i < S.traffic.length; i++){
    var tc0 = S.traffic[i];
    if ((tc0.state === 'drive' || tc0.state === 'abandoning') && !tc0.driverGone && !tc0.turn && !tc0.isPolicePatrol && !tc0.isMailTruck && !tc0.isGarbageTruck){ carIdx = i; break; }
  }
  if (carIdx < 0){
    for (i = 0; i < S.traffic.length; i++){
      var tc1 = S.traffic[i];
      if ((tc1.state === 'drive' || tc1.state === 'abandoning') && !tc1.driverGone && !tc1.turn && !tc1.isPolicePatrol){ carIdx = i; break; }
    }
  }
  if (carIdx < 0) return false;
  if (kind === 'swatvan'){
    var picks = [];
    var prefOrder = ['civ', 'police', 'swat', 'mil'];
    for (var pk = 0; pk < prefOrder.length && picks.length < 4; pk++){
      for (i = 0; i < S.humans.length && picks.length < 4; i++){
        if (S.humans[i].kind === prefOrder[pk] && !S.humans[i].isKid && picks.indexOf(i) < 0) picks.push(i);
      }
      for (i = 0; i < S.humans.length && picks.length < 4; i++){
        if (S.humans[i].kind === prefOrder[pk] && picks.indexOf(i) < 0) picks.push(i);
      }
    }
    if (picks.length < 1) return false;
    var vcar = S.traffic[carIdx], vpos = { x: vcar.x, y: vcar.y };
    removeMesh(vcar); S.traffic.splice(carIdx, 1);
    picks.sort(function(a, b){ return b - a; });
    for (var pi = 0; pi < picks.length; pi++){
      var fh = S.humans[picks[pi]]; removeMesh(fh); S.humans.splice(picks[pi], 1);
    }
    spawnVehicle('swatvan', vpos, { crewCount: 1 + picks.length, officersInside: picks.length });
    return true;
  }
  var footIdx = -1;
  for (i = 0; i < S.humans.length && footIdx < 0; i++) if (kind === 'squad' && S.humans[i].kind === 'police') footIdx = i;
  for (i = 0; i < S.humans.length && footIdx < 0; i++) if ((S.humans[i].kind !== 'civ' || kind === 'jeep') && !S.humans[i].isKid) footIdx = i;
  for (i = 0; i < S.humans.length && footIdx < 0; i++) if (!S.humans[i].isKid) footIdx = i;
  for (i = 0; i < S.humans.length && footIdx < 0; i++) footIdx = i;
  if (footIdx < 0) return false;
  var car = S.traffic[carIdx], pos = { x: car.x, y: car.y };
  removeMesh(car); S.traffic.splice(carIdx, 1);
  var foot = S.humans[footIdx]; removeMesh(foot); S.humans.splice(footIdx, 1);
  spawnVehicle(kind, pos, { crewCount: 2, officersInside: 2 });
  return true;
}
function makeRoadblockMesh(rb){
  var grp = new THREE.Group();
  var veh = rb.kind === 'swatvan' ? makeSwatVanMesh() : makeJeepMesh();
  if (rb.kind === 'swatvan'){
    if (veh.userData.doorL) veh.userData.doorL.rotation.y = -1.95;
    if (veh.userData.doorR) veh.userData.doorR.rotation.y = 1.95;
  } else if (veh.userData.gunner){
    veh.userData.gunner.visible = false; if (veh.userData.driverCrew) veh.userData.driverCrew.visible = false; /* roadblock crew gets out and holds position outside */
  }
  veh.rotation.y = rb.vehRot;
  grp.add(veh);
  grp.userData.veh = veh;
  grp.userData.barMats = veh.userData.barMats || null;
  /* Striped tactical road barriers & orange cones flanking the vehicle across the street */
  var barMat = new THREE.MeshStandardMaterial({ color: 0xe66e19, roughness: .55 });
  var stripeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: .5 });
  var legMat = new THREE.MeshStandardMaterial({ color: 0x22262c, roughness: .7 });
  var coneMat = new THREE.MeshStandardMaterial({ color: 0xff5a1f, roughness: .5, emissive: 0x551800, emissiveIntensity: .35 });
  var sideOffsets = [-2.3, 2.3];
  for (var si = 0; si < sideOffsets.length; si++){
    var off = sideOffsets[si];
    var bar = new THREE.Group();
    if (rb.blockAxis === 'V') bar.position.set(off, 0, 0);
    else { bar.position.set(0, 0, off); bar.rotation.y = Math.PI / 2; }
    var beam = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.28, 0.14), barMat);
    beam.position.y = 0.72; beam.castShadow = true; bar.add(beam);
    var band = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.30, 0.16), stripeMat);
    band.position.set(0, 0.72, 0); bar.add(band);
    [-0.58, 0.58].forEach(function(lx){
      var lg = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.84, 0.44), legMat);
      lg.position.set(lx, 0.42, 0); bar.add(lg);
    });
    grp.add(bar);
    var cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.52, 6), coneMat);
    if (rb.blockAxis === 'V') cone.position.set(off * 1.15, 0.26, 0.75);
    else cone.position.set(0.75, 0.26, off * 1.15);
    grp.add(cone);
  }
  return grp;
}
function spawnRoadblocks(){
  if (!S || (S.roadblocks && S.roadblocks.length)) return;
  /* Block 5 key open neighborhood intersections, leaving surrounding streets open to route around */
  var specs = [
    { x: 1500, y: 1420, blockAxis: 'V', kind: 'swatvan', vehRot: 0.34 },
    { x: 2140, y: 1420, blockAxis: 'H', kind: 'jeep',    vehRot: Math.PI / 2 + 0.32 },
    { x: 860,  y: 1420, blockAxis: 'H', kind: 'swatvan', vehRot: Math.PI / 2 - 0.34 },
    { x: 2780, y: 2020, blockAxis: 'V', kind: 'swatvan', vehRot: -0.32 },
    { x: 3420, y: 1420, blockAxis: 'V', kind: 'jeep',    vehRot: 0.36 }
  ];
  var usedGuards = [];
  for (var i = 0; i < specs.length; i++){
    var sp = specs[i];
    var hw = sp.blockAxis === 'V' ? 72 : 28;
    var hh = sp.blockAxis === 'V' ? 28 : 72;
    var st = VEH_STATS[sp.kind];
    var rb = {
      x: sp.x, y: sp.y, hw: hw, hh: hh, r: 44, blockAxis: sp.blockAxis,
      kind: sp.kind, vehRot: sp.vehRot, hp: st.hp, maxhp: st.hp, mesh: null
    };
    rb.mesh = makeRoadblockMesh(rb);
    rb.mesh.position.set(to3X(rb.x), 0, to3Z(rb.y));
    scene.add(rb.mesh);
    var lbl = makeLabelSprite('🚧 ROADBLOCK', '#ffd166'); lbl.position.y = 2.9; rb.mesh.add(lbl);
    var hb = makeHpBar(2.2); hb.position.y = 2.5; rb.mesh.add(hb); rb.hpBar = hb;
    S.roadblocks.push(rb);
    /* Roadblock crew gets out and holds position right beside their vehicle —
       reposition existing SWAT/military or convert a remaining traffic driver
       so total population stays exact (zero new humans spawned) */
    var guardSlots = sp.blockAxis === 'V'
      ? [{ x: sp.x - 42, y: sp.y + 48 }, { x: sp.x + 42, y: sp.y - 48 }]
      : [{ x: sp.x + 48, y: sp.y - 42 }, { x: sp.x - 48, y: sp.y + 42 }];
    var wantKind = (S.threat >= 4) ? 'mil' : (sp.kind === 'swatvan' ? 'swat' : 'mil');
    for (var gi = 0; gi < guardSlots.length; gi++){
      var gpos = freeNear(guardSlots[gi].x, guardSlots[gi].y, 15);
      var picked = null, bestD = 1e9;
      for (var hi = 0; hi < S.humans.length; hi++){
        var h = S.humans[hi];
        if (usedGuards.indexOf(h) >= 0) continue;
        if (h.kind !== wantKind && h.kind !== 'swat' && h.kind !== 'mil') continue;
        var hd = dist(h, rb);
        if (h.kind === wantKind) hd *= 0.6;
        if (hd < bestD){ bestD = hd; picked = h; }
      }
      if (picked){
        usedGuards.push(picked);
        picked.x = gpos.x; picked.y = gpos.y;
        picked.holdX = gpos.x; picked.holdY = gpos.y; picked.holdR = 115;
        picked.pAxis = null; picked.inPark = false; picked.wpX = null;
        clampWorld(picked, picked.r);
      }
    }
  }
}
function convertVehicleToMilitary(v){
  if (!v) return;
  if (v.kind === 'jeep'){ v.parked = false; v.deploying = false; v.deployT = 0; v.convertedAtSevere = true; return; }
  if (v.crewCount !== undefined && v.crewCount > 2){
    var extra = v.crewCount - 2;
    var doors = crewDoors(v);
    for (var ei = 0; ei < extra; ei++){
      var dp = ei < doors.length ? doors[ei] : freeNear(doors[ei % doors.length].x + (ei % 2 ? 18 : -18), doors[ei % doors.length].y + (ei * 14 - 20), 14);
      spawnHuman('mil', { x: dp.x, y: dp.y, foot: true });
    }
    v.crewCount = 2;
    v.officersInside = 2;
  }
  removeMesh(v);
  var st = VEH_STATS.jeep;
  v.kind = 'jeep';
  v.isVeh = true;
  v.r = st.r; v.hl = VEH_HALF_EXTENTS.jeep.hl; v.hw = VEH_HALF_EXTENTS.jeep.hw; v.hp = st.hp; v.maxhp = st.hp; v.speed = st.speed;
  v.parked = false; v.deployed = false; v.doorsOpen = false; v.deploying = false; v.deployT = 0;
  v.shotCd = 0.45; v.burstLeft = 0; v.burstTick = 0;
  v.convertedAtSevere = true;
  v.mesh = makeJeepMesh();
  if ((v.crewCount !== undefined && v.crewCount <= 0) && v.mesh && v.mesh.userData && v.mesh.userData.gunner){
    v.mesh.userData.gunner.visible = false; if (v.mesh.userData.driverCrew) v.mesh.userData.driverCrew.visible = false;
  }
  scene.add(v.mesh);
  var lbl = makeLabelSprite(st.label, st.color); lbl.position.y = st.lblY; v.mesh.add(lbl);
  var hb = makeHpBar(st.barW); hb.position.y = st.barY; v.mesh.add(hb); v.hpBar = hb;
  burst(v.x, v.y, 0xffd9a0, 8);
}
function convertAllVehiclesToMilitary(){
  if (!S) return;
  var i;
  /* Count ALL vehicles present (response vehicles, moving/abandoned traffic cars, and curb parked cars).
     Existing jeeps stay hunting jeeps; pool all remaining vehicles (parked and moving alike) and
     convert enough of them so ~35% of ALL remaining vehicles become hunting military jeeps.
     Conversion NEVER creates humans: each converted jeep carries only the crew its source actually had
     (0 for empty curb cars and abandoned traffic cars, 1 for occupied traffic cars, existing crew for response vehicles). */
  var existingJeeps = 0;
  var pool = [];
  var parkedTotal = 0, movingTotal = 0;

  for (i = 0; i < S.vehicles.length; i++){
    var ev = S.vehicles[i];
    if (ev.kind === 'jeep'){
      existingJeeps++;
      if (ev.parked) parkedTotal++; else movingTotal++;
      ev.parked = false;
      ev.deploying = false;
      ev.deployT = 0;
      ev.convertedAtSevere = true;
    } else {
      if (ev.parked) parkedTotal++; else movingTotal++;
      pool.push({ type: 'response', veh: ev, isParked: !!ev.parked });
    }
  }
  if (S.traffic && S.traffic.length){
    for (i = 0; i < S.traffic.length; i++){
      var c = S.traffic[i];
      var isAband = (c.state === 'abandoned');
      if (isAband) parkedTotal++; else movingTotal++;
      pool.push({ type: 'traffic', car: c, isParked: isAband });
    }
  }
  if (window.__parkedSpecs && window.__parkedSpecs.length && !S.parkedConverted){
    S.parkedConverted = true;
    for (i = 0; i < window.__parkedSpecs.length; i++){
      parkedTotal++;
      pool.push({ type: 'curb', idx: i, spec: window.__parkedSpecs[i], isParked: true });
    }
  }

  for (i = pool.length - 1; i > 0; i--){
    var ri = Math.floor(Math.random() * (i + 1));
    var tmp = pool[i]; pool[i] = pool[ri]; pool[ri] = tmp;
  }

  var totalVehicles = existingJeeps + pool.length;
  var targetJeeps = Math.round(totalVehicles * 0.55); /* Aaron 2026-12-23: Severe 35% too easy -> 55% (was 65% originally) */
  var needConvert = Math.max(0, Math.min(pool.length, targetJeeps - existingJeeps));

  var excludeCurb = {};
  var trafficToRemove = [];
  var convCount = 0, convParked = 0, convMoving = 0;

  for (i = 0; i < needConvert; i++){
    var item = pool[i];
    convCount++;
    if (item.isParked) convParked++; else convMoving++;
    if (item.type === 'response'){
      if (item.veh.parked) item.veh.wasParked = true;
      convertVehicleToMilitary(item.veh);
    } else if (item.type === 'traffic'){
      var tc = item.car;
      var tcCrew = (!tc.driverGone && (tc.state === 'drive' || tc.state === 'abandoning')) ? 1 : 0;
      trafficToRemove.push(tc);
      removeMesh(tc);
      var jv = spawnVehicle('jeep', { x: tc.x, y: tc.y }, { crewCount: tcCrew, officersInside: tcCrew, silent: true });
      jv.angle = tc.angle || 0;
      jv.moveDir = tc.angle || 0;
      jv._ca = Math.cos(jv.angle); jv._sa = Math.sin(jv.angle);
      jv.wasParked = !!item.isParked;
      jv.convertedAtSevere = true;
      jv.fromTraffic = true;
    } else if (item.type === 'curb'){
      excludeCurb[item.idx] = true;
      var ps = item.spec;
      var spot = freeNear(ps.x, ps.y, 30);
      var pv = spawnVehicle('jeep', spot, { crewCount: 0, officersInside: 0, silent: true });
      pv.angle = ps.angle || 0;
      pv.moveDir = ps.angle || 0;
      pv._ca = Math.cos(pv.angle); pv._sa = Math.sin(pv.angle);
      pv.wasParked = true;
      pv.convertedAtSevere = true;
      pv.fromParkedCurb = true;
    }
  }

  if (trafficToRemove.length && S.traffic){
    for (i = S.traffic.length - 1; i >= 0; i--){
      if (trafficToRemove.indexOf(S.traffic[i]) >= 0) S.traffic.splice(i, 1);
    }
  }
  if (window.__rebuildParkedCarsMesh) window.__rebuildParkedCarsMesh(excludeCurb);
  if (window.__parkedCarsGroup) window.__parkedCarsGroup.visible = true;

  var totalJeepsAfter = 0;
  for (i = 0; i < S.vehicles.length; i++) if (S.vehicles[i].kind === 'jeep') totalJeepsAfter++;

  S.severeVehicleStats = {
    totalVehicles: totalVehicles,
    existingJeeps: existingJeeps,
    totalJeeps: totalJeepsAfter,
    convertedCount: convCount,
    parkedTotal: parkedTotal,
    movingTotal: movingTotal,
    parkedConverted: convParked,
    movingConverted: convMoving
  };
  S.severeParkedStats = S.severeVehicleStats;
}
function applyThreatStage(lvl){
  if (lvl === 1){ convertSome('civ', 'police', 6); }
  if (lvl === 2){ convertSome('civ', 'police', 4); convertSome('civ', 'swat', 3); spawnVehicleByConversion('squad'); spawnVehicleByConversion('squad'); spawnVehicleByConversion('swatvan'); spawnVehicleByConversion('swatvan'); }
  if (lvl === 3){ convertSome('civ', 'swat', 4); convertSome('police', 'swat', 2); convertSome('civ', 'mil', 6); convertSome('police', 'mil', 5); spawnVehicleByConversion('swatvan'); spawnVehicleByConversion('jeep'); spawnVehicleByConversion('jeep'); spawnVehicleByConversion('jeep'); spawnVehicleByConversion('jeep'); }
  if (lvl === 4){
    /* Severe: 55% of remaining vehicles (parked & moving alike) become hunting military jeeps */
    convertAllVehiclesToMilitary();
    /* Severe: 55% of remaining on-foot people (both civilians and police) become military soldiers;
       SWAT stay SWAT and are NOT converted. */
    var civBefore = 0, policeBefore = 0, swatBefore = 0, milBefore = 0, hi;
    var convPool = [];
    for (hi = 0; hi < S.humans.length; hi++){
      var hk = S.humans[hi].kind;
      if (hk === 'civ'){ civBefore++; convPool.push(S.humans[hi]); }
      else if (hk === 'police'){ policeBefore++; convPool.push(S.humans[hi]); }
      else if (hk === 'swat') swatBefore++;
      else if (hk === 'mil') milBefore++;
    }
    for (hi = convPool.length - 1; hi > 0; hi--){
      var cri = Math.floor(Math.random() * (hi + 1));
      var ctmp = convPool[hi]; convPool[hi] = convPool[cri]; convPool[cri] = ctmp;
    }
    var soldierTarget = Math.round(convPool.length * 0.55); /* Aaron 2026-12-23: Severe 35% too easy -> 55% (was 65% originally) */
    for (hi = 0; hi < soldierTarget; hi++){
      convertHumanRole(convPool[hi], 'mil');
    }
    var civAfter = 0, policeAfter = 0, swatAfter = 0, milAfter = 0;
    for (hi = 0; hi < S.humans.length; hi++){
      var hk2 = S.humans[hi].kind;
      if (hk2 === 'civ') civAfter++;
      else if (hk2 === 'police') policeAfter++;
      else if (hk2 === 'swat') swatAfter++;
      else if (hk2 === 'mil') milAfter++;
    }
    S.severeHumanStats = {
      civBefore: civBefore,
      civAfter: civAfter,
      soldiersAdded: soldierTarget,
      soldiersTotal: milAfter,
      policeBefore: policeBefore,
      policeAfter: policeAfter,
      swatBefore: swatBefore,
      swatAfter: swatAfter,
      milBefore: milBefore,
      milAfter: milAfter
    };
    spawnRoadblocks();
  }
}
function checkThreat(){
  var n = S.infected;
  var lvl = n >= 40 ? 4 : n >= 30 ? 3 : n >= 20 ? 2 : n >= 10 ? 1 : 0;
  while (lvl > S.threat){
    S.threat++;
    applyThreatStage(S.threat);
    if (S.threat === 4) playSevereAlarmSound();
    else playThreatRiseSound(S.threat);
  }
  updateHUD();
}
/* ============================================================
   BRUTAL GROUND SMASH — the approved overhead slam. The Brutal
   does NOT jump: it throws BOTH fists up overhead (veins flaring
   — the telegraph), holds a beat, then slams them down in front
   with its feet planted. startBrutalSmash begins the wind-up;
   doBrutalSmash fires at the impact moment (see updateZombies
   and the pose code in syncAllMeshes). The burst ring does two
   things: vehicles caught in it take heavy damage, and humans
   caught in it are DAMAGED FIRST (staggered, knocked back) and
   only then — a short delay later — infected and turned.
   ============================================================ */
var _expGeos = null;
function getExpGeos(){
  if (_expGeos) return _expGeos;
  _expGeos = {
    sphere: new THREE.SphereGeometry(1, 10, 8),
    debris: new THREE.BoxGeometry(0.24, 0.14, 0.28),
    ring: new THREE.RingGeometry(0.82, 1.0, 28),
    disc: new THREE.CircleGeometry(1.0, 24),
    flame: new THREE.ConeGeometry(0.24, 0.65, 6),
    smoke: new THREE.SphereGeometry(0.36, 8, 6)
  };
  return _expGeos;
}
function spawnExplosion(x, y){
  if (!S) return;
  if (!S.explosions) S.explosions = [];
  S.shake = Math.max(S.shake || 0, 16);
  var g = getExpGeos();
  var grp = new THREE.Group();
  grp.position.set(to3X(x), 0, to3Z(y));
  scene.add(grp);

  var flashMat = new THREE.MeshBasicMaterial({ color: 0xfff6bf, transparent: true, opacity: 1, depthWrite: false });
  var flashCore = new THREE.Mesh(g.sphere, flashMat);
  flashCore.position.y = 0.85;
  flashCore.scale.set(0.9, 0.9, 0.9);
  grp.add(flashCore);

  var discMat = new THREE.MeshBasicMaterial({ color: 0xffd25a, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false });
  var flashDisc = new THREE.Mesh(g.disc, discMat);
  flashDisc.rotation.x = -Math.PI / 2;
  flashDisc.position.y = 0.16;
  flashDisc.renderOrder = 5;
  grp.add(flashDisc);

  var ringMat = new THREE.MeshBasicMaterial({ color: 0xff9a3c, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false });
  var shockRing = new THREE.Mesh(g.ring, ringMat);
  shockRing.rotation.x = -Math.PI / 2;
  shockRing.position.y = 0.18;
  shockRing.renderOrder = 6;
  grp.add(shockRing);

  var fireballs = [];
  var fbDefs = [
    { ox: 0, oz: 0, oy: 0.95, maxR: 2.0, col: 0xff6a14, delay: 0 },
    { ox: -0.55, oz: 0.35, oy: 0.85, maxR: 1.55, col: 0xff8c24, delay: 0.04 },
    { ox: 0.55, oz: -0.35, oy: 0.90, maxR: 1.55, col: 0xff4508, delay: 0.06 },
    { ox: 0.28, oz: 0.52, oy: 1.25, maxR: 1.45, col: 0xffb347, delay: 0.08 },
    { ox: -0.32, oz: -0.48, oy: 1.15, maxR: 1.4, col: 0xff5a12, delay: 0.10 }
  ];
  for (var fi = 0; fi < fbDefs.length; fi++){
    var fd = fbDefs[fi];
    var fmat = new THREE.MeshBasicMaterial({ color: fd.col, transparent: true, opacity: 0.95, depthWrite: false });
    var fm = new THREE.Mesh(g.sphere, fmat);
    fm.position.set(fd.ox, fd.oy, fd.oz);
    fm.scale.set(0.2, 0.2, 0.2);
    grp.add(fm);
    fireballs.push({ mesh: fm, mat: fmat, ox: fd.ox, oy: fd.oy, oz: fd.oz, maxR: fd.maxR, delay: fd.delay });
  }

  var smokes = [];
  for (var si = 0; si < 7; si++){
    var sa = (si / 7) * Math.PI * 2 + Math.random() * 0.45;
    var sr = 0.25 + Math.random() * 0.55;
    var smat = new THREE.MeshBasicMaterial({ color: si % 2 ? 0x262320 : 0x38332f, transparent: true, opacity: 0, depthWrite: false });
    var sm = new THREE.Mesh(g.sphere, smat);
    sm.position.set(Math.cos(sa) * sr, 0.7, Math.sin(sa) * sr);
    grp.add(sm);
    smokes.push({
      mesh: sm, mat: smat,
      bx: Math.cos(sa) * sr, bz: Math.sin(sa) * sr,
      vx: Math.cos(sa) * (0.45 + Math.random() * 0.55),
      vz: Math.sin(sa) * (0.45 + Math.random() * 0.55),
      vy: 1.8 + Math.random() * 1.1,
      maxR: 1.05 + Math.random() * 0.55,
      delay: 0.08 + si * 0.03
    });
  }

  var debris = [];
  for (var di = 0; di < 10; di++){
    var da = Math.random() * Math.PI * 2;
    var dsp = 2.6 + Math.random() * 4.2;
    var dmat = new THREE.MeshBasicMaterial({ color: di % 3 === 0 ? 0xff7b29 : 0x1e1c1a, transparent: true, opacity: 1 });
    var dm = new THREE.Mesh(g.debris, dmat);
    dm.position.set(0, 0.75 + Math.random() * 0.4, 0);
    dm.scale.set(0.7 + Math.random() * 0.9, 0.7 + Math.random() * 0.7, 0.7 + Math.random() * 0.9);
    grp.add(dm);
    debris.push({
      mesh: dm, mat: dmat,
      vx: Math.cos(da) * dsp, vz: Math.sin(da) * dsp, vy: 4.5 + Math.random() * 4.5,
      rx: (Math.random() - 0.5) * 14, ry: (Math.random() - 0.5) * 14
    });
  }

  S.explosions.push({
    x: x, y: y, t: 0, dur: 2.2, mesh: grp,
    flashCore: flashCore, flashMat: flashMat,
    flashDisc: flashDisc, discMat: discMat,
    shockRing: shockRing, ringMat: ringMat,
    fireballs: fireballs, smokes: smokes, debris: debris
  });
  burst(x, y, 0xff8c42, 14);
  burst(x, y, 0xffd166, 8);
  S.shake = Math.max(S.shake, 16);
  playExplosionSound(true);
}
function updateExplosions(dt){
  if (!S || !S.explosions) return;
  for (var i = S.explosions.length - 1; i >= 0; i--){
    var ex = S.explosions[i];
    ex.t += dt;
    var k = Math.min(1, ex.t / ex.dur);

    var fk = Math.min(1, ex.t / 0.42);
    var fScale = 0.8 + Math.sin(fk * Math.PI * 0.5) * 2.1;
    ex.flashCore.scale.set(fScale, fScale, fScale);
    ex.flashMat.opacity = Math.max(0, 1 - fk * fk);
    ex.flashCore.visible = fk < 1;

    var dk = Math.min(1, ex.t / 0.48);
    var dScale = 0.6 + dk * 3.8;
    ex.flashDisc.scale.set(dScale, dScale, 1);
    ex.discMat.opacity = Math.max(0, 0.9 * (1 - dk));
    ex.flashDisc.visible = dk < 1;

    var rk = Math.min(1, ex.t / 0.95);
    var rScale = 0.6 + (1 - Math.pow(1 - rk, 2)) * 5.6;
    ex.shockRing.scale.set(rScale, rScale, 1);
    ex.ringMat.opacity = Math.max(0, 0.9 * (1 - rk));
    ex.shockRing.visible = rk < 1;

    for (var fi = 0; fi < ex.fireballs.length; fi++){
      var fb = ex.fireballs[fi];
      var ft = Math.max(0, ex.t - fb.delay);
      var fbk = Math.min(1, ft / 1.15);
      if (fbk >= 1){ fb.mesh.visible = false; continue; }
      fb.mesh.visible = true;
      var grow = Math.sin(Math.min(1, fbk * 1.45) * Math.PI * 0.5);
      var sc = 0.25 + fb.maxR * grow;
      fb.mesh.scale.set(sc, sc * 0.95, sc);
      fb.mesh.position.y = fb.oy + fbk * 1.55;
      fb.mat.opacity = 0.92 * Math.max(0, 1 - Math.pow(fbk, 1.5));
    }

    for (var si = 0; si < ex.smokes.length; si++){
      var sm = ex.smokes[si];
      var st = Math.max(0, ex.t - sm.delay);
      var sk = Math.min(1, st / (ex.dur - sm.delay));
      if (sk <= 0 || sk >= 1){ sm.mesh.visible = false; continue; }
      sm.mesh.visible = true;
      var ssc = 0.35 + sm.maxR * Math.pow(sk, 0.55);
      sm.mesh.scale.set(ssc, ssc * 0.9, ssc);
      sm.mesh.position.set(sm.bx + sm.vx * st, 0.75 + sm.vy * st, sm.bz + sm.vz * st);
      sm.mat.opacity = (sk < 0.2 ? sk / 0.2 : 1 - (sk - 0.2) / 0.8) * 0.72;
    }

    for (var di = 0; di < ex.debris.length; di++){
      var db = ex.debris[di];
      db.vy -= 14 * dt;
      db.mesh.position.x += db.vx * dt;
      db.mesh.position.z += db.vz * dt;
      db.mesh.position.y += db.vy * dt;
      if (db.mesh.position.y < 0.12){
        db.mesh.position.y = 0.12;
        db.vy = Math.abs(db.vy) * 0.32;
        db.vx *= 0.65;
        db.vz *= 0.65;
      }
      db.mesh.rotation.x += db.rx * dt;
      db.mesh.rotation.y += db.ry * dt;
      db.mat.opacity = Math.max(0, 1 - Math.max(0, k - 0.55) / 0.45);
    }

    if (k >= 1){
      scene.remove(ex.mesh);
      S.explosions.splice(i, 1);
    }
  }
}

function makeWreckMesh(kind){
  var g = getExpGeos();
  var grp = new THREE.Group();
  var charMat = new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: .94, metalness: .18 });
  var sootMat = new THREE.MeshStandardMaterial({ color: 0x111214, roughness: .98, metalness: .1 });
  var scorchMat = new THREE.MeshBasicMaterial({ color: 0x0c0b0a, transparent: true, opacity: 0.76, depthWrite: false });
  var scorch = new THREE.Mesh(g.disc, scorchMat);
  scorch.rotation.x = -Math.PI / 2;
  scorch.scale.set(kind === 'swatvan' ? 2.1 : 1.75, kind === 'swatvan' ? 1.55 : 1.35, 1);
  scorch.position.y = 0.05;
  scorch.renderOrder = 2;
  grp.add(scorch);

  var bodyW = kind === 'swatvan' ? 2.85 : kind === 'jeep' ? 2.45 : 2.25;
  var bodyH = kind === 'swatvan' ? 0.85 : 0.48;
  var bodyD = kind === 'swatvan' ? 1.34 : 1.12;
  var hull = new THREE.Mesh(new THREE.BoxGeometry(bodyW, bodyH, bodyD), charMat);
  hull.position.set(0, bodyH * 0.5 + 0.16, 0);
  hull.rotation.z = 0.045;
  hull.rotation.x = -0.04;
  hull.castShadow = true;
  grp.add(hull);

  if (kind !== 'jeep'){
    var cab = new THREE.Mesh(new THREE.BoxGeometry(kind === 'swatvan' ? 1.5 : 1.15, 0.42, bodyD * 0.86), sootMat);
    cab.position.set(kind === 'swatvan' ? 0.15 : -0.1, bodyH + 0.30, 0.03);
    cab.rotation.z = -0.07;
    cab.rotation.x = 0.06;
    cab.castShadow = true;
    grp.add(cab);
  } else {
    var hood = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.25, 1.02), sootMat);
    hood.position.set(0.85, 0.76, 0);
    hood.rotation.z = 0.10;
    hood.castShadow = true;
    grp.add(hood);
  }

  var wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.18, 12);
  var wx = kind === 'swatvan' ? 0.92 : 0.82;
  var wz = kind === 'swatvan' ? 0.68 : 0.56;
  [[-wx, -wz], [wx, -wz], [-wx, wz]].forEach(function(p){
    var w = new THREE.Mesh(wheelGeo, sootMat);
    w.rotation.x = Math.PI / 2;
    w.position.set(p[0], 0.22, p[1]);
    grp.add(w);
  });
  var looseWheel = new THREE.Mesh(wheelGeo, sootMat);
  looseWheel.rotation.x = Math.PI / 2 - 0.35;
  looseWheel.position.set(wx + 0.18, 0.14, wz + 0.18);
  grp.add(looseWheel);

  var emberMat = new THREE.MeshBasicMaterial({ color: 0xff5a12 });
  var ember = new THREE.Mesh(g.sphere, emberMat);
  ember.scale.set(0.55, 0.24, 0.38);
  ember.position.set(0.32, bodyH + 0.18, 0);
  grp.add(ember);

  var flames = [];
  var flameCols = [0xff8c1a, 0xff4800, 0xffc845];
  for (var fli = 0; fli < 3; fli++){
    var fmat = new THREE.MeshBasicMaterial({ color: flameCols[fli], transparent: true, opacity: 0.9, depthWrite: false });
    var fl = new THREE.Mesh(g.flame, fmat);
    fl.position.set(0.18 + (fli - 1) * 0.24, bodyH + 0.38, (fli % 2 ? 0.12 : -0.10));
    grp.add(fl);
    flames.push({ mesh: fl, mat: fmat, baseY: bodyH + 0.38, phase: fli * 2.1 });
  }

  var smokes = [];
  for (var si = 0; si < 8; si++){
    var smat = new THREE.MeshBasicMaterial({ color: si % 2 ? 0x22201e : 0x33302d, transparent: true, opacity: 0.55, depthWrite: false });
    var sm = new THREE.Mesh(g.smoke, smat);
    grp.add(sm);
    smokes.push({
      mesh: sm, mat: smat,
      phase: si / 8,
      speed: 0.26 + (si % 3) * 0.04,
      ox: ((si % 3) - 1) * 0.16,
      oz: (((si + 1) % 3) - 1) * 0.14
    });
  }

  grp.userData.emberMat = emberMat;
  grp.userData.flames = flames;
  grp.userData.smokes = smokes;
  return grp;
}
function spawnWreck(src){
  if (!S) return null;
  if (!S.wrecks) S.wrecks = [];
  var kind = src.kind || 'squad';
  var angle = src.angle !== undefined ? src.angle : (src.moveDir !== undefined ? src.moveDir : (src.dir !== undefined ? src.dir : 0));
  var hl = kind === 'swatvan' ? 32 : 28;
  var hw = kind === 'swatvan' ? 16 : 14;
  var ca = Math.cos(angle), sa = Math.sin(angle);
  var ax = Math.abs(ca) * hl + Math.abs(sa) * hw;
  var ay = Math.abs(sa) * hl + Math.abs(ca) * hw;
  var w = {
    x: src.x, y: src.y, kind: kind, angle: angle, ca: ca, sa: sa,
    hl: hl, hw: hw, ax: ax, ay: ay, r: kind === 'swatvan' ? 34 : 30,
    t: Math.random() * 10, mesh: makeWreckMesh(kind)
  };
  w.mesh.position.set(to3X(w.x), 0, to3Z(w.y));
  w.mesh.rotation.y = -w.angle;
  scene.add(w.mesh);
  S.wrecks.push(w);
  return w;
}
function updateWrecks(dt){
  if (!S || !S.wrecks || !S.wrecks.length) return;
  for (var i = 0; i < S.wrecks.length; i++){
    var w = S.wrecks[i];
    w.t += dt;
    if (!w.mesh || !w.mesh.visible) continue;
    var ud = w.mesh.userData;
    if (!ud) continue;
    if (ud.emberMat){
      var eb = 0.65 + 0.35 * Math.sin(w.t * 7.5 + i);
      ud.emberMat.color.setRGB(1.0 * eb, 0.35 * eb, 0.06 * eb);
    }
    if (ud.flames){
      for (var fi = 0; fi < ud.flames.length; fi++){
        var fl = ud.flames[fi];
        var flFlick = 0.65 + 0.45 * Math.sin(w.t * 13 + fl.phase);
        fl.mesh.scale.set(0.85 + 0.2 * Math.cos(w.t * 11 + fl.phase), flFlick, 0.85);
        fl.mesh.position.y = fl.baseY + (flFlick - 0.65) * 0.16;
        fl.mat.opacity = 0.72 + 0.24 * Math.sin(w.t * 9 + fl.phase);
      }
    }
    if (ud.smokes){
      for (var si = 0; si < ud.smokes.length; si++){
        var sm = ud.smokes[si];
        sm.phase = (sm.phase + dt * sm.speed) % 1;
        var ph = sm.phase;
        var sc = 0.65 + ph * 1.9;
        sm.mesh.scale.set(sc, sc * 0.85, sc);
        sm.mesh.position.set(
          sm.ox + ph * 0.95 + Math.sin(w.t * 1.8 + si) * 0.14,
          0.95 + ph * 4.5,
          sm.oz + ph * 0.45 + Math.cos(w.t * 1.5 + si) * 0.12
        );
        sm.mat.opacity = (ph < 0.15 ? ph / 0.15 : 1 - (ph - 0.15) / 0.85) * 0.62;
      }
    }
  }
}
function wreckVehicleByBrute(target, isRoadblock, isTraffic){
  if (!target) return;
  var list = isRoadblock ? S.roadblocks : (isTraffic ? S.traffic : S.vehicles);
  var idx = list ? list.indexOf(target) : -1;
  if (idx < 0) return;
  var tx = target.x, ty = target.y, tkind = target.kind || 'squad';
  var tang = isRoadblock ? -(target.vehRot || 0)
    : (target.moveDir !== undefined ? target.moveDir : (target.dir !== undefined ? target.dir : (target.angle || 0)));
  var hadTrafficDriver = isTraffic && !target.driverGone && (target.state === 'drive' || target.state === 'abandoning');
  if (hadTrafficDriver) target.driverGone = true;
  var vehCrew = (!isRoadblock && !isTraffic) ? (target.crewCount !== undefined ? target.crewCount : 2) : 0;
  var vehDoors = vehCrew > 0 ? crewDoors(target) : null;
  if (!isRoadblock && !isTraffic){
    target.crewCount = 0;
    target.officersInside = 0;
  }
  removeMesh(target);
  list.splice(idx, 1);
  if (hadTrafficDriver){
    var dp = freeNear(tx + 28, ty + 20, 14);
    var dnz = makeZombie('standard', dp.x, dp.y);
    dnz.shudderT = 0.55;
    S.zombies.push(dnz);
    S.infected++;
    gainBiomass(bioValue(target.isPolicePatrol ? 'police' : 'civ', true), dp.x, dp.y);
    spawnInfectBurst(dp.x, dp.y);
    if (!S.outbreakStarted) triggerOutbreak(dp.x, dp.y);
    checkThreat(); updateHUD();
  }
  if (vehCrew > 0){
    var vKind = tkind === 'squad' ? 'police' : tkind === 'swatvan' ? 'swat' : 'mil';
    var vBio = (vKind === 'swat') ? 4 : bioValue(vKind, true);
    for (var ci = 0; ci < vehCrew; ci++){
      var baseDoor = vehDoors[ci % vehDoors.length];
      var pt = ci < vehDoors.length ? baseDoor : freeNear(baseDoor.x + (ci % 2 ? 18 : -18), baseDoor.y + (ci * 14 - 20), 14);
      var cnz = makeZombie('standard', pt.x, pt.y);
      cnz.shudderT = 0.55;
      S.zombies.push(cnz);
      S.infected++;
      gainBiomass(vBio, pt.x, pt.y);
      spawnInfectBurst(pt.x, pt.y);
    }
    if (!S.outbreakStarted) triggerOutbreak(tx, ty);
    checkThreat(); updateHUD();
  }
  spawnExplosion(tx, ty);
  spawnWreck({ x: tx, y: ty, kind: tkind, angle: tang });
  panicNearby(tx, ty, 260, 4.5);
  gainBiomass(10, tx, ty);
}

var SMASH_TOTAL = 1.15, SMASH_IMPACT_AT = 0.43; /* anim length · time-left when fists land */
function startBrutalSmash(z){
  z.smashAnimT = SMASH_TOTAL; z.smashPending = true;
  playBruteWindupSound();
}
var _smashGeos = {};
function getSmashGeos(R){
  if (_smashGeos[R]) return _smashGeos[R];
  return (_smashGeos[R] = {
    ring: new THREE.RingGeometry(R * SCALE * 0.88, R * SCALE, 36),
    ring2: new THREE.RingGeometry(R * SCALE * 0.8, R * SCALE * 0.92, 36),
    fill: new THREE.CircleGeometry(R * SCALE * 0.88, 32),
    disc: new THREE.CircleGeometry(R * SCALE * 0.45, 24)
  });
}
function doBrutalSmash(z){
  z.smashCd = 1.6 + Math.random() * 0.35;
  S.shake = Math.max(S.shake, 11);
  playBruteImpactSound();
  burst(z.x, z.y, 0xff5a3c, 16);
  burst(z.x, z.y, 0x8a7a5f, 10);
  burst(z.x, z.y, 0xd9cdb4, 6);
  var R = z.smashRadius, sg = getSmashGeos(R);
  var ring = new THREE.Mesh(sg.ring,
    new THREE.MeshBasicMaterial({ color: 0xff3b2f, transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(to3X(z.x), 0.14, to3Z(z.y)); ring.renderOrder = 3; scene.add(ring);
  var ring2 = new THREE.Mesh(sg.ring2,
    new THREE.MeshBasicMaterial({ color: 0x8ee63f, transparent: true, opacity: .8, side: THREE.DoubleSide, depthWrite: false }));
  ring2.rotation.x = -Math.PI / 2; ring2.position.set(to3X(z.x), 0.15, to3Z(z.y)); ring2.renderOrder = 3; scene.add(ring2);
  var fill = new THREE.Mesh(sg.fill,
    new THREE.MeshBasicMaterial({ color: 0xff5a3c, transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false }));
  fill.rotation.x = -Math.PI / 2; fill.position.set(to3X(z.x), 0.12, to3Z(z.y)); fill.renderOrder = 3; scene.add(fill);
  var disc = new THREE.Mesh(sg.disc,
    new THREE.MeshBasicMaterial({ color: 0x1a0c08, transparent: true, opacity: .5, side: THREE.DoubleSide, depthWrite: false }));
  disc.rotation.x = -Math.PI / 2; disc.position.set(to3X(z.x), 0.13, to3Z(z.y)); disc.renderOrder = 3; scene.add(disc);
  S.smashes.push({ x: z.x, y: z.y, t: 0, dur: .6, mesh: ring, mesh2: ring2, fill: fill, disc: disc });
  /* Vehicles (response, roadblocks & civilian traffic) take 130 slam damage (3 slams wreck any vehicle) */
  var veh = S.vehicles.slice();
  for (var vi = 0; vi < veh.length; vi++){
    var v = veh[vi];
    if (dist(z, v) <= z.smashRadius + v.r){
      v.hp -= 130; burst(v.x, v.y, 0xffc857, 10);
      if (v.hp <= 0) wreckVehicleByBrute(v, false, false);
    }
  }
  var rbs = (S.roadblocks || []).slice();
  for (var ri = 0; ri < rbs.length; ri++){
    var rb = rbs[ri];
    if (dist(z, rb) <= z.smashRadius + rb.r){
      rb.hp -= 130; burst(rb.x, rb.y, 0xffc857, 10);
      if (rb.hp <= 0) wreckVehicleByBrute(rb, true, false);
    }
  }
  var trfs = (S.traffic || []).slice();
  for (var ti = 0; ti < trfs.length; ti++){
    var tc = trfs[ti];
    if (dist(z, tc) <= z.smashRadius + (tc.r || 26)){
      tc.hp = (tc.hp !== undefined ? tc.hp : 300) - 130;
      tc.stunT = 2.6; tc.speed = 0; tc.turn = null;
      burst(tc.x, tc.y, 0xffc857, 10);
      if (tc.hp <= 0) wreckVehicleByBrute(tc, false, true);
    }
  }
  /* Humans in the ring:
     - Civilians: DAMAGE first (stagger + knockback, flashed pale), then turn via h.turnT (unchanged).
     - Police / SWAT / Military: Brute NEVER turns them — its attacks deal damage and kill them. */
  var victims = S.humans.slice(), caught = 0;
  for (var hi = 0; hi < victims.length; hi++){
    var h = victims[hi];
    if (dist(z, h) <= z.smashRadius + h.r){
      caught++;
      var dx = h.x - z.x, dy = h.y - z.y, dd = Math.sqrt(dx * dx + dy * dy) || 1;
      moveWithSlide(h, h.x + dx / dd * 30, h.y + dy / dd * 30);
      if (isArmedHuman(h)){
        h.hp -= 45;
        burst(h.x, h.y, 0xff5a4e, 8);
        if (h.hp <= 0) killHuman(h);
      } else {
        h.hp -= 34;
        burst(h.x, h.y, 0xe8dcc8, 5);
        h.turnT = 0.35;
        h.panicT = Math.max(h.panicT || 0, 3);
      }
    }
  }
  panicNearby(z.x, z.y, z.smashRadius + 170, 3.5);
}
function updateSmashes(dt){
  if (!S || !S.smashes) return;
  for (var i = S.smashes.length - 1; i >= 0; i--){
    var sm = S.smashes[i]; sm.t += dt;
    var k = Math.min(1, sm.t / sm.dur), sc = 0.18 + 0.82 * k;
    if (sm.mesh){ sm.mesh.scale.set(sc, sc, 1); sm.mesh.material.opacity = 0.9 * (1 - k); }
    if (sm.mesh2){ sm.mesh2.scale.set(sc * 0.92, sc * 0.92, 1); sm.mesh2.material.opacity = 0.8 * (1 - k); }
    if (sm.fill){ sm.fill.scale.set(sc, sc, 1); sm.fill.material.opacity = 0.22 * (1 - k); }
    if (sm.disc){ sm.disc.material.opacity = 0.5 * Math.max(0, 1 - k * 1.7); }
    if (k >= 1){
      if (sm.mesh){ scene.remove(sm.mesh); if (sm.mesh.material) sm.mesh.material.dispose(); }
      if (sm.mesh2){ scene.remove(sm.mesh2); if (sm.mesh2.material) sm.mesh2.material.dispose(); }
      if (sm.fill){ scene.remove(sm.fill); if (sm.fill.material) sm.fill.material.dispose(); }
      if (sm.disc){ scene.remove(sm.disc); if (sm.disc.material) sm.disc.material.dispose(); }
      S.smashes.splice(i, 1);
    }
  }
}
var MUT_NAMES = { infector: 'Infector', runner: 'Runner', mutator: 'Mutator', brutal: 'Brute' };
var _mutRingGeo = null;
function flashMutDenied(cls){
  var map = { infector: 'btnInfector', runner: 'btnRunner', mutator: 'btnMutator', brutal: 'btnBrutal' };
  var el = document.getElementById(map[cls]);
  if (!el) return;
  el.classList.remove('denied');
  void el.offsetWidth;
  el.classList.add('denied');
  clearTimeout(el._denyTimer);
  el._denyTimer = setTimeout(function(){ el.classList.remove('denied'); }, 360);
}
function attachMutateHighlight(z){
  if (!z || !z.mesh) return;
  if (!_mutRingGeo) _mutRingGeo = new THREE.RingGeometry(0.62, 0.96, 28);
  var mat = new THREE.MeshBasicMaterial({ color: 0xe0aaff, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false });
  var ring = new THREE.Mesh(_mutRingGeo, mat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.16;
  ring.renderOrder = 6;
  z.mesh.add(ring);
  z.mutateHighlightRing = ring;
  z.mutateHighlightMat = mat;
  z.mutateHighlightT = 1.45;
}
function tryMutate(cls, fromAI){
  if (!S || S.over || (S.demo && !fromAI)) return;
  if (!S.running && !fromAI) return;
  if (S.paused && !fromAI){
    playMutateDeniedSound();
    flashMutDenied(cls);
    return;
  }
  var cost = COSTS[cls];
  if (S.biomass < cost){
    playMutateDeniedSound();
    flashMutDenied(cls);
    return;
  }
  var best = null, bd = 1e9;
  for (var i = 0; i < S.zombies.length; i++){
    var z = S.zombies[i];
    if (z.cls !== 'standard') continue;
    var d = dist(z, S.player);
    if (d <= INFECT_RANGE && d < bd){ bd = d; best = z; }
  }
  if (!best){
    playMutateDeniedSound();
    flashMutDenied(cls);
    return;
  }
  S.biomass -= cost;
  var pos = { x: best.x, y: best.y };
  removeMesh(best);
  var nz = makeZombie(cls, pos.x, pos.y);
  clampWorld(nz, nz.r);
  attachMutateHighlight(nz);
  S.zombies[S.zombies.indexOf(best)] = nz;
  burst(pos.x, pos.y, 0xc77dff, 22);
  if (cls === 'brutal'){ S.brutalsMade++; S.shake = 8; }
  playMutateSound(cls, false);
  refreshMutationButtons(); updateHUD();
}
function refreshMutationButtons(){
  if (!S) return;
  [['btnInfector','infector'],['btnRunner','runner'],['btnMutator','mutator'],['btnBrutal','brutal']].forEach(function(pair){
    var el = document.getElementById(pair[0]); if (!el) return;
    var cost = COSTS[pair[1]], ready = S.biomass >= cost;
    el.classList.toggle('locked', !ready);
    el.classList.toggle('ready', ready);
    el.querySelector('.cost').textContent = String(cost);
  });
}

/* ---------------- FX ---------------- */
var partGeo = new THREE.SphereGeometry(0.11, 5, 4);
var partMatCache = {};
var partPool = [];
var MAX_PARTS = 72;
function releasePartMesh(m){
  if (!m) return;
  scene.remove(m);
  if (partPool.length < MAX_PARTS) partPool.push(m);
}
function burst(x, y, color, n){
  var mat = partMatCache[color] || (partMatCache[color] = new THREE.MeshBasicMaterial({ color: color }));
  for (var i = 0; i < n; i++){
    var a = Math.random()*Math.PI*2, sp = 40 + Math.random()*130;
    var m;
    if (S.parts.length >= MAX_PARTS){
      var old = S.parts.shift();
      m = old.mesh;
      if (m) m.material = mat;
    } else if (partPool.length){
      m = partPool.pop();
      m.material = mat;
      scene.add(m);
    } else {
      m = new THREE.Mesh(partGeo, mat);
      scene.add(m);
    }
    if (m) m.position.set(to3X(x), 1 + Math.random()*0.6, to3Z(y));
    S.parts.push({ x: x, y: y, vx: Math.cos(a)*sp, vy: Math.sin(a)*sp, vz: 2.2 + Math.random()*2.5,
      life: .5 + Math.random()*.4, mesh: m });
  }
}
var infectBurstRingGeo = new THREE.RingGeometry(0.55, 0.92, 20);
var infectBurstFillGeo = new THREE.CircleGeometry(0.75, 16);
var infectBurstPuffGeo = new THREE.SphereGeometry(0.65, 10, 8);
var MAX_INFECT_BURSTS = 12;
function spawnInfectBurst(x, y){
  burst(x, y, 0x57e389, 14);
  burst(x, y, 0xa8ff6b, 10);
  if (!S || !S.infectBursts) return;
  while (S.infectBursts.length >= MAX_INFECT_BURSTS){
    var oldIb = S.infectBursts.shift();
    if (oldIb.ring){ scene.remove(oldIb.ring); oldIb.ring.material.dispose(); }
    if (oldIb.fill){ scene.remove(oldIb.fill); oldIb.fill.material.dispose(); }
    if (oldIb.puff){ scene.remove(oldIb.puff); oldIb.puff.material.dispose(); }
  }
  var ring = new THREE.Mesh(infectBurstRingGeo,
    new THREE.MeshBasicMaterial({ color: 0x57e389, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(to3X(x), 0.16, to3Z(y));
  ring.scale.set(0.45, 0.45, 1);
  ring.renderOrder = 4;
  scene.add(ring);
  var fill = new THREE.Mesh(infectBurstFillGeo,
    new THREE.MeshBasicMaterial({ color: 0x8ee63f, transparent: true, opacity: 0.52, side: THREE.DoubleSide, depthWrite: false }));
  fill.rotation.x = -Math.PI / 2;
  fill.position.set(to3X(x), 0.14, to3Z(y));
  fill.scale.set(0.45, 0.45, 1);
  fill.renderOrder = 4;
  scene.add(fill);
  var puff = new THREE.Mesh(infectBurstPuffGeo,
    new THREE.MeshBasicMaterial({ color: 0x7dff9e, transparent: true, opacity: 0.72, depthWrite: false }));
  puff.position.set(to3X(x), 0.95, to3Z(y));
  puff.scale.set(0.55, 0.55, 0.55);
  puff.renderOrder = 5;
  scene.add(puff);
  S.infectBursts.push({ x: x, y: y, t: 0, dur: 0.72, ring: ring, fill: fill, puff: puff });
}
function updateInfectBursts(dt){
  if (!S || !S.infectBursts) return;
  for (var i = S.infectBursts.length - 1; i >= 0; i--){
    var ib = S.infectBursts[i];
    ib.t += dt;
    var k = Math.min(1, ib.t / ib.dur);
    var sc = 0.45 + 2.45 * k;
    if (ib.ring){
      ib.ring.scale.set(sc, sc, 1);
      ib.ring.material.opacity = 0.95 * (1 - k);
    }
    if (ib.fill){
      var fsc = 0.45 + 1.65 * k;
      ib.fill.scale.set(fsc, fsc, 1);
      ib.fill.material.opacity = 0.52 * Math.max(0, 1 - k * 1.15);
    }
    if (ib.puff){
      var psc = 0.55 + 1.45 * k;
      ib.puff.scale.set(psc, psc, psc);
      ib.puff.position.y = 0.95 + k * 1.35;
      ib.puff.material.opacity = 0.72 * Math.max(0, 1 - k * 1.1);
    }
    if (k >= 1){
      if (ib.ring){ scene.remove(ib.ring); ib.ring.material.dispose(); }
      if (ib.fill){ scene.remove(ib.fill); ib.fill.material.dispose(); }
      if (ib.puff){ scene.remove(ib.puff); ib.puff.material.dispose(); }
      S.infectBursts.splice(i, 1);
    }
  }
}
var hudEls = {};
function hudEl(id){ return hudEls[id] || (hudEls[id] = document.getElementById(id)); }
/* HUD: bars + Threat indicator + exactly two counters.
   Humans = living humans in the whole city (S.humans.length) — starts
   at the full population and counts DOWN as people are infected.
   Infected = S.infected — starts at 0 and counts UP per infection.
   All explanations live in the Guide. */
var THREAT_LABELS = ['Calm', 'Moderate', 'High', 'Moderately High', 'Severe'];
/* True person count of the world: foot humans + drivers still in
   driving/pulling-over traffic cars (1 each) + crews inside active
   response vehicles (2 each: squad = 2 officers, jeep = driver+gunner).
   Deploying a crew moves them hidden->foot (net 0); infecting a driver
   or a crew moves them hidden->zombie (Humans -1 per person, Infected
   +1 per person) — no double-counting, no phantom people. */
function hiddenPeopleCount(){
  if (!S) return 0;
  var n = 0, i;
  if (S.traffic) for (i = 0; i < S.traffic.length; i++){
    var c = S.traffic[i];
    if (!c.driverGone && (c.state === 'drive' || c.state === 'abandoning')) n++;
  }
  if (S.vehicles) for (i = 0; i < S.vehicles.length; i++){
    var v = S.vehicles[i];
    n += (v.crewCount !== undefined ? v.crewCount : 2);
  }
  return n;
}
function totalHumans(){ if (!S) return 0; return S.humans.length + hiddenPeopleCount(); }
/* Endgame cleanup (Aaron 2026-12-26): at 15 or fewer humans nobody may
   stay hidden in a vehicle. Traffic drivers abandon, squad/SWAT crews
   deploy, and jeep/remaining van crew get out on foot, so every last
   human is reachable and marked. Population count never changes. */
function deployRemainingVehicleCrew(v){
  var idx = S.vehicles.indexOf(v); if (idx < 0) return 0;
  var count = v.crewCount !== undefined ? v.crewCount : 2;
  if (count <= 0) return 0;
  var kind = v.kind === 'squad' ? 'police' : v.kind === 'swatvan' ? 'swat' : 'mil';
  v.crewCount = 0; v.officersInside = 0; v.deploying = false; v.speed = 0;
  S.vehicles.splice(idx, 1);
  leaveHusk(v);
  var doors = crewDoors(v);
  for (var i = 0; i < count; i++){
    var pt = doors[i % doors.length];
    spawnHuman(kind, { x: pt.x, y: pt.y, foot: true });
  }
  burst(v.x, v.y, 0xffd166, 8);
  playDeploySound(kind === 'mil' ? 'mil' : kind);
  return count;
}
function endgameCleanup(dt){
  if (!S || S.demo || S.over) return;
  var total = totalHumans();
  S.endgameActive = total > 0 && total <= 15;
  if (!S.endgameActive) return;
  if (!S.endgameStartedAt) S.endgameStartedAt = S.t;
  if (S.traffic) for (var i = 0; i < S.traffic.length; i++){
    var c = S.traffic[i];
    if (c.driverGone || (c.state !== 'drive' && c.state !== 'abandoning')) continue;
    c.flee = false;
    if (!c.turn && c.state === 'drive') c.state = 'abandoning';
  }
  if (S.vehicles) for (var j = S.vehicles.length - 1; j >= 0; j--){
    var v = S.vehicles[j];
    var crew = v.crewCount !== undefined ? v.crewCount : 2;
    if (crew <= 0) continue;
    if (v.kind === 'squad'){
      if (!v.deploying){ v.deploying = true; v.deployT = 0.6 + j * 0.2; }
      else v.deployT = Math.min(v.deployT, 0.6 + j * 0.2);
    } else if (v.kind === 'swatvan' && !v.deployed){
      if (!v.deploying){ v.deploying = true; v.deployT = 0.6 + j * 0.2; v.doorsOpen = true; }
      else v.deployT = Math.min(v.deployT, 0.6 + j * 0.2);
    } else {
      if (v.endgameDeployT === undefined) v.endgameDeployT = 0.8 + j * 0.35;
      v.endgameDeployT -= dt;
      v.speed = 0;
      if (v.endgameDeployT <= 0){
        S.endgameDeployedVehicles = (S.endgameDeployedVehicles || 0) + 1;
        deployRemainingVehicleCrew(v);
      }
    }
  }
}
var _hudCache = {};
var GRENADE_COST = 5, GRENADE_RADIUS = 96, GRENADE_THROW_DIST = 230, GAS_CLOUD_DUR = 4.5;
function updateHUD(){
  if (!S) return;
  var p = S.player;
  var lifePct = Math.max(0, Math.min(100, Math.ceil(p.hp / p.maxhp * 100)));
  var lw = Math.max(0, p.hp / p.maxhp * 100).toFixed(1) + '%';
  var ln = lifePct + '%';
  var bioPts = Math.max(0, Math.min(BIO_MAX, Math.round(S.biomass)));
  var bw = Math.min(100, S.biomass / BIO_MAX * 100).toFixed(1) + '%';
  var bn = bioPts + ' / ' + BIO_MAX;
  var th = totalHumans();
  var inf = S.infected;
  var lvl = S.threat || 0;
  var gOnCd = p.grenadeCd > 0;
  var gNoBio = p.grenadeCd <= 0 && S.biomass < GRENADE_COST;
  var gcd = gOnCd ? p.grenadeCd.toFixed(1) + 's' : (gNoBio ? GRENADE_COST + ' BIO' : 'READY');
  if (_hudCache.lw !== lw){ _hudCache.lw = lw; hudEl('lifeFill').style.width = lw; }
  if (_hudCache.ln !== ln){ _hudCache.ln = ln; hudEl('lifeNum').textContent = ln; }
  if (_hudCache.bw !== bw){ _hudCache.bw = bw; hudEl('bioFill').style.width = bw; }
  if (_hudCache.bn !== bn){ _hudCache.bn = bn; hudEl('bioNum').textContent = bn; }
  if (_hudCache.th !== th){ _hudCache.th = th; hudEl('humansNum').textContent = th; }
  if (_hudCache.inf !== inf){ _hudCache.inf = inf; hudEl('infNum').textContent = inf; }
  if (_hudCache.gcd !== gcd){
    _hudCache.gcd = gcd;
    var gTxt = hudEl('grenadeCdTxt'); if (gTxt) gTxt.textContent = gcd;
  }
  if (_hudCache.gOnCd !== gOnCd){
    _hudCache.gOnCd = gOnCd;
    var gBtn = hudEl('btnGrenade'); if (gBtn) gBtn.classList.toggle('on-cd', gOnCd);
  }
  if (_hudCache.gNoBio !== gNoBio){
    _hudCache.gNoBio = gNoBio;
    var gBtn2 = hudEl('btnGrenade'); if (gBtn2) gBtn2.classList.toggle('no-bio', gNoBio);
  }
  if (_hudCache.lvl !== lvl){
    _hudCache.lvl = lvl;
    hudEl('threatNum').textContent = THREAT_LABELS[lvl] || 'Calm';
    var chip = hudEl('threatChip'); if (chip) chip.setAttribute('data-lvl', String(lvl));
  }
}

/* ---------------- Input ---------------- */
var keys = {}, joy = { active: false, id: null, dx: 0, dy: 0 };
window.addEventListener('keydown', function(e){
  if (S && S.demo) return;
  keys[e.key.toLowerCase()] = true;
  if (e.key === ' '){ e.preventDefault(); if (!e.repeat) doInfect(); }
  if (e.key.toLowerCase() === 'g' && !e.repeat) doGrenade();
  if (e.key.toLowerCase() === 'v' || e.key.toLowerCase() === 'c') setViewMode(viewMode === 'fp' ? 'third' : 'fp');
  if (e.key === '1') tryMutate('infector');
  if (e.key === '2') tryMutate('runner');
  if (e.key === '3') tryMutate('brutal');
  if (e.key === '4') tryMutate('mutator');
});
window.addEventListener('keyup', function(e){ keys[e.key.toLowerCase()] = false; });
var joyBase = document.getElementById('joyBase'), joyKnob = document.getElementById('joyKnob');
function joyMove(t){
  var r = joyBase.getBoundingClientRect();
  var cx = r.left + r.width/2, cy = r.top + r.height/2;
  var dx = t.clientX - cx, dy = t.clientY - cy;
  var d = Math.sqrt(dx*dx + dy*dy), max = r.width/2 - 8;
  if (d > max){ dx = dx/d*max; dy = dy/d*max; }
  joy.dx = dx / max; joy.dy = dy / max;
  joyKnob.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))';
}
joyBase.addEventListener('pointerdown', function(e){ joy.active = true; joy.id = e.pointerId; joyBase.setPointerCapture(e.pointerId); joyMove(e); });
joyBase.addEventListener('pointermove', function(e){ if (joy.active && e.pointerId === joy.id) joyMove(e); });
function joyEnd(e){ if (e.pointerId === joy.id){ joy.active = false; joy.dx = 0; joy.dy = 0; joyKnob.style.transform = 'translate(-50%,-50%)'; } }
joyBase.addEventListener('pointerup', joyEnd); joyBase.addEventListener('pointercancel', joyEnd);
function bindBtn(id, fn){
  var el = document.getElementById(id);
  var lastPtr = 0;
  el.addEventListener('pointerdown', function(e){ e.preventDefault(); lastPtr = Date.now(); fn(); });
  el.addEventListener('pointerup', function(){ lastPtr = Date.now(); });
  el.addEventListener('click', function(e){ if (Date.now() - lastPtr < 450) return; e.preventDefault(); fn(); });
}
bindBtn('btnInfect', doInfect);
bindBtn('btnGrenade', doGrenade);
bindBtn('btnInfector', function(){ tryMutate('infector'); });
bindBtn('btnRunner', function(){ tryMutate('runner'); });
bindBtn('btnBrutal', function(){ tryMutate('brutal'); });
bindBtn('btnMutator', function(){ tryMutate('mutator'); });
function doGrenade(fromAI){
  if (!S || !S.running || S.paused || S.over || (S.demo && !fromAI)) return;
  var p = S.player;
  if (p.grenadeCd > 0){ playDenyBlipSound(); return; }
  if (S.biomass < GRENADE_COST){
    playDenyBlipSound();
    return;
  }
  S.biomass -= GRENADE_COST;
  var gx = Math.max(40, Math.min(WORLD.w - 40, p.x + Math.cos(p.dir) * GRENADE_THROW_DIST));
  var gy = Math.max(40, Math.min(WORLD.h - 40, p.y + Math.sin(p.dir) * GRENADE_THROW_DIST));
  p.grenadeCd = 4.0;
  p.throwAnimT = 0.55;
  launchGrenade(p.x, p.y, gx, gy, true);
  refreshMutationButtons();
  updateHUD();
}
function doInfect(fromAI){
  if (!S || !S.running || S.paused || S.over || (S.demo && !fromAI)) return;
  var p = S.player;
  if (p.infectCd > 0) return;
  var best = null, bestEdge = Infinity;
  for (var i = 0; i < S.humans.length; i++){
    var h = S.humans[i];
    var d = dist(p, h);
    if (d <= INFECT_RANGE + h.r){
      var ed = d - h.r;
      if (ed < bestEdge){ bestEdge = ed; best = h; }
    }
  }
  var bv = null, bvEdge = Infinity;
  for (var vi = 0; vi < S.vehicles.length; vi++){
    var v = S.vehicles[vi];
    if (v.crewCount !== undefined && v.crewCount <= 0) continue;
    var reachV = Math.max(92, INFECT_RANGE + v.r);
    var vd = dist(p, v);
    if (vd <= reachV){
      var ved = vd - v.r;
      if (ved < bvEdge){ bvEdge = ved; bv = v; }
    }
  }
  var bc = null, bcEdge = Infinity;
  for (var ci = 0; ci < S.traffic.length; ci++){
    var car = S.traffic[ci];
    if (car.driverGone || (car.state !== 'drive' && car.state !== 'abandoning')) continue;
    var cr = car.r || 26;
    var reachC = Math.max(92, INFECT_RANGE + cr);
    var cd = dist(p, car);
    if (cd <= reachC){
      var ced = cd - cr;
      if (ced < bcEdge){ bcEdge = ced; bc = car; }
    }
  }
  if (best && bestEdge <= bvEdge && bestEdge <= bcEdge){
    p.infectCd = .38;
    burst(p.x + Math.cos(p.dir)*18, p.y + Math.sin(p.dir)*18, 0x57e389, 5);
    infectHuman(best, true, true); /* the player earns the full rate */
    return;
  }
  if (bv && bvEdge <= bcEdge){
    p.infectCd = .38;
    burst(p.x + Math.cos(p.dir)*18, p.y + Math.sin(p.dir)*18, 0x57e389, 5);
    infectVehicleCrew(bv, true);
    return;
  }
  if (bc){
    p.infectCd = .38;
    burst(p.x + Math.cos(p.dir)*18, p.y + Math.sin(p.dir)*18, 0x57e389, 5);
    infectDriver(bc, true);
    return;
  }
  /* Missed (nobody inside the green circle): quick visual/audio whiff + clear ring pulse & feedback */
  p.ringMissT = 0.45;
  burst(p.x + Math.cos(p.dir)*18, p.y + Math.sin(p.dir)*18, 0xff7b6b, 3);
  playInfectWhiffSound();
}

/* ---------------- AI (unchanged rules) ---------------- */
/* ============================================================
   PATHING (item 10) — corner-waypoint steering. When the straight
   line to the target is blocked by a building, the mover commits
   to the best padded CORNER of that building as a temporary
   waypoint (shortest corner route: mover->corner + corner->target),
   walks to it, and only then resumes the straight chase. The
   commitment matters: bend-only steering wedges head-on at a
   wall's midpoint (both sides look equal forever), while a chosen
   corner is a fixed goal the mover actually reaches. An axis-slide
   fallback in moveEntity covers the pond/fountain and any residual
   contact, so nothing grinds against a wall.
   ============================================================ */
var _blkBox = { x: 0, y: 0, w: 0, h: 0 };
function blockingBuilding(e, ux, uy, tx, ty){
  var probe = e.r + 34;
  var px = e.x + ux * probe, py = e.y + uy * probe;
  if (_bGrid){
    var gx = Math.max(0, Math.min(_bGridCols - 1, (px / _bGridCell) | 0));
    var gy = Math.max(0, Math.min(_bGridRows - 1, (py / _bGridCell) | 0));
    var cell = _bGrid[gy * _bGridCols + gx];
    if (cell){
      for (var i = 0; i < cell.length; i++){
        var b = cell[i];
        if (px > b.x - e.r && px < b.x + b.w + e.r && py > b.y - e.r && py < b.y + b.h + e.r) return b;
      }
    }
  }
  if (_propBoxGrid){
    var pgx0 = Math.max(0, Math.min(_bGridCols - 1, (px / _bGridCell) | 0));
    var pgy0 = Math.max(0, Math.min(_bGridRows - 1, (py / _bGridCell) | 0));
    var pcell0 = _propBoxGrid[pgy0 * _bGridCols + pgx0];
    if (pcell0){
      for (var pbi = 0; pbi < pcell0.length; pbi++){
        var pb = pcell0[pbi];
        if (px > pb.x - e.r && px < pb.x + pb.w + e.r && py > pb.y - e.r && py < pb.y + pb.h + e.r) return pb;
      }
    }
  }
  if (_propCircleGrid){
    var cgx0 = Math.max(0, Math.min(_bGridCols - 1, (px / _bGridCell) | 0));
    var cgy0 = Math.max(0, Math.min(_bGridRows - 1, (py / _bGridCell) | 0));
    var ccell0 = _propCircleGrid[cgy0 * _bGridCols + cgx0];
    if (ccell0){
      for (var pci0 = 0; pci0 < ccell0.length; pci0++){
        var pc0 = ccell0[pci0];
        if (pc0.r < 12) continue;
        var dx0 = px - pc0.x, dy0 = py - pc0.y, rr0 = pc0.r + e.r;
        if (dx0 * dx0 + dy0 * dy0 < rr0 * rr0){
          _blkBox.x = pc0.x - pc0.r; _blkBox.y = pc0.y - pc0.r; _blkBox.w = pc0.r * 2; _blkBox.h = pc0.r * 2;
          return _blkBox;
        }
      }
    }
  }
  if (S && S.roadblocks){
    for (var j = 0; j < S.roadblocks.length; j++){
      var rb = S.roadblocks[j];
      var rbx = rb.x - rb.hw, rby = rb.y - rb.hh, rbw = rb.hw * 2, rbh = rb.hh * 2;
      if (px > rbx - e.r && px < rbx + rbw + e.r && py > rby - e.r && py < rby + rbh + e.r){
        _blkBox.x = rbx; _blkBox.y = rby; _blkBox.w = rbw; _blkBox.h = rbh;
        return _blkBox;
      }
    }
  }
  if (S && S.wrecks){
    for (var k = 0; k < S.wrecks.length; k++){
      var wk = S.wrecks[k];
      var wkx = wk.x - wk.ax, wky = wk.y - wk.ay, wkw = wk.ax * 2, wkh = wk.ay * 2;
      if (px > wkx - e.r && px < wkx + wkw + e.r && py > wky - e.r && py < wky + wkh + e.r){
        _blkBox.x = wkx; _blkBox.y = wky; _blkBox.w = wkw; _blkBox.h = wkh;
        return _blkBox;
      }
    }
  }
  if (!_propBoxGrid){
    for (var fi = 0; fi < DOG_FENCE_BOXES.length; fi++){
      var dfb = DOG_FENCE_BOXES[fi];
      if (px > dfb.x - e.r && px < dfb.x + dfb.w + e.r && py > dfb.y - e.r && py < dfb.y + dfb.h + e.r) return dfb;
    }
  }
  if (!(e && e.isVeh)){
    var hasT = (tx !== undefined && ty !== undefined);
    if (_pGrid){
      var pgx = Math.max(0, Math.min(_bGridCols - 1, (px / _bGridCell) | 0));
      var pgy = Math.max(0, Math.min(_bGridRows - 1, (py / _bGridCell) | 0));
      var pcell = _pGrid[pgy * _bGridCols + pgx];
      if (pcell){
        var pExcl = window.__parkedExcluded;
        for (var pi = 0; pi < pcell.length; pi++){
          var pk = pcell[pi];
          if (!pk.noConvert && pExcl && pExcl[pk.specIdx]) continue;
          var pkAx = Math.abs(pk.ca) * pk.hl + Math.abs(pk.sa) * pk.hw;
          var pkAy = Math.abs(pk.sa) * pk.hl + Math.abs(pk.ca) * pk.hw;
          if (px > pk.x - pkAx - e.r && px < pk.x + pkAx + e.r && py > pk.y - pkAy - e.r && py < pk.y + pkAy + e.r){
            if (hasT && Math.abs(tx - pk.x) < pkAx + 20 && Math.abs(ty - pk.y) < pkAy + 20) continue;
            _blkBox.x = pk.x - pkAx; _blkBox.y = pk.y - pkAy; _blkBox.w = pkAx * 2; _blkBox.h = pkAy * 2;
            return _blkBox;
          }
        }
      }
    }
    if (S && S.traffic){
      for (var ti = 0; ti < S.traffic.length; ti++){
        var tc = S.traffic[ti];
        var tca = tc._ca !== undefined ? tc._ca : Math.cos(tc.angle || 0);
        var tsa = tc._sa !== undefined ? tc._sa : Math.sin(tc.angle || 0);
        var thl = tc.hl || 25.5, thw = tc.hw || 12.5;
        var tax = Math.abs(tca) * thl + Math.abs(tsa) * thw;
        var tay = Math.abs(tsa) * thl + Math.abs(tca) * thw;
        if (px > tc.x - tax - e.r && px < tc.x + tax + e.r && py > tc.y - tay - e.r && py < tc.y + tay + e.r){
          if (hasT && Math.abs(tx - tc.x) < tax + 24 && Math.abs(ty - tc.y) < tay + 24) continue;
          _blkBox.x = tc.x - tax; _blkBox.y = tc.y - tay; _blkBox.w = tax * 2; _blkBox.h = tay * 2;
          return _blkBox;
        }
      }
    }
    if (S && S.vehicles){
      for (var vi = 0; vi < S.vehicles.length; vi++){
        var vh = S.vehicles[vi];
        var vfa = vh.moveDir !== undefined ? vh.moveDir : (vh.dir !== undefined ? vh.dir : (vh.angle || 0));
        var vca = vh._ca !== undefined ? vh._ca : Math.cos(vfa);
        var vsa = vh._sa !== undefined ? vh._sa : Math.sin(vfa);
        var vhl = vh.hl || 28, vhw = vh.hw || 14;
        var vax = Math.abs(vca) * vhl + Math.abs(vsa) * vhw;
        var vay = Math.abs(vsa) * vhl + Math.abs(vca) * vhw;
        if (px > vh.x - vax - e.r && px < vh.x + vax + e.r && py > vh.y - vay - e.r && py < vh.y + vay + e.r){
          if (hasT && Math.abs(tx - vh.x) < vax + 24 && Math.abs(ty - vh.y) < vay + 24) continue;
          _blkBox.x = vh.x - vax; _blkBox.y = vh.y - vay; _blkBox.w = vax * 2; _blkBox.h = vay * 2;
          return _blkBox;
        }
      }
    }
    if (S && S.huskBoxes){
      for (var hbi = 0; hbi < S.huskBoxes.length; hbi++){
        var hb = S.huskBoxes[hbi];
        var hax = Math.abs(hb.ca) * hb.hl + Math.abs(hb.sa) * hb.hw;
        var hay = Math.abs(hb.sa) * hb.hl + Math.abs(hb.ca) * hb.hw;
        if (px > hb.x - hax - e.r && px < hb.x + hax + e.r && py > hb.y - hay - e.r && py < hb.y + hay + e.r){
          _blkBox.x = hb.x - hax; _blkBox.y = hb.y - hay; _blkBox.w = hax * 2; _blkBox.h = hay * 2;
          return _blkBox;
        }
      }
    }
  }
  return null;
}
var _cornerOut = { x: 0, y: 0 };
function pickCorner(e, b, tx, ty){
  var pad = e.r + 16;
  var c0x = b.x - pad, c0y = b.y - pad;
  var c1x = b.x + b.w + pad, c1y = b.y - pad;
  var c2x = b.x - pad, c2y = b.y + b.h + pad;
  var c3x = b.x + b.w + pad, c3y = b.y + b.h + pad;
  var bestScore = 1e18, bx = c0x, by = c0y, found = false;
  var cx, cy, dc, score;
  for (var i = 0; i < 4; i++){
    if (i === 0){ cx = c0x; cy = c0y; }
    else if (i === 1){ cx = c1x; cy = c1y; }
    else if (i === 2){ cx = c2x; cy = c2y; }
    else { cx = c3x; cy = c3y; }
    dc = Math.sqrt((cx - e.x) * (cx - e.x) + (cy - e.y) * (cy - e.y));
    score = dc + Math.sqrt((tx - cx) * (tx - cx) + (ty - cy) * (ty - cy));
    if (cx < e.r || cx > WORLD.w - e.r || cy < e.r || cy > WORLD.h - e.r || collide(cx, cy, e.r)) score += 400;
    if (dc < 44) score += 500;
    if (score < bestScore){ bestScore = score; bx = cx; by = cy; found = true; }
  }
  if (!found) return null;
  _cornerOut.x = bx; _cornerOut.y = by;
  return _cornerOut;
}
var _eGridCell = 180;
var _eGridCols = Math.ceil(WORLD.w / _eGridCell) + 1;
var _eGridRows = Math.ceil(WORLD.h / _eGridCell) + 1;
var _hGrid = null, _zGrid = null, _hGridValid = false, _zGridValid = false;
function initEntityGrids(){
  var total = _eGridCols * _eGridRows, i;
  _hGrid = new Array(total);
  _zGrid = new Array(total);
  for (i = 0; i < total; i++){ _hGrid[i] = []; _zGrid[i] = []; }
}
function rebuildEntityGrids(){
  if (!_hGrid) initEntityGrids();
  var total = _eGridCols * _eGridRows, i, e, gx, gy;
  for (i = 0; i < total; i++){ _hGrid[i].length = 0; _zGrid[i].length = 0; }
  if (S && S.humans){
    for (i = 0; i < S.humans.length; i++){
      e = S.humans[i];
      gx = Math.max(0, Math.min(_eGridCols - 1, (e.x / _eGridCell) | 0));
      gy = Math.max(0, Math.min(_eGridRows - 1, (e.y / _eGridCell) | 0));
      _hGrid[gy * _eGridCols + gx].push(e);
    }
    _hGridValid = true;
  } else _hGridValid = false;
  if (S && S.zombies){
    for (i = 0; i < S.zombies.length; i++){
      e = S.zombies[i];
      gx = Math.max(0, Math.min(_eGridCols - 1, (e.x / _eGridCell) | 0));
      gy = Math.max(0, Math.min(_eGridRows - 1, (e.y / _eGridCell) | 0));
      _zGrid[gy * _eGridCols + gx].push(e);
    }
    _zGridValid = true;
  } else _zGridValid = false;
}
function nearestInGrid(grid, list, from){
  if (!list || !list.length) return null;
  if (!grid || list.length <= 16){
    var sb = null, sd2 = 1e24, sx = from.x, sy = from.y;
    for (var si = 0; si < list.length; si++){
      var it = list[si], dx = sx - it.x, dy = sy - it.y, d2 = dx * dx + dy * dy;
      if (d2 < sd2){ sd2 = d2; sb = it; }
    }
    return sb;
  }
  var cx = Math.max(0, Math.min(_eGridCols - 1, (from.x / _eGridCell) | 0));
  var cy = Math.max(0, Math.min(_eGridRows - 1, (from.y / _eGridCell) | 0));
  var maxRing = Math.max(_eGridCols, _eGridRows);
  var best = null, bd2 = 1e24, fx = from.x, fy = from.y;
  var stopRing = maxRing;
  for (var r = 0; r <= stopRing; r++){
    var y0 = Math.max(0, cy - r), y1 = Math.min(_eGridRows - 1, cy + r);
    var x0 = Math.max(0, cx - r), x1 = Math.min(_eGridCols - 1, cx + r);
    for (var gy = y0; gy <= y1; gy++){
      for (var gx = x0; gx <= x1; gx++){
        if (r > 0 && gx !== x0 && gx !== x1 && gy !== y0 && gy !== y1) continue;
        var cell = grid[gy * _eGridCols + gx];
        for (var k = 0; k < cell.length; k++){
          var o = cell[k], odx = fx - o.x, ody = fy - o.y, d2o = odx * odx + ody * ody;
          if (d2o < bd2){
            bd2 = d2o; best = o;
            var needRings = Math.ceil(Math.sqrt(bd2) / _eGridCell) + 1;
            if (needRings < stopRing) stopRing = needRings;
          }
        }
      }
    }
  }
  return best;
}
function moveEntity(e, tx, ty, speed, dt){
  var dx = tx - e.x, dy = ty - e.y, d = Math.sqrt(dx*dx + dy*dy);
  if (d < 4){ e.wpX = null; return; }
  var ux = dx / d, uy = dy / d;
  var blk = blockingBuilding(e, ux, uy, tx, ty);
  /* Waypoint lifecycle: drop it once reached, or once the straight
     line to the real target is clear again */
  if (e.wpX !== undefined && e.wpX !== null){
    var wd = Math.sqrt((e.x - e.wpX) * (e.x - e.wpX) + (e.y - e.wpY) * (e.y - e.wpY));
    if (wd < 24 || !blk) e.wpX = null;
  }
  if (blk && (e.wpX === undefined || e.wpX === null)){
    var c = pickCorner(e, blk, tx, ty);
    if (c){ e.wpX = c.x; e.wpY = c.y; }
  }
  var gx = tx, gy = ty;
  if (e.wpX !== undefined && e.wpX !== null){ gx = e.wpX; gy = e.wpY; }
  var gdx = gx - e.x, gdy = gy - e.y, gd = Math.sqrt(gdx * gdx + gdy * gdy) || 1;
  ux = gdx / gd; uy = gdy / gd;
  var step = speed * dt;
  var nx = e.x + ux * step, ny = e.y + uy * step;
  moveWithSlide(e, nx, ny);
  e.dir = Math.atan2(uy, ux); e.walk += dt * 9;
}
function nearest(list, from, filter){
  if (!filter){
    if (S && list === S.humans && _hGridValid) return nearestInGrid(_hGrid, list, from);
    if (S && list === S.zombies && _zGridValid) return nearestInGrid(_zGrid, list, from);
  }
  var best = null, bd2 = 1e24, fx = from.x, fy = from.y;
  for (var i = 0; i < list.length; i++){
    var item = list[i];
    if (filter && !filter(item)) continue;
    var dx = fx - item.x, dy = fy - item.y;
    var d2 = dx * dx + dy * dy;
    if (d2 < bd2){ bd2 = d2; best = item; }
  }
  return best;
}
var _shotGeoCache = {}, _shotMatCache = {};
function spawnShot(x, y, dir, dmg, from, big, kind){
  if (S && from === 'human') S.humanShots = (S.humanShots || 0) + 1;
  var isBurst = kind === 'swat' || kind === 'mil' || kind === 'mg';
  var sp = kind === 'mg' ? 530 : kind === 'mil' ? 500 : kind === 'swat' ? 470 : (big ? 380 : 430);
  var col = kind === 'mg' ? 0xff9f38 : kind === 'mil' ? 0xffb347 : kind === 'swat' ? 0xfff08a : (big ? 0xffb347 : 0xffe27a);
  var gKey = isBurst ? (kind === 'mg' ? 'mg' : 'burst') : (big ? 'big' : 'std');
  var geo = _shotGeoCache[gKey] || (_shotGeoCache[gKey] = isBurst ? new THREE.BoxGeometry(kind === 'mg' ? 0.50 : 0.42, 0.08, 0.08) : new THREE.SphereGeometry(big ? 0.28 : 0.15, 8, 6));
  var mat = _shotMatCache[col] || (_shotMatCache[col] = new THREE.MeshBasicMaterial({ color: col }));
  var m = new THREE.Mesh(geo, mat);
  if (isBurst) m.rotation.y = -dir;
  m.position.set(to3X(x), kind === 'mg' ? 1.45 : 1.15, to3Z(y)); scene.add(m);
  if (isBurst) burst(x + Math.cos(dir) * 16, y + Math.sin(dir) * 16, col, kind === 'mg' ? 3 : 2);
  S.shots.push({ x: x, y: y, ox: x, oy: y, vx: Math.cos(dir) * sp, vy: Math.sin(dir) * sp, dmg: dmg, life: kind === 'mg' ? 1.05 : big ? 1.1 : .85, from: from, big: big, kind: kind || 'police', mesh: m });
}
function updateHumans(dt){
  _pedFrameTick++;
  updatePlaygroundKids(dt);
  for (var i = S.humans.length - 1; i >= 0; i--){
    var h = S.humans[i];
    h.panicT = Math.max(0, (h.panicT || 0) - dt);
    h.screamCd = Math.max(0, (h.screamCd || 0) - dt);
    /* Brutal slam victims: damaged first, THEN they turn (viewer order) */
    if (h.turnT){ h.turnT -= dt; if (h.turnT <= 0){ h.turnT = 0; infectHuman(h, false, true); continue; } }
    if (h.pgSlot && h.pgPhase !== 'fled'){ h.meleeCd -= dt; continue; }
    if (h.hasDog){
      var dogSp = S.outbreakStarted ? 115 : (h.offLeash ? 55 : 42);
      var tdx, tdy;
      if (h.offLeash && !S.outbreakStarted){
        var angD = cityTime * 1.4 + (i * 1.7);
        tdx = h.x + Math.cos(angD) * 34;
        tdy = h.y + Math.sin(angD) * 34;
        tdx = Math.max(DOG_PARK.x + 22, Math.min(DOG_PARK.x + DOG_PARK.w - 22, tdx));
        tdy = Math.max(DOG_PARK.y + 22, Math.min(DOG_PARK.y + DOG_PARK.h - 22, tdy));
      } else {
        var fwd = h.dir || 0;
        tdx = h.x + Math.cos(fwd + 0.55) * 18;
        tdy = h.y + Math.sin(fwd + 0.55) * 18;
      }
      var ddx = tdx - h.dogX, ddy = tdy - h.dogY, dd = Math.sqrt(ddx * ddx + ddy * ddy);
      if (dd > 3){
        var stepD = Math.min(dd, dogSp * dt);
        h.dogX += (ddx / dd) * stepD;
        h.dogY += (ddy / dd) * stepD;
        h.dogDir = Math.atan2(ddy, ddx);
        h.dogWalk += dt * (S.outbreakStarted ? 15 : 10);
      }
    }
    if (!S.outbreakStarted){
      if (h.isCrossingGuard){
        h.dir = Math.sin(cityTime * 1.1) * 0.25;
        h.walk += dt * 1.8;
      } else if (h.isAngler){
        h.dir = h.homeDir || 0;
        h.walk += dt * 0.8;
      } else if (h.basketballGroup){
        var bbg = h.basketballGroup;
        var tgtA = Math.atan2(bbg.y - h.y, bbg.x - h.x);
        var ox = h.homeX + Math.sin(cityTime * 1.3 + h.bballIdx * 2.1) * 12;
        var oy = h.homeY + Math.cos(cityTime * 1.1 + h.bballIdx * 1.9) * 12;
        moveEntity(h, ox, oy, 24, dt);
        h.dir = tgtA;
      } else if (h.isMailCarrier && h.mailTruck){
        h.mailPhase += dt;
        var mt = h.mailTruck;
        var goBack = mt.mailT < 4.2;
        var mps = (mt.dir === 0 || mt.dir === 3) ? 1 : -1;
        var mnx = (mt.dir === 0 || mt.dir === 2) ? 0 : mps;
        var mny = (mt.dir === 0 || mt.dir === 2) ? mps : 0;
        var gxM = goBack ? (mt.x + mnx * 24) : h.mailTx;
        var gyM = goBack ? (mt.y + mny * 24) : h.mailTy;
        if ((h.x - gxM) * (h.x - gxM) + (h.y - gyM) * (h.y - gyM) > 64) moveEntity(h, gxM, gyM, 42, dt);
      } else if (h.familyLeader && S.humans.indexOf(h.familyLeader) >= 0){
        var fl = h.familyLeader, off = h.familyOffset || { side: 18, back: 0 };
        var fa = fl.dir || 0;
        var txF = fl.x - Math.sin(fa) * off.side - Math.cos(fa) * off.back;
        var tyF = fl.y + Math.cos(fa) * off.side - Math.sin(fa) * off.back;
        if ((h.x - txF) * (h.x - txF) + (h.y - tyF) * (h.y - tyF) > 64) moveEntity(h, txF, tyF, (fl.speed || 62) * 0.65, dt);
        else h.dir = fa;
      } else if (h.inPark) parkPedUpdate(h, dt);
      else if (h.pAxis) calmPedUpdate(h, dt, i);
      else { h.wt -= dt; if (h.wt <= 0){ h.wt = 2 + Math.random()*3; h.dir = Math.random()*Math.PI*2; }
        moveEntity(h, h.x + Math.cos(h.dir)*55, h.y + Math.sin(h.dir)*55, h.speed * .5, dt); }
      h.meleeCd -= dt;
      continue;
    }
    h.crossing = false;
    var threat = nearest(S.zombies, h); var tp = S.player;
    var td = threat ? dist(h, threat) : 1e9, pd = dist(h, tp);
    var nw = (h.kind === 'civ' && S.wrecks && S.wrecks.length) ? nearest(S.wrecks, h) : null;
    var wd = nw ? dist(h, nw) : 1e9;
    var fleeFrom = null;
    if (td < 210) fleeFrom = threat;
    else if (pd < 150 && h.kind === 'civ') fleeFrom = tp;
    else if (wd < 210 && h.kind === 'civ') fleeFrom = nw;
    if (h.kind === 'civ' && fleeFrom && h.panicT <= 0){
      h.panicT = 3.5 + Math.random()*1.5;
      panicNearby(h.x, h.y, 160, 3);
    }
    if (h.kind === 'civ'){
      if (fleeFrom){
        var panicked = h.panicT > 0;
        if (panicked && h.screamCd <= 0){ h.screamCd = 3 + Math.random()*3; }
        moveEntity(h, h.x + (h.x - fleeFrom.x), h.y + (h.y - fleeFrom.y), h.speed * (panicked ? 2.35 : 1.7), dt);
      }
      else { h.wt -= dt; if (h.wt <= 0){ h.wt = 1.5 + Math.random()*2.5; h.dir = Math.random()*Math.PI*2; }
        moveEntity(h, h.x + Math.cos(h.dir)*40, h.y + Math.sin(h.dir)*40, h.speed * (h.panicT > 0 ? 1.1 : .5), dt); }
    } else {
      var target = null, bestD = 1e9;
      if (pd < bestD){ target = tp; bestD = pd; }
      if (threat && td < bestD){ target = threat; bestD = td; }
      var maxEngage = (S.threat >= 4 && h.kind === 'mil' && h.holdX === undefined) ? 1e9 : 460;
      if (target && bestD > maxEngage) target = null;
      if (target){
        var d = bestD;
        var fireRange = h.kind === 'mil' ? 195 : h.kind === 'swat' ? 190 : 180;
        var policeHold = h.kind === 'police' && (S.policeWarnT || 0) > 0;
        var canSee = hasBuildingLOS(h.x, h.y, target.x, target.y);
        if (policeHold){
          h.burstLeft = 0;
          if (d > 115){
            if (h.holdX !== undefined){
              var hDist0 = Math.sqrt((h.x - h.holdX) * (h.x - h.holdX) + (h.y - h.holdY) * (h.y - h.holdY));
              if (hDist0 < (h.holdR || 115) && d < 320) moveEntity(h, target.x, target.y, h.speed, dt);
              else h.dir = Math.atan2(target.y - h.y, target.x - h.x);
            } else {
              moveEntity(h, target.x, target.y, h.speed, dt);
            }
          } else {
            h.dir = Math.atan2(target.y - h.y, target.x - h.x);
          }
        } else if (h.burstLeft > 0){
          if (!canSee){
            h.burstLeft = 0;
            moveEntity(h, target.x, target.y, h.speed, dt);
          } else {
            h.dir = Math.atan2(target.y - h.y, target.x - h.x);
            h.burstTick -= dt;
            if (h.burstTick <= 0){
              h.burstTick = h.kind === 'mil' ? 0.095 : 0.085;
              h.burstLeft--;
              var spread = (Math.random() - 0.5) * (h.kind === 'mil' ? 0.11 : 0.14);
              var bDmg = h.kind === 'mil' ? 5 : 4;
              spawnShot(h.x, h.y, h.dir + spread, bDmg, 'human', false, h.kind);
              playGunshotSound(h.kind);
            }
          }
        } else if (d > fireRange || !canSee){
          if (h.holdX !== undefined){
            var hDist = Math.sqrt((h.x - h.holdX) * (h.x - h.holdX) + (h.y - h.holdY) * (h.y - h.holdY));
            if (hDist < (h.holdR || 115) && d < 320) moveEntity(h, target.x, target.y, h.speed, dt);
            else if (hDist > 22) moveEntity(h, h.holdX, h.holdY, h.speed * 0.75, dt);
            else h.dir = Math.atan2(target.y - h.y, target.x - h.x);
          } else {
            moveEntity(h, target.x, target.y, h.speed, dt);
          }
        } else {
          h.dir = Math.atan2(target.y - h.y, target.x - h.x);
          h.shotCd -= dt;
          if (h.shotCd <= 0){
            if (h.kind === 'police'){
              h.shotCd = 0.50;
              spawnShot(h.x, h.y, h.dir, 3, 'human', false, 'police');
              playGunshotSound('police');
            } else if (h.kind === 'swat'){
              h.shotCd = 1.45;
              h.burstLeft = 5;
              h.burstTick = 0;
            } else {
              h.shotCd = 1.35;
              h.burstLeft = 5; /* Aaron 2026-12-23: soldier burst 6->5, dmg stays 5 */
              h.burstTick = 0;
            }
          }
        }
      } else {
        h.burstLeft = 0;
        if (h.holdX !== undefined){
          var hdBack = Math.sqrt((h.x - h.holdX) * (h.x - h.holdX) + (h.y - h.holdY) * (h.y - h.holdY));
          if (hdBack > 14) moveEntity(h, h.holdX, h.holdY, h.speed * 0.75, dt);
        } else {
          h.wt -= dt; if (h.wt <= 0){ h.wt = 2 + Math.random()*2; h.dir = Math.random()*Math.PI*2; }
          moveEntity(h, h.x + Math.cos(h.dir)*50, h.y + Math.sin(h.dir)*50, h.speed * .45, dt);
        }
      }
    }
    h.meleeCd -= dt;
  }
}
function damageZombie(z, dmg){
  z.hp -= dmg;
  if (z.hp <= 0){ burst(z.x, z.y, 0x3f7a3a, 10); removeMesh(z); S.zombies.splice(S.zombies.indexOf(z), 1); }
}
var _sepOut = { x: 0, y: 0, mag: 0 };
function zombieSeparation(z, idx){
  var sx = 0, sy = 0;
  if (_zGridValid && _zGrid){
    var cx = Math.max(0, Math.min(_eGridCols - 1, (z.x / _eGridCell) | 0));
    var cy = Math.max(0, Math.min(_eGridRows - 1, (z.y / _eGridCell) | 0));
    var y0 = Math.max(0, cy - 1), y1 = Math.min(_eGridRows - 1, cy + 1);
    var x0 = Math.max(0, cx - 1), x1 = Math.min(_eGridCols - 1, cx + 1);
    for (var gy = y0; gy <= y1; gy++){
      for (var gx = x0; gx <= x1; gx++){
        var cell = _zGrid[gy * _eGridCols + gx];
        for (var k = 0; k < cell.length; k++){
          var o = cell[k];
          if (o === z) continue;
          var dx = z.x - o.x, dy = z.y - o.y;
          var sepDist = (z.r + o.r) * 1.25 + 8;
          var d2 = dx * dx + dy * dy;
          if (d2 >= sepDist * sepDist) continue;
          if (d2 < 0.01){
            var ang = ((idx * 2.39996) + (k * 1.047)) % (Math.PI * 2);
            sx += Math.cos(ang); sy += Math.sin(ang);
          } else {
            var d = Math.sqrt(d2);
            var w = (sepDist - d) / sepDist;
            sx += (dx / d) * w;
            sy += (dy / d) * w;
          }
        }
      }
    }
  } else {
    var len = S.zombies.length;
    for (var j = 0; j < len; j++){
      if (j === idx) continue;
      var o2 = S.zombies[j];
      var dx2 = z.x - o2.x, dy2 = z.y - o2.y;
      var sepDist2 = (z.r + o2.r) * 1.25 + 8;
      var d22 = dx2 * dx2 + dy2 * dy2;
      if (d22 >= sepDist2 * sepDist2) continue;
      if (d22 < 0.01){
        var ang2 = ((idx * 2.39996) + (j * 1.047)) % (Math.PI * 2);
        sx += Math.cos(ang2); sy += Math.sin(ang2);
      } else {
        var d2s = Math.sqrt(d22);
        var w2 = (sepDist2 - d2s) / sepDist2;
        sx += (dx2 / d2s) * w2;
        sy += (dy2 / d2s) * w2;
      }
    }
  }
  var mag = Math.sqrt(sx * sx + sy * sy);
  if (mag > 1){ sx /= mag; sy /= mag; mag = 1; }
  _sepOut.x = sx; _sepOut.y = sy; _sepOut.mag = mag;
  return _sepOut;
}
function findGrenadeTarget(ox, oy, minR, maxR){
  if (!S) return null;
  var best = null, bestScore = -1, bestD2 = 1e18;
  var minR2 = minR * minR, maxR2 = maxR * maxR, r96_2 = 96 * 96;
  for (var i = 0; i < S.humans.length; i++){
    var h = S.humans[i];
    var dx = h.x - ox, dy = h.y - oy, d2 = dx * dx + dy * dy;
    if (d2 < minR2 || d2 > maxR2) continue;
    var cnt = 0;
    if (_hGridValid && _hGrid){
      var hcx = Math.max(0, Math.min(_eGridCols - 1, (h.x / _eGridCell) | 0));
      var hcy = Math.max(0, Math.min(_eGridRows - 1, (h.y / _eGridCell) | 0));
      var y0 = Math.max(0, hcy - 1), y1 = Math.min(_eGridRows - 1, hcy + 1);
      var x0 = Math.max(0, hcx - 1), x1 = Math.min(_eGridCols - 1, hcx + 1);
      for (var gy = y0; gy <= y1; gy++){
        for (var gx = x0; gx <= x1; gx++){
          var cell = _hGrid[gy * _eGridCols + gx];
          for (var jk = 0; jk < cell.length; jk++){
            var oh = cell[jk], odx = oh.x - h.x, ody = oh.y - h.y;
            if (odx * odx + ody * ody <= r96_2) cnt++;
          }
        }
      }
    } else {
      for (var j = 0; j < S.humans.length; j++){
        var o = S.humans[j];
        var odx2 = o.x - h.x, ody2 = o.y - h.y;
        if (odx2 * odx2 + ody2 * ody2 <= r96_2) cnt++;
      }
    }
    if (cnt > bestScore || (cnt === bestScore && d2 < bestD2)){
      bestScore = cnt; bestD2 = d2; best = { x: h.x, y: h.y };
    }
  }
  if (best) return best;
  for (var vi = 0; vi < (S.vehicles || []).length; vi++){
    var v = S.vehicles[vi];
    if (v.crewCount !== undefined && v.crewCount <= 0) continue;
    var vdx = v.x - ox, vdy = v.y - oy, vd2 = vdx * vdx + vdy * vdy;
    if (vd2 >= minR2 && vd2 <= maxR2 && vd2 < bestD2){ bestD2 = vd2; best = { x: v.x, y: v.y }; }
  }
  if (best) return best;
  for (var ti = 0; ti < (S.traffic || []).length; ti++){
    var tc = S.traffic[ti];
    if (tc.driverGone || (tc.state !== 'drive' && tc.state !== 'abandoning')) continue;
    var tdx = tc.x - ox, tdy = tc.y - oy, td2 = tdx * tdx + tdy * tdy;
    if (td2 >= minR2 && td2 <= maxR2 && td2 < bestD2){ bestD2 = td2; best = { x: tc.x, y: tc.y }; }
  }
  return best;
}
var _grenadeShared = null;
function getGrenadeShared(){
  if (_grenadeShared) return _grenadeShared;
  _grenadeShared = {
    ballGeo: new THREE.SphereGeometry(0.42, 10, 8),
    ringGeo: new THREE.RingGeometry(GRENADE_RADIUS * SCALE * 0.88, GRENADE_RADIUS * SCALE, 32),
    detRingGeo: new THREE.RingGeometry(GRENADE_RADIUS * SCALE * 0.90, GRENADE_RADIUS * SCALE, 36),
    detFillGeo: new THREE.CircleGeometry(GRENADE_RADIUS * SCALE * 0.90, 32),
    gasDiscGeo: new THREE.CircleGeometry(GRENADE_RADIUS * SCALE, 28),
    gasRingGeo: new THREE.RingGeometry(GRENADE_RADIUS * SCALE * 0.90, GRENADE_RADIUS * SCALE, 32),
    gasPuffGeo: new THREE.SphereGeometry(1, 7, 5)
  };
  return _grenadeShared;
}
function launchGrenade(ox, oy, tx, ty, byPlayer){
  if (!S || !S.grenades) return;
  var gs = getGrenadeShared();
  var gm = new THREE.Mesh(gs.ballGeo,
    new THREE.MeshBasicMaterial({ color: 0xa8ff6b }));
  gm.position.set(to3X(ox), 1.4, to3Z(oy));
  scene.add(gm);
  var ring = new THREE.Mesh(gs.ringGeo,
    new THREE.MeshBasicMaterial({ color: 0xa8ff6b, transparent: true, opacity: .65, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(to3X(tx), 0.12, to3Z(ty));
  ring.renderOrder = 3;
  scene.add(ring);
  S.grenades.push({ x: ox, y: oy, tx: tx, ty: ty, t: 0, dur: .85, byPlayer: !!byPlayer, mesh: gm, ring: ring });
  playGrenadeLaunchSound();
}
var MAX_GAS_PUFFS = 28;
function spawnGasCloud(x, y, byPlayer){
  if (!S) return;
  if (!S.gasClouds) S.gasClouds = [];
  var gs = getGrenadeShared();
  var grp = new THREE.Group();
  grp.position.set(to3X(x), 0, to3Z(y));
  scene.add(grp);
  var mats = [];
  var discMat = new THREE.MeshBasicMaterial({ color: 0x7dff66, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false });
  mats.push(discMat);
  var disc = new THREE.Mesh(gs.gasDiscGeo, discMat);
  disc.rotation.x = -Math.PI / 2; disc.position.y = 0.09; disc.renderOrder = 3;
  grp.add(disc);
  var ringMat = new THREE.MeshBasicMaterial({ color: 0xa8ff6b, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false });
  mats.push(ringMat);
  var ring = new THREE.Mesh(gs.gasRingGeo, ringMat);
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.11; ring.renderOrder = 3;
  grp.add(ring);
  var puffs = [];
  var activePuffs = 0;
  for (var gi = 0; gi < S.gasClouds.length; gi++) activePuffs += S.gasClouds[gi].puffs.length;
  var puffCount = Math.min(6, Math.max(2, MAX_GAS_PUFFS - activePuffs));
  var puffRadius = GRENADE_RADIUS * SCALE * 0.56;
  for (var i = 0; i < puffCount; i++){
    var ang = (i / puffCount) * Math.PI * 2 + Math.random() * 0.35;
    var rad = (i === 0) ? 0.15 : puffRadius * (0.45 + (i % 2) * 0.45);
    var pmat = new THREE.MeshBasicMaterial({ color: i % 2 ? 0x8ee63f : 0x57e389, transparent: true, opacity: 0.46, depthWrite: false });
    mats.push(pmat);
    var pm = new THREE.Mesh(gs.gasPuffGeo, pmat);
    var bx = Math.cos(ang) * rad, bz = Math.sin(ang) * rad;
    var baseScale = 1.15 + (i % 3) * 0.28;
    pm.position.set(bx, 0.72 + (i % 2) * 0.25, bz);
    pm.scale.set(baseScale, baseScale * 0.72, baseScale);
    pm.renderOrder = 4;
    grp.add(pm);
    puffs.push({ mesh: pm, mat: pmat, bx: bx, bz: bz, by: pm.position.y, ang: ang, baseScale: baseScale, phase: i * 1.15 });
  }
  S.gasClouds.push({
    x: x, y: y, r: GRENADE_RADIUS, t: 0, dur: GAS_CLOUD_DUR, byPlayer: !!byPlayer,
    mesh: grp, discMat: discMat, ringMat: ringMat, puffs: puffs, mats: mats
  });
}
function updateGasClouds(dt){
  if (!S || !S.gasClouds || !S.gasClouds.length) return;
  for (var i = S.gasClouds.length - 1; i >= 0; i--){
    var gc = S.gasClouds[i];
    gc.t += dt;
    var k = Math.min(1, gc.t / gc.dur);
    var r = gc.r || GRENADE_RADIUS;
    var r2 = r * r;
    /* Infect any human standing in or walking into the gas zone */
    for (var hi = S.humans.length - 1; hi >= 0; hi--){
      var h = S.humans[hi];
      var dx = h.x - gc.x, dy = h.y - gc.y;
      if (dx * dx + dy * dy <= r2) infectHuman(h, gc.byPlayer, true);
    }
    /* Infect any occupied traffic driver entering or inside the gas zone */
    for (var ti = S.traffic.length - 1; ti >= 0; ti--){
      var tc = S.traffic[ti];
      if (tc.driverGone || (tc.state !== 'drive' && tc.state !== 'abandoning')) continue;
      var tr = r + (tc.r || 26), tdx = tc.x - gc.x, tdy = tc.y - gc.y;
      if (tdx * tdx + tdy * tdy <= tr * tr) infectDriver(tc, gc.byPlayer);
    }
    /* Infect any occupied response vehicle entering or inside the gas zone */
    var rvehs = S.vehicles.slice();
    for (var vi = 0; vi < rvehs.length; vi++){
      var rv = rvehs[vi];
      var vr = r + rv.r, rdx = rv.x - gc.x, rdy = rv.y - gc.y;
      if (rdx * rdx + rdy * rdy <= vr * vr && (rv.crewCount === undefined || rv.crewCount > 0)){
        infectVehicleCrew(rv, gc.byPlayer);
      }
    }
    /* Animate & fade the toxic gas cloud */
    var fade = k < 0.72 ? 1 : Math.max(0, 1 - (k - 0.72) / 0.28);
    if (gc.discMat) gc.discMat.opacity = 0.28 * fade;
    if (gc.ringMat) gc.ringMat.opacity = (0.65 + 0.15 * Math.sin(gc.t * 4.5)) * fade;
    for (var pi = 0; pi < gc.puffs.length; pi++){
      var pf = gc.puffs[pi];
      var swirl = pf.ang + gc.t * 0.45;
      var sc = pf.baseScale * (0.95 + 0.18 * Math.sin(gc.t * 2.2 + pf.phase) + k * 0.25);
      pf.mesh.position.set(
        pf.bx + Math.cos(swirl) * 0.35,
        pf.by + Math.sin(gc.t * 2.0 + pf.phase) * 0.14 + k * 0.25,
        pf.bz + Math.sin(swirl) * 0.35
      );
      pf.mesh.scale.set(sc, sc * 0.72, sc);
      pf.mat.opacity = 0.44 * fade;
    }
    if (k >= 1){
      if (gc.mesh) scene.remove(gc.mesh);
      if (gc.mats) for (var mi = 0; mi < gc.mats.length; mi++) gc.mats[mi].dispose();
      S.gasClouds.splice(i, 1);
    }
  }
}
function isArmedHuman(h){
  return !!(h && (h.kind === 'police' || h.kind === 'swat' || h.kind === 'mil'));
}
function killHuman(h){
  if (!S || !h) return;
  var idx = S.humans.indexOf(h);
  if (idx < 0) return;
  var hx = h.x, hy = h.y;
  if (h.pgSlot) detachPlaygroundKid(h);
  S.humans.splice(idx, 1);
  removeMesh(h);
  S.killedByBrute = (S.killedByBrute || 0) + 1;
  burst(hx, hy, 0xff5a4e, 14);
  playHumanKilledSound();
  updateHUD();
}
function attackArmedHuman(h, z, hitPoints, elite){
  if (!h || !z) return false;
  h.infHits = (h.infHits || 0) + hitPoints;
  h.attacksTaken = (h.attacksTaken || 0) + 1;
  if (z.cls === 'standard') h.stdHits = (h.stdHits || 0) + 1;
  else if (z.cls === 'runner') h.runnerHits = (h.runnerHits || 0) + 1;
  else if (z.cls === 'infector') h.infTouchHits = (h.infTouchHits || 0) + 1;
  z.attacksLanded = (z.attacksLanded || 0) + 1;
  burst(h.x, h.y, 0x7dff9e, 5);
  if (h.infHits >= 4){
    panicNearby(h.x, h.y, 190, 3);
    infectHuman(h, false, elite);
    return true;
  }
  return false;
}
function chooseMutatorClass(z){
  var bestSoldierD = 1e9, bestPoliceD = 1e9, bestCivD = 1e9, i, d;
  for (i = 0; i < S.humans.length; i++){
    var h = S.humans[i];
    d = dist(z, h);
    if (h.kind === 'mil'){ if (d < bestSoldierD) bestSoldierD = d; }
    else if (h.kind === 'police' || h.kind === 'swat'){ if (d < bestPoliceD) bestPoliceD = d; }
    else if (h.kind === 'civ'){ if (d < bestCivD) bestCivD = d; }
  }
  for (i = 0; i < (S.vehicles || []).length; i++){
    var v = S.vehicles[i];
    d = dist(z, v);
    if (v.kind === 'jeep'){ if (d < bestSoldierD) bestSoldierD = d; }
    else if (v.kind === 'squad' || v.kind === 'swatvan'){ if (d < bestPoliceD) bestPoliceD = d; }
  }
  if (bestSoldierD <= 260) return 'brutal';
  if (bestPoliceD <= 240 && bestPoliceD <= bestSoldierD) return 'runner';
  if (bestCivD <= 320 && bestCivD < bestPoliceD && bestCivD < bestSoldierD) return 'infector';
  if (bestSoldierD <= bestPoliceD && bestSoldierD <= bestCivD && bestSoldierD < 1e9) return 'brutal';
  if (bestPoliceD <= bestCivD && bestPoliceD < 1e9) return 'runner';
  return 'infector';
}
var _aiTick = 0;
function _vehHasCrewFilter(v){ return v.crewCount === undefined || v.crewCount > 0; }
function _trafficHasDriverFilter(tc){ return !tc.driverGone && (tc.state === 'drive' || tc.state === 'abandoning'); }
function _nearestOtherStdZombie(z){
  var best = null, bd2 = 1e24, zx = z.x, zy = z.y;
  for (var i = 0; i < S.zombies.length; i++){
    var oz = S.zombies[i];
    if (oz === z || oz.cls !== 'standard') continue;
    var dx = zx - oz.x, dy = zy - oz.y, d2 = dx * dx + dy * dy;
    if (d2 < bd2){ bd2 = d2; best = oz; }
  }
  return best;
}
function updateZombies(dt){
  _aiTick++;
  var p = S.player, zLen = S.zombies.length, staggerEnabled = zLen >= 30;
  var distSqLim = 480 * 480, nearTgtSqLim = 140 * 140;
  for (var i = zLen - 1; i >= 0; i--){
    var z = S.zombies[i];
    if (z._aiPhase === undefined) z._aiPhase = (i & 1);
    if (z.shudderT > 0) z.shudderT = Math.max(0, z.shudderT - dt);
    if (z.atkCd > 0) z.atkCd -= dt;
    if (z.vehInfectCd > 0) z.vehInfectCd -= dt;
    if (z.cls === 'standard'){
      if (z.lungeCd > 0) z.lungeCd -= dt;
      if (z.lungeT > 0) z.lungeT -= dt;
    }
    if (z.cls === 'infector'){
      if (z.throwAnimT > 0) z.throwAnimT -= dt;
      if (z.lungeAnimT > 0) z.lungeAnimT -= dt;
      z.grenadeCd -= dt;
    }
    if (z.cls === 'mutator') z.mutateCd = Math.max(0, (z.mutateCd || 0) - dt);
    if (z.cls === 'brutal') z.smashCd -= dt;

    var pdx0 = z.x - p.x, pdy0 = z.y - p.y;
    var isActiveSpecial = (z.cls === 'brutal' && z.smashAnimT > 0) ||
      (z.cls === 'mutator' && z.mutateAnimT > 0) ||
      (z.cls === 'runner' && z.leapT > 0) ||
      (z.cls === 'standard' && z.lungeT > 0);
    var isDistant = staggerEnabled && !isActiveSpecial && (pdx0 * pdx0 + pdy0 * pdy0 > distSqLim) && (!z._lastTgtD2 || z._lastTgtD2 > nearTgtSqLim);
    if (isDistant && ((z._aiPhase + _aiTick) & 1) !== 0){
      if (z.chasing) z.walk += dt * 9;
      continue;
    }
    var effDt = isDistant ? Math.min(0.066, dt * 2) : dt;

    if (z.cls === 'mutator'){
      z.walking = false;
      var mSep = zombieSeparation(z, i);
      if (z.mutateAnimT > 0){
        var mt = z.mutateTarget;
        var mtIdx = mt ? S.zombies.indexOf(mt) : -1;
        if (!mt || mtIdx < 0 || mt.cls !== 'standard'){
          z.mutateAnimT = 0; z.mutateTarget = null; z.mutateMode = 'IDLE';
        } else {
          z.dir = Math.atan2(mt.y - z.y, mt.x - z.x);
          var md = dist(z, mt);
          if (md > 62){
            moveEntity(z, mt.x, mt.y, z.speed, effDt);
            z.dir = Math.atan2(mt.y - z.y, mt.x - z.x);
          }
          z.mutateAnimT -= dt;
          if (z.mutateAnimT <= 0){
            z.mutateAnimT = 0;
            var chosenCls = chooseMutatorClass(z);
            var mx = mt.x, my = mt.y;
            removeMesh(mt);
            var evolved = makeZombie(chosenCls, mx, my);
            clampWorld(evolved, evolved.r);
            attachMutateHighlight(evolved);
            evolved.shudderT = 0.55;
            S.zombies[mtIdx] = evolved;
            burst(mx, my, 0x39ff9e, 18);
            burst(mx, my, 0x00d9ff, 12);
            if (chosenCls === 'brutal') S.brutalsMade++;
            playMutateSound(chosenCls, true);
            z.mutateCd = 4.0;
            z.mutateTarget = null;
            z.mutateMode = 'IDLE';
          }
          z._lastTgtD2 = 0;
          continue;
        }
      }
      z.mutateMode = 'IDLE';
      var stdTarget = _nearestOtherStdZombie(z);
      if (stdTarget){
        var sd = dist(z, stdTarget);
        z._lastTgtD2 = sd * sd;
        var mutateRange = 54;
        if (sd <= mutateRange && z.mutateCd <= 0){
          var nextCls = chooseMutatorClass(z);
          z.mutateTarget = stdTarget;
          z.mutateTargetCls = nextCls;
          z.mutateMode = (nextCls === 'brutal') ? 'MUTATION_TWO_HAND' : ((S.t * 10 | 0) % 2 === 0 ? 'MUTATION_ONE_HAND' : 'MUTATION_TWO_HAND');
          z.mutateAnimT = 1.15;
          z.dir = Math.atan2(stdTarget.y - z.y, stdTarget.x - z.x);
          z.chasing = false;
          continue;
        } else if (sd > mutateRange){
          var mux = (stdTarget.x - z.x) / (sd || 1), muy = (stdTarget.y - z.y) / (sd || 1);
          var msx = mux + mSep.x * 0.85, msy = muy + mSep.y * 0.85;
          var mfwd = msx * mux + msy * muy;
          if (mfwd < 0.45){ msx += (0.45 - mfwd) * mux; msy += (0.45 - mfwd) * muy; }
          var msm = Math.sqrt(msx * msx + msy * msy) || 1;
          msx /= msm; msy /= msm;
          var mSteer = Math.max(sd, 70);
          moveEntity(z, z.x + msx * mSteer, z.y + msy * mSteer, z.speed, effDt);
          z.chasing = true; z.walking = true;
          continue;
        } else {
          z.dir = Math.atan2(stdTarget.y - z.y, stdTarget.x - z.x);
          z.chasing = false;
          if (sd < z.r + stdTarget.r + 6 && mSep.mag > 0.1){
            moveEntity(z, z.x + mSep.x * 28, z.y + mSep.y * 28, z.speed * 0.4, effDt);
            z.walking = true;
          }
          continue;
        }
      } else {
        z._lastTgtD2 = 1e9;
        z.chasing = false;
        var mpdp = dist(z, p);
        if (mpdp > 140){
          var mpux = (p.x - z.x) / (mpdp || 1), mpuy = (p.y - z.y) / (mpdp || 1);
          var mpsx = mpux + mSep.x * 0.85, mpsy = mpuy + mSep.y * 0.85;
          moveEntity(z, z.x + mpsx * mpdp, z.y + mpsy * mpdp, z.speed, effDt);
          z.walking = true;
        } else if (mSep.mag > 0.05){
          moveEntity(z, z.x + mSep.x * 42, z.y + mSep.y * 42, z.speed * 0.55, effDt);
          z.walking = true;
        }
        continue;
      }
    }
    var target = null, isVehicle = false, isRoadblock = false, isTraffic = false;
    if (z.cls === 'brutal'){
      if (z.smashAnimT > 0){
        z.smashAnimT -= dt;
        if (z.smashPending && z.smashAnimT <= SMASH_IMPACT_AT){ z.smashPending = false; doBrutalSmash(z); }
        z._lastTgtD2 = 0;
        continue;
      }
      var bh = nearest(S.humans, z), bv = nearest(S.vehicles, z), brb = nearest(S.roadblocks || [], z), btc = nearest(S.traffic || [], z);
      var bhd = bh ? dist(z, bh) : 1e9;
      var bestVeh = null, bestVehD = 1e9, bestVehKind = '';
      if (bv){ var bvd = dist(z, bv); if (bvd < bestVehD){ bestVehD = bvd; bestVeh = bv; bestVehKind = 'veh'; } }
      if (brb){ var brbd = dist(z, brb); if (brbd < bestVehD){ bestVehD = brbd; bestVeh = brb; bestVehKind = 'rb'; } }
      if (btc){ var btcd = dist(z, btc); if (btcd < bestVehD){ bestVehD = btcd; bestVeh = btc; bestVehKind = 'traffic'; } }
      if (bestVeh && (!bh || bestVehD <= 175 || bhd > 190 || bestVehD < bhd * 1.25)){
        target = bestVeh; isVehicle = true;
        isRoadblock = (bestVehKind === 'rb');
        isTraffic = (bestVehKind === 'traffic');
      } else if (bh){
        target = bh;
      } else if (bestVeh){
        target = bestVeh; isVehicle = true;
        isRoadblock = (bestVehKind === 'rb');
        isTraffic = (bestVehKind === 'traffic');
      }
      if (z.smashCd <= 0){
        var anyone = false, si, sj, srk, stc, sLim;
        for (si = 0; si < S.humans.length && !anyone; si++){ sLim = z.smashRadius + S.humans[si].r; if (dist2(z, S.humans[si]) <= sLim * sLim) anyone = true; }
        if (!anyone) for (sj = 0; sj < S.vehicles.length && !anyone; sj++){ sLim = z.smashRadius + S.vehicles[sj].r; if (dist2(z, S.vehicles[sj]) <= sLim * sLim) anyone = true; }
        if (!anyone && S.roadblocks) for (srk = 0; srk < S.roadblocks.length && !anyone; srk++){ sLim = z.smashRadius + S.roadblocks[srk].r; if (dist2(z, S.roadblocks[srk]) <= sLim * sLim) anyone = true; }
        if (!anyone && S.traffic) for (stc = 0; stc < S.traffic.length && !anyone; stc++){ sLim = z.smashRadius + (S.traffic[stc].r || 26); if (dist2(z, S.traffic[stc]) <= sLim * sLim) anyone = true; }
        if (anyone){ startBrutalSmash(z); z._lastTgtD2 = 0; continue; }
      }
    } else if (z.cls === 'infector'){
      var ih = nearest(S.humans, z);
      var ivt = S.vehicles.length ? nearest(S.vehicles, z, _vehHasCrewFilter) : null;
      var itct = (S.traffic && S.traffic.length) ? nearest(S.traffic, z, _trafficHasDriverFilter) : null;
      var ihd = ih ? dist(z, ih) : 1e9;
      var ivd = ivt ? dist(z, ivt) : 1e9;
      var itcd = itct ? dist(z, itct) : 1e9;
      if (ivt && ivd <= itcd && (!ih || ivd <= ihd * 1.15)){
        target = ivt; isVehicle = true;
      } else if (itct && (!ih || itcd <= ihd * 1.15)){
        target = itct; isVehicle = true; isTraffic = true;
      } else {
        target = ih;
      }
    } else {
      target = nearest(S.humans, z);
      if (!target && S.vehicles.length){ target = nearest(S.vehicles, z, _vehHasCrewFilter); isVehicle = !!target; }
      if (!target && S.traffic && S.traffic.length){ target = nearest(S.traffic, z, _trafficHasDriverFilter); isVehicle = !!target; isTraffic = !!target; }
    }
    var sep = zombieSeparation(z, i);
    if (z.cls === 'infector'){
      if (z.grenadeCd <= 0){
        var gt = findGrenadeTarget(z.x, z.y, 0, 380);
        if (gt){
          z.grenadeCd = 3.0;
          z.throwAnimT = 0.55;
          launchGrenade(z.x, z.y, gt.x, gt.y, false);
        } else {
          z.grenadeCd = 0.35;
        }
      }
      /* Infector contact infects any occupied vehicle right next to it */
      if ((z.vehInfectCd || 0) <= 0){
        for (var iv = 0; iv < S.vehicles.length; iv++){
          var ivh = S.vehicles[iv];
          if ((ivh.crewCount === undefined || ivh.crewCount > 0) && dist(z, ivh) <= z.r + ivh.r + 14){
            z.vehInfectCd = 0.25; z.lungeAnimT = 0.35;
            infectVehicleCrew(ivh, false);
            break;
          }
        }
        if ((z.vehInfectCd || 0) <= 0 && S.traffic){
          for (var itc = 0; itc < S.traffic.length; itc++){
            var itcar = S.traffic[itc];
            if (!itcar.driverGone && (itcar.state === 'drive' || itcar.state === 'abandoning') && dist(z, itcar) <= z.r + (itcar.r || 26) + 14){
              z.vehInfectCd = 0.25; z.lungeAnimT = 0.35;
              infectDriver(itcar, false);
              break;
            }
          }
        }
      }
    }
    if (!target){
      z._lastTgtD2 = 1e9;
      z.chasing = false;
      var pdp = dist(z, p);
      if (pdp > 120){
        var pux = (p.x - z.x) / (pdp || 1), puy = (p.y - z.y) / (pdp || 1);
        var psx = pux + sep.x * 0.85, psy = puy + sep.y * 0.85;
        moveEntity(z, z.x + psx * pdp, z.y + psy * pdp, z.speed * .8, effDt);
      } else if (sep.mag > 0.05){
        moveEntity(z, z.x + sep.x * 42, z.y + sep.y * 42, z.speed * 0.55, effDt);
      }
      continue;
    }
    z.chasing = true;
    var tr = target.r || 26;
    var d = dist(z, target), reach = z.r + tr + 4;
    z._lastTgtD2 = d * d;
    if (z.cls === 'runner'){
      if (!isVehicle && target){
        if (z.chaseTarget === target) z.chaseT = Math.min(12, z.chaseT + effDt);
        else { z.chaseTarget = target; z.chaseT = 0; z.chaseMaxed = false; }
        if (z.chaseT >= 6 && !z.chaseMaxed){ z.chaseMaxed = true; }
      } else { z.chaseTarget = null; z.chaseT = 0; }
    }
    var sp = z.speed;
    if (z.cls === 'standard' && !isVehicle && target){
      sp = ZOMBIE_SPEEDS.standard.chase;
      if (d < 54 && d > reach && (z.lungeCd || 0) <= 0 && (z.lungeT || 0) <= 0){
        z.lungeT = 0.28;
        z.lungeCd = 2.2;
      }
      if (z.lungeT > 0) sp = ZOMBIE_SPEEDS.standard.lunge;
    }
    if (z.cls === 'runner' && z.chaseT > 0) sp = z.speed * (1 + Math.min(0.55, z.chaseT * 0.07));
    if (z.cls === 'brutal'){ if (d > 210) sp = ZOMBIE_SPEEDS.brutal.chaseFar; else if (d > 90) sp = ZOMBIE_SPEEDS.brutal.chaseMid; }
    if (z.cls === 'runner' && d < 130 && z.leapT <= 0){ z.leapT = .5; }
    if (z.leapT > 0){ z.leapT -= effDt; sp = ZOMBIE_SPEEDS.runner.leap; }
    var touchReach = isVehicle ? (z.r + tr + (z.cls === 'infector' ? 16 : 8)) : (z.r + tr + 8);
    if (d > touchReach){
      var ux = (target.x - z.x) / (d || 1), uy = (target.y - z.y) / (d || 1);
      var sx = ux + sep.x * 0.85, sy = uy + sep.y * 0.85;
      var fwd = sx * ux + sy * uy;
      if (fwd < 0.45){ sx += (0.45 - fwd) * ux; sy += (0.45 - fwd) * uy; }
      var sm = Math.sqrt(sx * sx + sy * sy) || 1;
      sx /= sm; sy /= sm;
      var steerDist = Math.max(d, 70);
      moveEntity(z, z.x + sx * steerDist, z.y + sy * steerDist, sp, effDt);
      d = dist(z, target);
      z._lastTgtD2 = d * d;
    } else if (isVehicle && sep.mag > 0.15){
      moveEntity(z, z.x + sep.x * 32, z.y + sep.y * 32, sp * 0.45, effDt);
      d = dist(z, target);
      z._lastTgtD2 = d * d;
    }
    if (!isVehicle){
      if (d <= touchReach){
        if (!isArmedHuman(target)){
          if (z.cls === 'standard'){
            panicNearby(target.x, target.y, 260, 3.5);
            infectHuman(target, false, false);
          } else {
            if (z.cls === 'infector') z.lungeAnimT = 0.35;
            panicNearby(target.x, target.y, 260, 3.5);
            infectHuman(target, false, true);
          }
        } else if (z.atkCd <= 0){
          if (z.cls === 'brutal'){
            z.atkCd = 0.8;
            target.hp -= z.dmg;
            burst(target.x, target.y, 0xff5a4e, 6);
            if (target.hp <= 0) killHuman(target);
          } else if (z.cls === 'runner'){
            z.atkCd = 0.65;
            attackArmedHuman(target, z, 2, true);
          } else if (z.cls === 'infector'){
            z.atkCd = 0.75;
            z.lungeAnimT = 0.35;
            attackArmedHuman(target, z, 1, true);
          } else {
            z.atkCd = 0.75;
            attackArmedHuman(target, z, 1, false);
          }
        }
      }
    } else if (d <= touchReach && z.cls !== 'brutal'){
      if (z.cls === 'infector'){
        if ((z.vehInfectCd || 0) <= 0){
          z.vehInfectCd = 0.25; z.lungeAnimT = 0.35;
          if (isTraffic) infectDriver(target, false);
          else infectVehicleCrew(target, false);
        }
      } else if (z.atkCd <= 0){
        z.atkCd = .8;
        target.hp = (target.hp !== undefined ? target.hp : 300) - z.dmg;
        burst(target.x, target.y, 0xffc857, 6);
        if (target.hp <= 0) wreckVehicleByBrute(target, isRoadblock, isTraffic);
      }
    }
  }
}
function _syncVehHeading(v){
  var vfa = v.moveDir !== undefined ? v.moveDir : (v.dir !== undefined ? v.dir : (v.angle || 0));
  v._ca = Math.cos(vfa); v._sa = Math.sin(vfa);
}
function _separateResponseVehicles(v){
  if (!S) return;
  if (S.vehicles){
    for (var vi = 0; vi < S.vehicles.length; vi++){
      var o = S.vehicles[vi];
      if (o === v) continue;
      var dx = v.x - o.x, dy = v.y - o.y;
      var minD = (v.r || 30) + (o.r || 30) + 10;
      var d2 = dx * dx + dy * dy;
      if (d2 < minD * minD){
        var d = Math.sqrt(d2) || 1;
        var push = (minD - d) * 0.55;
        v.x += (dx / d) * push; v.y += (dy / d) * push;
      }
    }
  }
  if (S.traffic){
    for (var ti = 0; ti < S.traffic.length; ti++){
      var tc = S.traffic[ti];
      var tdx = v.x - tc.x, tdy = v.y - tc.y;
      var tMinD = (v.r || 30) + (tc.r || 26) + 8;
      var td2 = tdx * tdx + tdy * tdy;
      if (td2 < tMinD * tMinD){
        var td = Math.sqrt(td2) || 1;
        var tPush = (tMinD - td) * 0.7;
        v.x += (tdx / td) * tPush; v.y += (tdy / td) * tPush;
      }
    }
  }
  clampWorld(v, v.r, true);
}
function _moveResponseVehicle(v, tx, ty, spd, dt){
  if ((v.unstuckT || 0) > 0){
    v.unstuckT -= dt;
    var ux = Math.cos(v.unstuckDir || 0), uy = Math.sin(v.unstuckDir || 0);
    moveEntity(v, v.x + ux * 140, v.y + uy * 140, spd * 0.9, dt);
    _separateResponseVehicles(v);
    return;
  }
  var ox = v.x, oy = v.y;
  moveEntity(v, tx, ty, spd, dt);
  _separateResponseVehicles(v);
  var moved = Math.hypot(v.x - ox, v.y - oy);
  if (moved < spd * dt * 0.22){
    v.stuckT = (v.stuckT || 0) + dt;
    if (v.stuckT >= 1.1){
      v.stuckT = 0; v.wpX = null;
      v.unstuckDir = (v.angle || 0) + (Math.random() < 0.5 ? 1.55 : -1.55);
      v.unstuckT = 0.65;
    }
  } else {
    v.stuckT = 0;
  }
}
function updateVehicles(dt){
  for (var i = S.vehicles.length - 1; i >= 0; i--){
    var v = S.vehicles[i];
    var st = VEH_STATS[v.kind] || VEH_STATS.squad;
    if (v.kind === 'swatvan' && v.parked){
      v.shooting = false;
      _syncVehHeading(v);
      continue;
    }
    var nz = nearest(S.zombies, v);
    var pd = dist(v, S.player);
    var zd = nz ? dist(v, nz) : 1e9;
    var t = (nz && zd < pd) ? nz : S.player;
    var d = Math.min(pd, zd);
    v.angle = Math.atan2(t.y - v.y, t.x - v.x);
    if (v.kind === 'squad'){
      v.shooting = false;
      v.moveDir = v.angle;
      if (v.deploying){
        v.deployT -= dt;
        if (v.deployT <= 0){ v.deploying = false; deployOfficers(v); }
        _syncVehHeading(v);
        continue;
      }
      if (d <= 155){
        v.deploying = true;
        v.deployT = 1.4;
        _syncVehHeading(v);
        continue;
      }
      _moveResponseVehicle(v, t.x, t.y, v.speed, dt);
      v.moveDir = v.dir !== undefined ? v.dir : v.angle;
      _syncVehHeading(v);
      continue;
    }
    if (v.kind === 'swatvan'){
      v.shooting = false;
      v.moveDir = v.angle;
      if (v.deploying){
        v.doorsOpen = true;
        v.deployT -= dt;
        if (v.deployT <= 0){ v.deploying = false; deploySwatVan(v); }
        _syncVehHeading(v);
        continue;
      }
      if (d <= 175){
        v.deploying = true;
        v.deployT = 1.4;
        v.doorsOpen = true;
        _syncVehHeading(v);
        continue;
      }
      _moveResponseVehicle(v, t.x, t.y, v.speed, dt);
      v.moveDir = v.dir !== undefined ? v.dir : v.angle;
      _syncVehHeading(v);
      continue;
    }
    if (v.crewCount !== undefined && v.crewCount <= 0){
      v.shooting = false;
      if (v.mesh && v.mesh.userData.gunner) v.mesh.userData.gunner.visible = false; if (v.mesh.userData.driverCrew) v.mesh.userData.driverCrew.visible = false;
      _syncVehHeading(v);
      continue;
    }
    var canSeeTgt = hasBuildingLOS(v.x, v.y, t.x, t.y);
    if (v.burstLeft > 0 && !canSeeTgt) v.burstLeft = 0;
    var inRange = d <= st.range && canSeeTgt;
    v.shooting = inRange || (v.burstLeft > 0);
    if (v.shooting){
      v.aimAngle = v.angle;
      if (v.burstLeft > 0){
        v.burstTick -= dt;
        if (v.burstTick <= 0){
          v.burstTick = 0.065;
          v.burstLeft--;
          var jspread = (Math.random() - 0.5) * 0.24;
          var mgX = v.x - Math.cos(v.moveDir || 0) * 14;
          var mgY = v.y - Math.sin(v.moveDir || 0) * 14;
          spawnShot(mgX, mgY, v.aimAngle + jspread, st.dmg, v.kind, st.big, 'mg');
          playGunshotSound('mg');
        }
      } else {
        v.shotCd -= dt;
        if (v.shotCd <= 0){
          v.shotCd = st.cd;
          v.burstLeft = v.kind === 'jeep' ? 6 : 10; /* Aaron 2026-12-23: jeep gunner burst 10->6 */
          v.burstTick = 0;
        }
      }
    } else {
      v.aimAngle = v.moveDir !== undefined ? v.moveDir : v.angle;
      if (d < 620 || S.threat >= 4 || v.convertedAtSevere){
        _moveResponseVehicle(v, t.x, t.y, v.speed, dt);
        v.moveDir = v.dir !== undefined ? v.dir : v.angle;
      } else {
        v.patrolT -= dt;
        if (v.patrolT <= 0){ v.patrolT = 3 + Math.random() * 2.5; v.patrolDir = Math.random() * Math.PI * 2; }
        _moveResponseVehicle(v, v.x + Math.cos(v.patrolDir) * 160, v.y + Math.sin(v.patrolDir) * 160, v.speed * 0.75, dt);
        v.moveDir = v.dir !== undefined ? v.dir : v.patrolDir;
      }
    }
    _syncVehHeading(v);
  }
}
function updateProjectiles(dt){
  for (var i = S.shots.length - 1; i >= 0; i--){
    var s = S.shots[i];
    var px0 = s.x, py0 = s.y;
    s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    var hit = s.life <= 0;
    if (!hit && !hasBuildingLOS(px0, py0, s.x, s.y)){
      burst(px0, py0, 0xd8cfc2, 2);
      hit = true;
    }
    if (!hit && dist(s, S.player) < S.player.r + 4){
      if (s.from === 'human') S.humanHits = (S.humanHits || 0) + 1;
      hurtPlayer(s.dmg, s.ox !== undefined ? s.ox : px0, s.oy !== undefined ? s.oy : py0);
      hit = true;
    }
    if (!hit){ for (var j = 0; j < S.zombies.length; j++){ if (dist(s, S.zombies[j]) < S.zombies[j].r + 4){ if (s.from === 'human') S.humanHits = (S.humanHits || 0) + 1; damageZombie(S.zombies[j], s.dmg); hit = true; break; } } }
    if (hit){ removeMesh(s); S.shots.splice(i, 1); }
    else if (s.mesh) s.mesh.position.set(to3X(s.x), 1.15, to3Z(s.y));
  }
  var gs = getGrenadeShared();
  for (var g = S.grenades.length - 1; g >= 0; g--){
    var gr = S.grenades[g]; gr.t += dt;
    var pr = Math.min(1, gr.t / gr.dur);
    if (gr.mesh) gr.mesh.position.set(
      to3X(gr.x + (gr.tx - gr.x) * pr),
      0.7 + Math.sin(pr * Math.PI) * 4.2,
      to3Z(gr.y + (gr.ty - gr.y) * pr));
    if (gr.t >= gr.dur){
      /* Detonation: splat + expanding ground ring + lingering toxic gas cloud */
      burst(gr.tx, gr.ty, 0xa8ff6b, 16);
      burst(gr.tx, gr.ty, 0x8ee63f, 10);
      playExplosionSound(false);
      var dring = new THREE.Mesh(gs.detRingGeo,
        new THREE.MeshBasicMaterial({ color: 0x8ee63f, transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false }));
      dring.rotation.x = -Math.PI/2; dring.position.set(to3X(gr.tx), 0.13, to3Z(gr.ty)); dring.renderOrder = 3; scene.add(dring);
      var dfill = new THREE.Mesh(gs.detFillGeo,
        new THREE.MeshBasicMaterial({ color: 0x8ee63f, transparent: true, opacity: .24, side: THREE.DoubleSide, depthWrite: false }));
      dfill.rotation.x = -Math.PI/2; dfill.position.set(to3X(gr.tx), 0.11, to3Z(gr.ty)); dfill.renderOrder = 3; scene.add(dfill);
      S.smashes.push({ x: gr.tx, y: gr.ty, t: 0, dur: .55, mesh: dring, fill: dfill });
      var byPl = !!gr.byPlayer;
      var victims = S.humans.slice();
      for (var k = 0; k < victims.length; k++){
        var vdx = victims[k].x - gr.tx, vdy = victims[k].y - gr.ty;
        if (Math.sqrt(vdx * vdx + vdy * vdy) <= GRENADE_RADIUS) infectHuman(victims[k], byPl, true);
      }
      var tcars = S.traffic.slice();
      for (var tk = 0; tk < tcars.length; tk++){
        var tc = tcars[tk];
        if (tc.driverGone || (tc.state !== 'drive' && tc.state !== 'abandoning')) continue;
        var tdx = tc.x - gr.tx, tdy = tc.y - gr.ty;
        if (Math.sqrt(tdx * tdx + tdy * tdy) <= GRENADE_RADIUS + (tc.r || 26)) infectDriver(tc, byPl);
      }
      var rvehs = S.vehicles.slice();
      for (var rk = 0; rk < rvehs.length; rk++){
        var rv = rvehs[rk];
        var rdx = rv.x - gr.tx, rdy = rv.y - gr.ty;
        if (Math.sqrt(rdx * rdx + rdy * rdy) <= GRENADE_RADIUS + rv.r && (rv.crewCount === undefined || rv.crewCount > 0)){
          infectVehicleCrew(rv, byPl);
        }
      }
      spawnGasCloud(gr.tx, gr.ty, byPl);
      if (gr.mesh){ scene.remove(gr.mesh); if (gr.mesh.material) gr.mesh.material.dispose(); gr.mesh = null; }
      if (gr.ring){ scene.remove(gr.ring); if (gr.ring.material) gr.ring.material.dispose(); }
      S.grenades.splice(g, 1);
    }
  }
}
function hurtPlayer(dmg, fromX, fromY){
  var p = S.player;
  p.hp -= dmg; burst(p.x, p.y, 0xff5a4e, 4); updateHUD();
  if (fromX !== undefined && fromY !== undefined && !S.demo){
    S.dmgDirX = fromX; S.dmgDirY = fromY; S.dmgDirT = 0.72;
  }
  if (p.hp <= 0 && !S.over){
    if (S.demo){
      p.hp = 0;
      triggerDemoRestart();
    } else {
      gameOver(false);
    }
  }
}
function gameOver(won){
  if (S && S.demo){ triggerDemoRestart(); return; }
  S.over = true; S.running = false;
  stopAmbientBed();
  if (won) playWinSound(); else playLoseSound();
  document.getElementById('overTitle').innerHTML = won ? 'ZONE 2 <em style="color:var(--green)">TAKEN</em>' : 'YOU <em>FELL</em>';
  document.getElementById('overText').textContent = won
    ? 'Your horde owns the residential neighborhood. The infection wins — this time.'
    : 'The main character went down, and the horde scattered. Infect civilians first, mutate early, and let your army do the fighting.';
  document.getElementById('finalInf').textContent = S.infected;
  document.getElementById('finalBio').textContent = S.bioEarned;
  document.getElementById('finalBrutal').textContent = S.brutalsMade;
  var m = Math.floor(S.t / 60), s = Math.floor(S.t % 60);
  document.getElementById('finalTime').textContent = m + ':' + (s < 10 ? '0' : '') + s;
  document.getElementById('overOverlay').classList.remove('hidden');
}

/* ============================================================
   ATTRACT / DEMO MODE (runs behind the main menu)
   - AI casually pilots Patient Zero: infects civilians, kites
     armed threats when hurt, throws occasional grenades, and
     mutates all special zombie classes so the full game shows.
   - Camera randomly switches focus between player, civilians,
     standard zombies, Infector, Runner, Mutator, Brute, police,
     and military soldiers, dwelling ~4-5.5s on each subject.
   ============================================================ */
var demoAI = {
  target: null, targetKind: '', retargetT: 0, pauseT: 0,
  mutDelay: 0, grenadeDelay: 0.8, stuckT: 0, lastX: 0, lastY: 0, checkT: 0
};
var demoCam = {
  target: null, kind: 'player', dwellLeft: 3.6, lastKind: '',
  holdX: 0, holdY: 0, lostT: 0, snap: false,
  fadePhase: 'idle', fadeT: 0, fadeAlpha: 0
};
var _demoFadeEl = null;
function setDemoFadeAlpha(a){
  if (!_demoFadeEl) _demoFadeEl = document.getElementById('demoFade');
  if (_demoFadeEl){
    var clamped = Math.max(0, Math.min(1, a));
    _demoFadeEl.style.opacity = clamped > 0.002 ? clamped.toFixed(3) : '0';
  }
}
function resetDemoControllers(active){
  demoAI.target = null; demoAI.targetKind = ''; demoAI.retargetT = 0;
  demoAI.pauseT = active ? 0.8 : 0; demoAI.mutDelay = 0.6; demoAI.grenadeDelay = 1.2;
  demoAI.stuckT = 0; demoAI.checkT = 0;
  demoAI.lastX = S ? S.player.x : 0; demoAI.lastY = S ? S.player.y : 0;
  demoCam.target = active && S ? S.player : null;
  demoCam.kind = 'player';
  demoCam.dwellLeft = 3.6;
  demoCam.lastKind = '';
  demoCam.holdX = S ? S.player.x : 0;
  demoCam.holdY = S ? S.player.y : 0;
  demoCam.lostT = 0;
  demoCam.snap = false;
  demoCam.fadePhase = 'idle';
  demoCam.fadeT = 0;
  demoCam.fadeAlpha = 0;
  setDemoFadeAlpha(0);
}
function triggerDemoRestart(){
  if (!S || !S.demo || S.demoEnding) return;
  S.demoEnding = true;
  S.demoRestartT = 1.4;
}
function _isDemoTargetAlive(ent, kind){
  if (!S || !ent) return false;
  if (kind === 'player') return !S.demoEnding && S.player && S.player.hp > 0;
  if (kind === 'civ' || kind === 'police' || kind === 'mil') return S.humans.indexOf(ent) >= 0;
  return S.zombies.indexOf(ent) >= 0;
}
function _pickFromCategory(list, cat){
  if (!list || !list.length) return null;
  var active = [];
  for (var i = 0; i < list.length; i++){
    var it = list[i];
    if (cat === 'civ' && (it.panicT > 0 || it.crossing)) active.push(it);
    else if ((cat === 'police' || cat === 'mil') && (it.burstLeft > 0 || S.outbreakStarted)) active.push(it);
    else if (cat === 'standard' && it.chasing) active.push(it);
  }
  if (active.length && Math.random() < 0.72) return active[Math.floor(Math.random() * active.length)];
  return list[Math.floor(Math.random() * list.length)];
}
function pickDemoCamSubject(forceSnap){
  if (!S) return;
  var pools = [];
  if (!S.demoEnding && S.player && S.player.hp > 0) pools.push({ cat: 'player', list: [S.player] });
  var civs = [], pols = [], mils = [], stds = [], infs = [], runs = [], muts = [], bruts = [];
  var i, h, z;
  for (i = 0; i < S.humans.length; i++){
    h = S.humans[i];
    if (h.kind === 'civ') civs.push(h);
    else if (h.kind === 'police' || h.kind === 'swat') pols.push(h);
    else if (h.kind === 'mil') mils.push(h);
  }
  for (i = 0; i < S.zombies.length; i++){
    z = S.zombies[i];
    if (z.cls === 'standard') stds.push(z);
    else if (z.cls === 'infector') infs.push(z);
    else if (z.cls === 'runner') runs.push(z);
    else if (z.cls === 'mutator') muts.push(z);
    else if (z.cls === 'brutal') bruts.push(z);
  }
  if (civs.length) pools.push({ cat: 'civ', list: civs });
  if (stds.length) pools.push({ cat: 'standard', list: stds });
  if (infs.length) pools.push({ cat: 'infector', list: infs });
  if (runs.length) pools.push({ cat: 'runner', list: runs });
  if (muts.length) pools.push({ cat: 'mutator', list: muts });
  if (bruts.length) pools.push({ cat: 'brutal', list: bruts });
  if (pols.length) pools.push({ cat: 'police', list: pols });
  if (mils.length) pools.push({ cat: 'mil', list: mils });
  if (!pools.length) return;
  var choices = pools;
  if (pools.length > 1){
    var filtered = pools.filter(function(p){ return p.cat !== demoCam.kind; });
    if (filtered.length) choices = filtered;
  }
  var pick = choices[Math.floor(Math.random() * choices.length)];
  var chosen = _pickFromCategory(pick.list, pick.cat);
  if (!chosen) return;
  var oldX = demoCam.holdX, oldY = demoCam.holdY;
  demoCam.lastKind = demoCam.kind;
  demoCam.kind = pick.cat;
  demoCam.target = chosen;
  demoCam.holdX = chosen.x;
  demoCam.holdY = chosen.y;
  demoCam.dwellLeft = 3.8 + Math.random() * 1.9;
  demoCam.lostT = 0;
  var jdx = to3X(chosen.x) - to3X(oldX), jdz = to3Z(chosen.y) - to3Z(oldY);
  if (forceSnap || jdx * jdx + jdz * jdz > 32 * 32) demoCam.snap = true;
}
function updateDemoCamera(dt){
  if (!S || !S.demo) return;
  var FADE_OUT = 0.24, FADE_IN = 0.26;
  if (demoCam.fadePhase === 'out'){
    demoCam.fadeT += dt;
    var kOut = Math.min(1, demoCam.fadeT / FADE_OUT);
    demoCam.fadeAlpha = kOut * kOut * (3 - 2 * kOut);
    if (demoCam.fadeT >= FADE_OUT){
      pickDemoCamSubject(true);
      demoCam.fadePhase = 'in';
      demoCam.fadeT = 0;
      demoCam.fadeAlpha = 1;
    }
    setDemoFadeAlpha(demoCam.fadeAlpha);
    return;
  }
  if (demoCam.fadePhase === 'in'){
    if (_isDemoTargetAlive(demoCam.target, demoCam.kind)){
      demoCam.holdX = demoCam.target.x;
      demoCam.holdY = demoCam.target.y;
    }
    demoCam.fadeT += dt;
    var kIn = Math.min(1, demoCam.fadeT / FADE_IN);
    demoCam.fadeAlpha = 1 - kIn * kIn * (3 - 2 * kIn);
    if (demoCam.fadeT >= FADE_IN){
      demoCam.fadePhase = 'idle';
      demoCam.fadeT = 0;
      demoCam.fadeAlpha = 0;
    }
    setDemoFadeAlpha(demoCam.fadeAlpha);
    return;
  }
  var alive = _isDemoTargetAlive(demoCam.target, demoCam.kind);
  if (alive){
    demoCam.holdX = demoCam.target.x;
    demoCam.holdY = demoCam.target.y;
    demoCam.dwellLeft -= dt;
    if (demoCam.dwellLeft <= 0){
      demoCam.fadePhase = 'out';
      demoCam.fadeT = 0;
    }
  } else {
    if (demoCam.lostT <= 0) demoCam.lostT = 0.75;
    demoCam.lostT -= dt;
    if (demoCam.lostT <= 0){
      demoCam.fadePhase = 'out';
      demoCam.fadeT = 0;
    }
  }
}
function getDemoCamFocus(){
  if (!S) return { x: 0, y: 0 };
  if (_isDemoTargetAlive(demoCam.target, demoCam.kind)) return demoCam.target;
  return { x: demoCam.holdX || S.player.x, y: demoCam.holdY || S.player.y };
}
function updateDemoAI(dt){
  if (!S || !S.demo || S.demoEnding) return;
  var p = S.player;
  if (p.hp <= 0) return;

  /* 1. Smart mutations: unlock Infector -> Runner -> Mutator -> Brute so all special types appear */
  var cnt = { standard: 0, infector: 0, runner: 0, mutator: 0, brutal: 0 };
  for (var zi = 0; zi < S.zombies.length; zi++){
    var zc = S.zombies[zi].cls;
    if (cnt[zc] !== undefined) cnt[zc]++;
  }
  if (cnt.standard > 0){
    var wantCls = null;
    if (cnt.infector === 0) wantCls = 'infector';
    else if (cnt.runner === 0) wantCls = 'runner';
    else if (cnt.mutator === 0) wantCls = 'mutator';
    else if (cnt.brutal === 0) wantCls = 'brutal';
    else if (S.biomass >= 65){
      var allCls = ['infector', 'runner', 'mutator', 'brutal'];
      wantCls = allCls[Math.floor(Math.random() * allCls.length)];
    }
    if (wantCls && S.biomass >= COSTS[wantCls]){
      demoAI.mutDelay -= dt;
      if (demoAI.mutDelay <= 0){
        tryMutate(wantCls, true);
        demoAI.mutDelay = 1.6 + Math.random() * 1.4;
      }
    }
  }

  /* 2. Occasional grenade throw once specials are rolling */
  var hasAllSpecials = cnt.infector > 0 && cnt.runner > 0 && cnt.mutator > 0 && cnt.brutal > 0;
  var minBioForGrenade = hasAllSpecials ? GRENADE_COST : (cnt.infector > 0 ? 32 : 999);
  if (p.grenadeCd <= 0 && S.biomass >= minBioForGrenade){
    demoAI.grenadeDelay -= dt;
    if (demoAI.grenadeDelay <= 0){
      var gx = p.x + Math.cos(p.dir) * GRENADE_THROW_DIST;
      var gy = p.y + Math.sin(p.dir) * GRENADE_THROW_DIST;
      var cluster = 0;
      for (var gi = 0; gi < S.humans.length; gi++){
        var gh = S.humans[gi];
        var gdx = gh.x - gx, gdy = gh.y - gy;
        if (gdx * gdx + gdy * gdy <= GRENADE_RADIUS * GRENADE_RADIUS) cluster++;
      }
      if (cluster >= 2){
        doGrenade(true);
        demoAI.grenadeDelay = 5.5 + Math.random() * 3.0;
      } else {
        demoAI.grenadeDelay = 1.2;
      }
    }
  }

  /* 3. Infect nearby target inside the green circle */
  if (p.infectCd <= 0){
    var canHit = false;
    for (var hi = 0; hi < S.humans.length && !canHit; hi++){
      if (dist(p, S.humans[hi]) <= INFECT_RANGE * 0.92 + S.humans[hi].r) canHit = true;
    }
    if (!canHit && S.traffic){
      for (var ci = 0; ci < S.traffic.length && !canHit; ci++){
        var tc = S.traffic[ci];
        if (!tc.driverGone && (tc.state === 'drive' || tc.state === 'abandoning') && dist(p, tc) <= INFECT_RANGE * 0.95 + (tc.r || 26)) canHit = true;
      }
    }
    if (!canHit && S.vehicles){
      for (var vi = 0; vi < S.vehicles.length && !canHit; vi++){
        var rv = S.vehicles[vi];
        if ((rv.crewCount === undefined || rv.crewCount > 0) && dist(p, rv) <= INFECT_RANGE * 0.95 + rv.r) canHit = true;
      }
    }
    if (canHit){
      doInfect(true);
      demoAI.pauseT = 0.35 + Math.random() * 0.45;
      demoAI.target = null;
      return;
    }
  }

  if (demoAI.pauseT > 0){
    demoAI.pauseT -= dt;
    return;
  }

  /* 4. Check armed danger nearby so Patient Zero kites smartly */
  var nearestThreat = null, nearestThreatD = 1e9;
  if (S.outbreakStarted){
    for (var ti = 0; ti < S.humans.length; ti++){
      var th = S.humans[ti];
      if (!isArmedHuman(th)) continue;
      var td = dist(p, th);
      if (td < nearestThreatD){ nearestThreatD = td; nearestThreat = th; }
    }
    for (var tvi = 0; tvi < S.vehicles.length; tvi++){
      var tv = S.vehicles[tvi];
      if (tv.kind !== 'jeep' || (tv.crewCount !== undefined && tv.crewCount <= 0)) continue;
      var tvd = dist(p, tv);
      if (tvd < nearestThreatD){ nearestThreatD = tvd; nearestThreat = tv; }
    }
  }
  var needKite = nearestThreat && ((p.hp < 58 && nearestThreatD < 250) || (S.zombies.length >= 3 && nearestThreatD < 155));
  if (needKite){
    var ax = p.x - nearestThreat.x, ay = p.y - nearestThreat.y;
    var ad = Math.sqrt(ax * ax + ay * ay) || 1;
    var kx = Math.max(80, Math.min(WORLD.w - 80, p.x + (ax / ad) * 180));
    var ky = Math.max(80, Math.min(WORLD.h - 80, p.y + (ay / ad) * 180));
    moveEntity(p, kx, ky, p.speed * 0.86, dt);
    p.face = Math.cos(p.dir) >= 0 ? 1 : -1;
    return;
  }

  /* 5. Pick a civilian (or fallback target) to casually pursue */
  demoAI.retargetT -= dt;
  var tgtAlive = demoAI.target && (
    (demoAI.targetKind === 'human' && S.humans.indexOf(demoAI.target) >= 0) ||
    (demoAI.targetKind === 'car' && S.traffic.indexOf(demoAI.target) >= 0 && !demoAI.target.driverGone && (demoAI.target.state === 'drive' || demoAI.target.state === 'abandoning')) ||
    (demoAI.targetKind === 'veh' && S.vehicles.indexOf(demoAI.target) >= 0 && (demoAI.target.crewCount === undefined || demoAI.target.crewCount > 0))
  );
  if (!tgtAlive || demoAI.retargetT <= 0){
    demoAI.retargetT = 0.9 + Math.random() * 0.6;
    var best = null, bestScore = 1e18, bestKind = '';
    for (var i = 0; i < S.humans.length; i++){
      var h = S.humans[i];
      var d = dist(p, h);
      var score = d + (h.kind === 'civ' ? 0 : 420);
      if (nearestThreat && dist(h, nearestThreat) < 160) score += 260;
      if (score < bestScore){ bestScore = score; best = h; bestKind = 'human'; }
    }
    if (!best && S.traffic){
      for (var j = 0; j < S.traffic.length; j++){
        var c = S.traffic[j];
        if (c.driverGone || (c.state !== 'drive' && c.state !== 'abandoning')) continue;
        var dc = dist(p, c);
        if (dc < bestScore){ bestScore = dc; best = c; bestKind = 'car'; }
      }
    }
    if (!best && S.vehicles){
      for (var k = 0; k < S.vehicles.length; k++){
        var v = S.vehicles[k];
        if (v.crewCount !== undefined && v.crewCount <= 0) continue;
        var dv = dist(p, v);
        if (dv < bestScore){ bestScore = dv; best = v; bestKind = 'veh'; }
      }
    }
    demoAI.target = best;
    demoAI.targetKind = bestKind;
  }

  if (demoAI.target){
    var td2 = dist(p, demoAI.target);
    var moveSp = td2 < 140 ? p.speed * 0.82 : p.speed * 0.72;
    moveEntity(p, demoAI.target.x, demoAI.target.y, moveSp, dt);
    p.face = Math.cos(p.dir) >= 0 ? 1 : -1;
    demoAI.checkT += dt;
    if (demoAI.checkT >= 1.2){
      var moved = Math.hypot(p.x - demoAI.lastX, p.y - demoAI.lastY);
      demoAI.lastX = p.x; demoAI.lastY = p.y; demoAI.checkT = 0;
      if (moved < 18){
        p.wpX = null;
        if (S.humans.length > 1){
          demoAI.target = S.humans[Math.floor(Math.random() * S.humans.length)];
          demoAI.targetKind = 'human';
          demoAI.retargetT = 2.0;
        }
      }
    }
  }
}

/* ---------------- Update ---------------- */
function update(dt){
  var p = S.player; S.t += dt;
  p.infectCd = Math.max(0, p.infectCd - dt);
  p.ringMissT = Math.max(0, (p.ringMissT || 0) - dt);
  S.policeWarnT = Math.max(0, (S.policeWarnT || 0) - dt);
  S.dmgDirT = Math.max(0, (S.dmgDirT || 0) - dt);
  if (S.demo){
    if (!S.demoEnding) updateDemoAI(dt);
  } else {
    var mx = joy.dx, my = joy.dy;
    if (keys['a'] || keys['arrowleft']) mx -= 1;
    if (keys['d'] || keys['arrowright']) mx += 1;
    if (keys['w'] || keys['arrowup']) my -= 1;
    if (keys['s'] || keys['arrowdown']) my += 1;
    var ml = Math.sqrt(mx*mx + my*my);
    if (ml > 0.12){
      if (ml > 1){ mx /= ml; my /= ml; }
      var sp = p.speed;
      moveWithSlide(p, p.x + mx * sp * dt, p.y + my * sp * dt);
      p.dir = Math.atan2(my, mx);
      if (Math.abs(mx) > .1) p.face = mx > 0 ? 1 : -1;
      p.walk += dt * 10;
    }
  }
  if (p.hp > 0 && p.hp < p.maxhp){
    p.healT = (p.healT || 0) + dt;
    while (p.healT >= 2){
      p.healT -= 2;
      p.hp = Math.min(p.maxhp, p.hp + 2);
    }
  } else {
    p.healT = 0;
  }
  if (p.throwAnimT > 0) p.throwAnimT = Math.max(0, p.throwAnimT - dt);
  if (p.grenadeCd > 0) p.grenadeCd = Math.max(0, p.grenadeCd - dt);
  if (!S.parkToast && (isInPark(p.x, p.y, 0) || isInPark2(p.x, p.y, 0))){ S.parkToast = true; }
  rebuildEntityGrids();
  endgameCleanup(dt);
  updateHumans(dt); updateZombies(dt); updateVehicles(dt); updateProjectiles(dt); updateGasClouds(dt); updateSmashes(dt); updateInfectBursts(dt); updateExplosions(dt); updateWrecks(dt); updateTraffic(dt);
  resolveCharVehicleOverlaps();
  S.spawnTimer -= dt;
  if (S.spawnTimer <= 0){
    S.spawnTimer = 2.4;
    if (S.threat >= 2 && S.threat < 4 && countVehicles('squad') < 2 && Math.random() < .45) spawnVehicleByConversion('squad');
    if (S.threat >= 3 && S.threat < 4 && countVehicles('jeep') < (S.threat - 2) && Math.random() < .4) spawnVehicleByConversion('jeep');
  }
  /* Win: no humans left anywhere — on foot, driving, or crewing a vehicle */
  if (!S.over && totalHumans() <= 0){
    if (S.demo) triggerDemoRestart();
    else gameOver(true);
  }
  for (var i = S.parts.length - 1; i >= 0; i--){ var q = S.parts[i];
    q.x += q.vx*dt; q.y += q.vy*dt; q.vz -= dt * 6;
    if (q.mesh){ q.mesh.position.x += q.vx * SCALE * dt; q.mesh.position.z += q.vy * SCALE * dt; q.mesh.position.y = Math.max(0.15, q.mesh.position.y + q.vz * dt); }
    q.life -= dt; if (q.life <= 0){ releasePartMesh(q.mesh); S.parts.splice(i, 1); } }
  S.shake = Math.max(0, S.shake - dt * 22);
  updateHUD();
}

/* ---------------- 3D sync + camera ---------------- */
function syncEntity(e, liftY, animSpeed){
  if (!e.mesh) return;
  var bob = Math.sin(e.walk || 0) * 0.06;
  e.mesh.position.set(to3X(e.x), (liftY || 0) + Math.max(0, bob), to3Z(e.y));
  if (e.dir !== undefined) faceDir(e.mesh, e.dir);
  animatePerson(e.mesh, e.walk || 0, animSpeed || 1);
  /* Signed-off soldier: MP6 on back walking, in hands + flash attacking */
  if ((e.kind === 'police' || e.kind === 'swat') && S.outbreakStarted && e.mesh.userData.parts){
    e.mesh.userData.parts.armR.rotation.x = -1.45;
    e.mesh.userData.parts.armL.rotation.x = -1.25;
    e.mesh.userData.parts.armR.rotation.z = -0.08;
    e.mesh.userData.parts.armL.rotation.z = 0.32; /* left hand meets right on grip */
    if (e.mesh.userData.sub){ e.mesh.userData.sub.elbowR.rotation.x = -0.1; e.mesh.userData.sub.elbowL.rotation.x = -0.35; }
    if (e.mesh.userData.parts.gun) e.mesh.userData.parts.gun.visible = true;
  }
  if (e.kind === 'mil' && e.mesh.userData.soldier){
    var _sd = e.mesh.userData.soldier, _atk = (e.burstLeft || 0) > 0 || !!S.outbreakStarted;
    _sd.gunBack.visible = !_atk; _sd.sling.visible = !_atk; _sd.gunHands.visible = _atk;
    _sd.flash.visible = (e.burstLeft||0)>0 && ((e.burstTick || 0) > 0.03);
    if (_atk && e.mesh.userData.parts){
      e.mesh.userData.parts.armR.rotation.x = -1.35;
      e.mesh.userData.parts.armL.rotation.x = -1.15;
      e.mesh.userData.parts.armR.rotation.z = -0.06;
      e.mesh.userData.parts.armL.rotation.z = 0.38; /* left hand forward on handguard */
      if (e.mesh.userData.sub){ e.mesh.userData.sub.elbowR.rotation.x = -0.25; e.mesh.userData.sub.elbowL.rotation.x = -0.55; }
    }
  }
  if (e.hpBar && e.maxhp) setHpBar(e.hpBar, e.hp / e.maxhp, e.hp / e.maxhp < .3 ? 0xff5a4e : 0x57e389);
}
function syncAllMeshes(t, dt){
  if (!S) return;
  var animDt = dt || 0.016;
  var p = S.player;
  syncEntity(p, 0, 1);
  if (p.mesh){
    p.mesh.position.y = Math.abs(Math.sin(p.walk)) * 0.05;
    var pud = p.mesh.userData;
    var pVeinPulse = 0.5 + 0.5 * Math.sin(t * 3.4);
    if (pud.veinMat) pud.veinMat.emissiveIntensity = 1.15 + pVeinPulse * 1.05;
    if (pud.backNeckVeinMat) pud.backNeckVeinMat.emissiveIntensity = 1.85 + pVeinPulse * 1.30;
    if (pud.sacs) for (var psi = 0; psi < pud.sacs.length; psi++){
      var pbs = pud.sacs[psi].userData.baseScale, psc = 1 + Math.sin(t * 2.8 + psi * 1.4) * 0.08;
      pud.sacs[psi].scale.set(pbs.x * psc, pbs.y * psc, pbs.z * psc);
    }
    if (p.throwAnimT > 0 && pud.parts && pud.parts.armR){
      var ptp = 1 - p.throwAnimT / 0.55, parmRot;
      if (ptp < 0.4) parmRot = 0.85 * (ptp / 0.4);
      else if (ptp < 0.65){ var ptq = (ptp - 0.4) / 0.25; parmRot = 0.85 - 2.95 * (1 - Math.pow(1 - ptq, 3)); }
      else parmRot = -2.1 * (1 - (ptp - 0.65) / 0.35);
      pud.parts.armR.rotation.x = parmRot;
    }
  }
  if (p.ring){
    p.ring.position.set(to3X(p.x), 0.14, to3Z(p.y));
    p.ring.visible = viewMode !== 'fp' && (!S.demo || (!S.demoEnding && p.hp > 0));
    if (p.ring.visible && p.ring.material){
      if ((p.ringMissT || 0) > 0){
        var mk = p.ringMissT / 0.45;
        var msc = 1 + 0.14 * Math.sin((1 - mk) * Math.PI * 2);
        p.ring.scale.set(msc, msc, 1);
        p.ring.material.color.setHex(0xff5a4e);
        p.ring.material.opacity = 0.85 * mk;
      } else {
        var inReach = false;
        for (var rhi = 0; rhi < S.humans.length && !inReach; rhi++){
          var rh = S.humans[rhi];
          if (dist(p, rh) <= INFECT_RANGE + rh.r) inReach = true;
        }
        for (var rvi = 0; rvi < S.vehicles.length && !inReach; rvi++){
          var rv = S.vehicles[rvi];
          if ((rv.crewCount === undefined || rv.crewCount > 0) && dist(p, rv) <= Math.max(92, INFECT_RANGE + rv.r)) inReach = true;
        }
        for (var rci = 0; rci < S.traffic.length && !inReach; rci++){
          var rc = S.traffic[rci];
          if (!rc.driverGone && (rc.state === 'drive' || rc.state === 'abandoning') && dist(p, rc) <= Math.max(92, INFECT_RANGE + (rc.r || 26))) inReach = true;
        }
        p.ring.scale.set(1, 1, 1);
        p.ring.material.color.setHex(0x57e389);
        p.ring.material.opacity = p.infectCd > 0 ? 0.22 : (inReach ? 0.85 : 0.45);
      }
    }
  }
  var cullX = S.camX, cullZ = S.camZ;
  var CULL_X = viewMode === 'fp' ? 45 : 23, CULL_Z_F = viewMode === 'fp' ? 45 : 26, CULL_Z_B = viewMode === 'fp' ? 45 : 15;
  syncPlaygroundMeshes(t, animDt);
  for (var hi = 0; hi < S.humans.length; hi++){
    var h = S.humans[hi];
    var h3z = to3Z(h.y);
    var hIn = Math.abs(to3X(h.x) - cullX) <= CULL_X && h3z >= cullZ - CULL_Z_F && h3z <= cullZ + CULL_Z_B;
    if (h.mesh) h.mesh.visible = hIn;
    if (h.dogMesh) h.dogMesh.visible = hIn;
    if (h.leashLine) h.leashLine.visible = hIn && !S.outbreakStarted && h.panicT <= 0;
    if (!hIn) continue;
    if (syncPlaygroundKidMesh(h)) continue;
    var ridingBike = !!(h.bikeMesh && !S.outbreakStarted && h.panicT <= 0);
    syncEntity(h, ridingBike ? 0.16 : 0, h.panicT > 0 ? 2.1 : h.isJogger ? 1.45 : 1);
    if (h.bikeMesh){
      h.bikeMesh.visible = ridingBike;
      if (ridingBike && h.bikeMesh.userData.wheels){
        h.bikeMesh.userData.wheels[0].rotation.x = -(h.walk || 0) * 1.4;
        h.bikeMesh.userData.wheels[1].rotation.x = -(h.walk || 0) * 1.4;
      }
    }
    if (h.mesh && h.mesh.userData && h.mesh.userData.propAttachments){
      var showProps = !S.outbreakStarted && h.panicT <= 0;
      for (var pai = 0; pai < h.mesh.userData.propAttachments.length; pai++){
        h.mesh.userData.propAttachments[pai].visible = showProps;
      }
    }
    if (h.dogMesh){
      var dx3 = to3X(h.dogX), dz3 = to3Z(h.dogY);
      h.dogMesh.position.set(dx3, 0, dz3);
      faceDir(h.dogMesh, h.dogDir || 0);
      var dud = h.dogMesh.userData, dsw = Math.sin(h.dogWalk || 0) * 0.55;
      if (dud.legFL){
        dud.legFL.rotation.x = dsw; dud.legBR.rotation.x = dsw;
        dud.legFR.rotation.x = -dsw; dud.legBL.rotation.x = -dsw;
      }
      if (dud.tail) dud.tail.rotation.z = Math.sin(t * 10 + hi) * 0.45;
      if (h.leashLine && h.leashLine.visible){
        var posAttr = h.leashLine.geometry.attributes.position;
        if (posAttr){
          posAttr.setXYZ(0, to3X(h.x), 0.72, to3Z(h.y));
          posAttr.setXYZ(1, dx3, 0.42, dz3);
          posAttr.needsUpdate = true;
        }
      }
    }
    /* Panicking civilians throw both arms up while they run */
    if (h.mesh && h.panicT > 0){
      var pp = h.mesh.userData.parts, psub = h.mesh.userData.sub;
      if (pp && pp.armL){ pp.armL.rotation.z = 2.6; pp.armR.rotation.z = -2.6; pp.armL.rotation.x = 0; pp.armR.rotation.x = 0; }
      if (psub && psub.elbowL){ psub.elbowL.rotation.x = -0.2; psub.elbowR.rotation.x = -0.2; }
    } else if (h.mesh){
      var pq = h.mesh.userData.parts;
      if (pq && pq.armL && !(S.outbreakStarted && (h.kind==='police'||h.kind==='swat'||h.kind==='mil'))){ pq.armL.rotation.z = 0; pq.armR.rotation.z = 0; }
    }
  }
  if (S.basketballs && S.basketballs.length){
    for (var bbi = 0; bbi < S.basketballs.length; bbi++){
      var bb = S.basketballs[bbi];
      if (!bb.mesh) continue;
      if (S.outbreakStarted){ bb.mesh.visible = false; continue; }
      bb.t += animDt;
      var cyc = bb.t % 4.5;
      var bx3, bz3, by3;
      if (cyc < 2.8 && bb.players.length >= 2){
        var pIdx = Math.floor(cyc / 1.4) % bb.players.length;
        var nIdx = (pIdx + 1) % bb.players.length;
        var f0 = bb.players[pIdx], f1 = bb.players[nIdx];
        var subT = (cyc % 1.4) / 1.4;
        if (subT < 0.65){
          bb.x = f0.x; bb.y = f0.y;
          by3 = 0.16 + Math.abs(Math.sin(subT * Math.PI * 3)) * 0.55;
        } else {
          var pt = (subT - 0.65) / 0.35;
          bb.x = f0.x + (f1.x - f0.x) * pt; bb.y = f0.y + (f1.y - f0.y) * pt;
          by3 = 0.45 + Math.sin(pt * Math.PI) * 0.85;
        }
      } else {
        var st2 = (cyc - 2.8) / 1.7;
        var fLast = bb.players[0] || { x: bb.bx, y: bb.by };
        var arc = Math.sin(Math.min(1, st2) * Math.PI);
        bb.x = fLast.x + (bb.hoopX - fLast.x) * Math.min(1, st2);
        bb.y = fLast.y + (bb.hoopY - fLast.y) * Math.min(1, st2);
        by3 = 0.4 + arc * 2.55;
      }
      bx3 = to3X(bb.x); bz3 = to3Z(bb.y);
      bb.mesh.visible = Math.abs(bx3 - cullX) <= CULL_X + 2 && bz3 >= cullZ - CULL_Z_F - 2 && bz3 <= cullZ + CULL_Z_B + 2;
      if (bb.mesh.visible) bb.mesh.position.set(bx3, by3, bz3);
    }
  }
  var trk = S.traffic || [];
  for (var ti = 0; ti < trk.length; ti++){
    var c = trk[ti];
    if (!c.mesh) continue;
    var c3x = to3X(c.x), c3z = to3Z(c.y);
    var cIn = Math.abs(c3x - cullX) <= CULL_X + 3 && c3z >= cullZ - CULL_Z_F - 3 && c3z <= cullZ + CULL_Z_B + 3;
    c.mesh.visible = cIn;
    if (!cIn) continue;
    c.mesh.position.set(c3x, 0, c3z);
    c.mesh.rotation.x = 0; c.mesh.rotation.z = 0;
    c.mesh.rotation.y = -(c.angle || 0);
    if (c.isGarbageTruck && c.mesh.userData && c.mesh.userData.liftArm){
      var armAng = (c.garbState === 'pickup' && c.garbT > 0)
        ? Math.sin(((2.6 - c.garbT) / 2.6) * Math.PI) * 1.45
        : 0;
      c.mesh.userData.liftArm.rotation.x = armAng;
    }
  }
  updateLightVisuals(cullX, cullZ, CULL_X + 6, CULL_Z_F + 6);
  updateDayLighting();
  for (var zi = 0; zi < S.zombies.length; zi++){
    var z = S.zombies[zi];
    if (z.mutateHighlightT > 0 && z.mutateHighlightRing){
      z.mutateHighlightT = Math.max(0, z.mutateHighlightT - animDt);
      var mhk = z.mutateHighlightT / 1.45;
      var mhsc = 1.0 + (1 - mhk) * 0.55 + Math.sin(t * 16) * 0.08;
      z.mutateHighlightRing.scale.set(mhsc, mhsc, 1);
      if (z.mutateHighlightMat) z.mutateHighlightMat.opacity = mhk * 0.95;
      if (z.mutateHighlightT <= 0){
        if (z.mutateHighlightRing.parent) z.mutateHighlightRing.parent.remove(z.mutateHighlightRing);
        z.mutateHighlightRing = null;
        if (z.mutateHighlightMat){ z.mutateHighlightMat.dispose(); z.mutateHighlightMat = null; }
      }
    }
    var z3z = to3Z(z.y);
    var zIn = Math.abs(to3X(z.x) - cullX) <= CULL_X && z3z >= cullZ - CULL_Z_F && z3z <= cullZ + CULL_Z_B;
    if (z.mesh) z.mesh.visible = zIn;
    if (!zIn) continue;
    if (z.cls === 'mutator'){
      var mBob = (z.walking && z.mutateAnimT <= 0) ? Math.max(0, Math.sin(z.walk || 0) * 0.04) : 0;
      z.mesh.position.set(to3X(z.x), mBob, to3Z(z.y));
      if (z.dir !== undefined) faceDir(z.mesh, z.dir);
      if (z.hpBar && z.maxhp) setHpBar(z.hpBar, z.hp / z.maxhp, z.hp / z.maxhp < .3 ? 0xff5a4e : 0x57e389);
      if (z.mesh.userData && z.mesh.userData.mutatorCtrl){
        var mutMode = z.mutateAnimT > 0 ? (z.mutateMode || 'MUTATION_ONE_HAND') : 'IDLE';
        z.mesh.userData.mutatorCtrl.update(mutMode, t, animDt, z.walk || 0, !!z.walking);
      }
      continue;
    }
    var lift = (z.cls === 'runner' && z.leapT > 0) ? 0.9 : 0;
    /* NOTE: the Brutal gets NO lift here — its slam keeps its feet planted */
    syncEntity(z, lift, z.cls === 'runner' ? 1.7 : z.cls === 'brutal' ? 1.15 : 0.8);
    if (!z.mesh) continue;
    var ud = z.mesh.userData, pp = ud.parts;
    if (z.cls === 'standard'){
      var zsub = ud.sub, zph = z.walk || 0, zsw = Math.sin(zph);
      if (pp && z.chasing){
        // Classic zombie chase: both arms stretched straight out in front, stiff legs & shambling forward lean
        pp.armL.rotation.x = -1.62 + zsw * 0.10;
        pp.armR.rotation.x = -1.62 + Math.sin(zph + 0.9) * 0.10;
        pp.armL.rotation.z = -0.05;
        pp.armR.rotation.z = 0.05;
        pp.legL.rotation.x = -zsw * 0.34;
        pp.legR.rotation.x = zsw * 0.28;
        if (zsub){
          zsub.elbowL.rotation.x = -0.10;
          zsub.elbowR.rotation.x = -0.10;
          zsub.kneeL.rotation.x = 0.10 + Math.max(0, -zsw) * 0.16;
          zsub.kneeR.rotation.x = 0.10 + Math.max(0, zsw) * 0.16;
        }
        if (ud.upper){
          ud.upper.rotation.x = 0.24 + Math.abs(zsw) * 0.06;
          ud.upper.rotation.z = zsw * 0.07;
        }
      } else if (pp){
        // Not chasing (wandering/idle): arms hang lower with relaxed shamble posture
        pp.armL.rotation.x = -0.16 + zsw * 0.16;
        pp.armR.rotation.x = -0.16 - zsw * 0.16;
        pp.armL.rotation.z = 0;
        pp.armR.rotation.z = 0;
        if (zsub){
          zsub.elbowL.rotation.x = -0.36;
          zsub.elbowR.rotation.x = -0.36;
        }
        if (ud.upper){
          ud.upper.rotation.x = 0.12;
          ud.upper.rotation.z = 0;
        }
      }
      if (ud && z.shudderT > 0){
        var shK = z.shudderT / 0.55;
        z.mesh.position.x += Math.sin(t * 72 + zi) * 0.13 * shK;
        z.mesh.position.z += Math.cos(t * 64 + zi) * 0.13 * shK;
        if (ud.upper){
          ud.upper.rotation.z = Math.sin(t * 80 + zi) * 0.36 * shK;
          ud.upper.rotation.x = -0.18 + Math.sin(t * 58) * 0.24 * shK;
        }
      }
    }
    if (z.cls === 'infector'){
      /* Biomass sacs pulse on the back/shoulders */
      if (ud.sacs) for (var si2 = 0; si2 < ud.sacs.length; si2++){
        var bs = ud.sacs[si2].userData.baseScale, sc2 = 1 + Math.sin(t * 3.2 + si2 * 1.7) * 0.10;
        ud.sacs[si2].scale.set(bs.x * sc2, bs.y * sc2, bs.z * sc2);
      }
      if (pp){
        /* Grenade throw: arm swings back (wind-up), then hurls forward overhead */
        if (z.throwAnimT > 0){
          var tp = 1 - z.throwAnimT / 0.55, armRot;
          if (tp < 0.4) armRot = 0.85 * (tp / 0.4);
          else if (tp < 0.65){ var tq = (tp - 0.4) / 0.25; armRot = 0.85 - 2.95 * (1 - Math.pow(1 - tq, 3)); }
          else armRot = -2.1 * (1 - (tp - 0.65) / 0.35);
          pp.armR.rotation.x = armRot;
        }
        /* Claw lunge: upper body pitches in, both arms strike */
        if (ud.upper){
          var lp = z.lungeAnimT > 0 ? Math.sin((1 - z.lungeAnimT / 0.35) * Math.PI) : 0;
          ud.upper.rotation.x = 0.24 * lp;
          if (lp > 0){ pp.armR.rotation.x = -1.9 * lp; pp.armL.rotation.x = -1.1 * lp; }
        }
      }
    }
    if (z.cls === 'runner'){
      /* STRIDER pose: animatePerson already swings the shoulders and
         hips — here the jointed limbs finish the sprint: knees drive
         and fold, elbows pump bent, ankles push off, the torso leans
         in, and the lung sacs swell and brighten as Tireless Chase
         builds. Mid-leap the legs tuck instead. */
      var sub = ud.sub, ph = z.walk || 0;
      var s1 = Math.sin(ph), s2 = Math.sin(ph + Math.PI);
      var chaseK = Math.min(1, (z.chaseT || 0) / 8);
      var pulseRate = 3 + chaseK * 5;
      if (ud.sacMat) ud.sacMat.emissiveIntensity = 1.1 + chaseK * 1.6 + Math.sin(t * pulseRate) * 0.25;
      if (ud.sacs) for (var rj = 0; rj < ud.sacs.length; rj++){
        var rb = ud.sacs[rj].userData.baseScale, rp2 = 1 + chaseK * 0.18 + Math.sin(t * pulseRate + rj * 1.7) * (0.08 + chaseK * 0.10);
        ud.sacs[rj].scale.set(rb.x * rp2, rb.y * rp2, rb.z * rp2);
      }
      if (sub){
        if (z.leapT > 0){
          sub.kneeL.rotation.x = 1.25; sub.kneeR.rotation.x = 1.1;
          sub.ankleL.rotation.x = -0.5; sub.ankleR.rotation.x = -0.5;
          sub.elbowL.rotation.x = -0.5; sub.elbowR.rotation.x = -0.5;
        } else {
          sub.kneeL.rotation.x = Math.max(0, -s1) * 1.15 + 0.15;
          sub.kneeR.rotation.x = Math.max(0, -s2) * 1.15 + 0.15;
          sub.ankleL.rotation.x = Math.max(0, s1) * 0.5;
          sub.ankleR.rotation.x = Math.max(0, s2) * 0.5;
          sub.elbowL.rotation.x = -0.9 - Math.max(0, s2) * 0.4;
          sub.elbowR.rotation.x = -0.9 - Math.max(0, s1) * 0.4;
        }
        if (ud.upper) ud.upper.rotation.x = (ud.baseTorsoX || 0.08) + 0.14 + chaseK * 0.08 + (z.leapT > 0 ? -0.1 : 0);
      }
    }
    if (z.cls === 'brutal'){
      var pulse = 0.5 + 0.5 * Math.sin(t * 2.6 + z.x * 0.05);
      var elapsed = z.smashAnimT > 0 ? SMASH_TOTAL - z.smashAnimT : -1;
      /* Veins pulse always — and FLARE while the fists are rising/held */
      if (ud.veinMat) ud.veinMat.emissiveIntensity = (elapsed >= 0 && elapsed < 0.72) ? 2.3 : 0.9 + pulse * 0.6;
      if (ud.veinGroup){ var vs = 1 + pulse * 0.10; ud.veinGroup.scale.set(vs, 1, vs); }
      if (ud.crackMat) ud.crackMat.opacity = (elapsed >= 0.72) ? 0.85 : 0.32 + Math.abs(Math.sin(z.walk || 0)) * 0.15;
      if (pp && ud.upper){
        if (elapsed >= 0){
          /* Overhead slam pose — the mesh NEVER leaves the ground:
             raise both fists overhead → trembling hold → drive down
             in front as the upper body pitches into a deep crouch */
          var armRot2, pitch, drop, splay;
          if (elapsed < 0.45){ var k1 = elapsed / 0.45, es = k1 * k1 * (3 - 2 * k1);
            armRot2 = -2.6 * es; pitch = -0.12 * es; drop = 0.10 * es; splay = 0.35 * es; }
          else if (elapsed < 0.60){ armRot2 = -2.6 + Math.sin(t * 40) * 0.03; pitch = -0.12; drop = 0.10; splay = 0.35; }
          else if (elapsed < 0.72){ var k2 = (elapsed - 0.60) / 0.12, e2 = k2 * k2;
            armRot2 = -2.6 + 2.05 * e2; pitch = -0.12 + 0.50 * e2; drop = 0.10 + 0.24 * e2; splay = 0.35 * (1 - e2); }
          else { var ha = elapsed < 0.90 ? 1 : Math.max(0, 1 - (elapsed - 0.90) / 0.25);
            armRot2 = -0.55 * ha; pitch = 0.38 * ha; drop = 0.34 * ha; splay = 0; }
          pp.armL.rotation.x = armRot2; pp.armR.rotation.x = armRot2;
          pp.armL.rotation.z = -splay; pp.armR.rotation.z = splay;
          ud.upper.rotation.x = pitch;
          ud.upper.position.y = ud.hipY - drop;
        } else {
          ud.upper.rotation.x = 0; ud.upper.position.y = ud.hipY;
          pp.armL.rotation.z = 0; pp.armR.rotation.z = 0;
        }
      }
    }
  }
  for (var vi = 0; vi < S.vehicles.length; vi++){
    var v = S.vehicles[vi];
    if (!v.mesh) continue;
    var vx3 = to3X(v.x), vz3 = to3Z(v.y);
    var vIn = Math.abs(vx3 - cullX) <= CULL_X + 3 && vz3 >= cullZ - CULL_Z_F - 3 && vz3 <= cullZ + CULL_Z_B + 3;
    v.mesh.visible = vIn;
    if (!vIn) continue;
    v.mesh.position.set(vx3, 0, vz3);
    var faceA = v.moveDir !== undefined ? v.moveDir : (v.dir !== undefined ? v.dir : v.angle);
    v.mesh.rotation.x = 0; v.mesh.rotation.z = 0;
    v.mesh.rotation.y = -(faceA || 0);
    if (v.mesh.userData.gunnerTurret){
      var relAim = (v.aimAngle !== undefined ? v.aimAngle : faceA) - (faceA || 0);
      v.mesh.userData.gunnerTurret.rotation.y = -relAim;
      if (v.mesh.userData.wheels){
        var _px=v.mesh.userData._px, _pz=v.mesh.userData._pz;
        if (_px!==undefined){ var _dd=Math.sqrt((vx3-_px)*(vx3-_px)+(vz3-_pz)*(vz3-_pz));
          v.mesh.userData._wheelA=(v.mesh.userData._wheelA||0)-_dd/0.34;
          for(var _wi=0;_wi<v.mesh.userData.wheels.length;_wi++) v.mesh.userData.wheels[_wi].rotation.z=v.mesh.userData._wheelA; }
        v.mesh.userData._px=vx3; v.mesh.userData._pz=vz3;
      }
      if (v.mesh.userData.muzzleFlash) v.mesh.userData.muzzleFlash.visible = (v.burstLeft>0);
    }
    if (v.mesh.userData.doorL && v.mesh.userData.doorR){
      var dTarget = v.doorsOpen ? 2.0 : 0;
      v.mesh.userData.doorL.rotation.y += (-dTarget - v.mesh.userData.doorL.rotation.y) * 0.2;
      v.mesh.userData.doorR.rotation.y += ( dTarget - v.mesh.userData.doorR.rotation.y) * 0.2;
    }
    var bm = v.mesh.userData.barMats;
    if (bm){
      var ph = Math.floor(t * 5) % 2;
      bm[0].color.setHex(ph ? 0xff2d20 : 0x57120d);
      bm[1].color.setHex(ph ? 0x12275c : 0x2d6bff);
    }
    if (v.hpBar) setHpBar(v.hpBar, v.hp / v.maxhp, 0x9fc2ff);
  }
  if (S.wrecks && S.wrecks.length){
    for (var wi = 0; wi < S.wrecks.length; wi++){
      var wk = S.wrecks[wi];
      if (!wk.mesh) continue;
      var wz3 = to3Z(wk.y);
      wk.mesh.visible = Math.abs(to3X(wk.x) - cullX) <= CULL_X + 4 && wz3 >= cullZ - CULL_Z_F - 4 && wz3 <= cullZ + CULL_Z_B + 4;
    }
  }
  if (S.husks && S.husks.length){
    for (var hki = 0; hki < S.husks.length; hki++){
      var hm = S.husks[hki];
      if (!hm) continue;
      hm.visible = Math.abs(hm.position.x - cullX) <= CULL_X + 4 && hm.position.z >= cullZ - CULL_Z_F - 4 && hm.position.z <= cullZ + CULL_Z_B + 4;
    }
  }
  if (S.roadblocks && S.roadblocks.length){
    for (var rbi = 0; rbi < S.roadblocks.length; rbi++){
      var rb = S.roadblocks[rbi];
      if (!rb.mesh) continue;
      var rz3 = to3Z(rb.y);
      var rIn = Math.abs(to3X(rb.x) - cullX) <= CULL_X + 5 && rz3 >= cullZ - CULL_Z_F - 5 && rz3 <= cullZ + CULL_Z_B + 5;
      rb.mesh.visible = rIn;
      if (!rIn) continue;
      var rbm = rb.mesh.userData.barMats;
      if (rbm){
        var rph = Math.floor(t * 5) % 2;
        rbm[0].color.setHex(rph ? 0xff2d20 : 0x57120d);
        rbm[1].color.setHex(rph ? 0x12275c : 0x2d6bff);
      }
      if (rb.hpBar) setHpBar(rb.hpBar, rb.hp / rb.maxhp, 0xffd166);
    }
  }
  if (window.__cityChunkGroups && window.__cityChunkGroups.length){
    var chCullX = CULL_X + 6, chCullZ = Math.max(CULL_Z_F, CULL_Z_B) + 6;
    for (var chi = 0; chi < window.__cityChunkGroups.length; chi++){
      var cg = window.__cityChunkGroups[chi];
      cg.grp.visible = Math.abs(cg.cx3 - cullX) <= cg.hw3 + chCullX && Math.abs(cg.cz3 - cullZ) <= cg.hh3 + chCullZ;
    }
  }
  if (window.__bbqSmokes && window.__bbqSmokes.length){
    var smokeDt = (S && S.paused) ? 0 : Math.min(0.05, animDt);
    for (var bsi = 0; bsi < window.__bbqSmokes.length; bsi++){
      var bg = window.__bbqSmokes[bsi];
      var bVis = Math.abs(bg.x3 - cullX) <= CULL_X + 2 && bg.z3 >= cullZ - CULL_Z_F - 2 && bg.z3 <= cullZ + CULL_Z_B + 2;
      bg.group.visible = bVis;
      if (!bVis) continue;
      for (var bpi = 0; bpi < bg.puffs.length; bpi++){
        var sm = bg.puffs[bpi];
        if (!REDUCED) sm.phase = (sm.phase + smokeDt * sm.speed) % 1;
        var ph = sm.phase;
        var sc = 0.70 + ph * 1.45;
        sm.mesh.scale.set(sc * 0.90, sc * 1.15, sc * 0.90);
        sm.mesh.position.set(
          Math.sin(ph * 5.2 + sm.seed) * (0.06 + ph * 0.22) + ph * 0.34,
          ph * 2.65,
          Math.cos(ph * 4.4 + sm.seed * 1.3) * (0.05 + ph * 0.16) + ph * 0.12
        );
        var fade = ph < 0.18 ? (ph / 0.18) : (1 - (ph - 0.18) / 0.82);
        sm.mat.opacity = Math.max(0, fade * 0.56);
      }
    }
  }
  if (_parkGroup){
    _parkGroup.visible = Math.abs(to3X(PARK.cx) - cullX) <= CULL_X + 18 && Math.abs(to3Z(PARK.cy) - cullZ) <= CULL_Z_F + 18;
  }
  if (_park2Group){
    _park2Group.visible = Math.abs(to3X(PARK2.cx) - cullX) <= CULL_X + 26 && Math.abs(to3Z(PARK2.cy) - cullZ) <= CULL_Z_F + 25;
  }
  // Camera: demo director camera OR third-person follow OR first person at the character's eyes
  var shx = (!REDUCED && S.shake) ? (Math.random()-.5) * S.shake * 0.06 : 0;
  var shz = (!REDUCED && S.shake) ? (Math.random()-.5) * S.shake * 0.06 : 0;
  if (S.demo){
    updateDemoCamera(animDt);
    var df = getDemoCamFocus();
    var dtx = to3X(df.x), dtz = to3Z(df.y);
    if (demoCam.snap){
      S.camX = dtx; S.camZ = dtz;
      demoCam.snap = false;
    } else {
      var dAlpha = 1 - Math.exp(-3.4 * animDt);
      S.camX += (dtx - S.camX) * dAlpha;
      S.camZ += (dtz - S.camZ) * dAlpha;
    }
    var dPortrait = window.innerHeight > window.innerWidth;
    var dCamDist = dPortrait ? 18.5 : 14.5, dCamH = dPortrait ? 14.0 : 11.5;
    camera.position.set(S.camX + shx, dCamH, S.camZ + dCamDist + shz);
    camera.lookAt(S.camX, 1.0, S.camZ - 1.2);
    if (p.mesh) p.mesh.visible = !S.demoEnding && p.hp > 0;
    if (p.ring) p.ring.visible = !S.demoEnding && p.hp > 0;
  } else {
    setDemoFadeAlpha(0);
    var tx = to3X(p.x), tz = to3Z(p.y);
    if (viewMode === 'fp'){
      S.camX = tx; S.camZ = tz;
      fpYaw = angleLerp(fpYaw, p.dir, 0.16);
      var eyeY = 1.78 + Math.abs(Math.sin(p.walk)) * 0.04;
      camera.position.set(tx + shx * 0.3, eyeY, tz + shz * 0.3);
      camera.lookAt(tx + Math.cos(fpYaw) * 10, eyeY - 0.35, tz + Math.sin(fpYaw) * 10);
      if (p.mesh) p.mesh.visible = false;
      if (p.ring) p.ring.visible = false;
    } else {
      S.camX += (tx - S.camX) * 0.12; S.camZ += (tz - S.camZ) * 0.12;
      var portrait = window.innerHeight > window.innerWidth;
      var camDist = portrait ? 18.5 : 14.5, camH = portrait ? 14.0 : 11.5;
      camera.position.set(S.camX + shx, camH, S.camZ + camDist + shz);
      camera.lookAt(S.camX, 1.0, S.camZ - 1.2);
      if (p.mesh) p.mesh.visible = true;
      if (p.ring) p.ring.visible = true;
    }
  }
  updateBuildingTransparency();
  if (p.humanMarker){
    var humansRemaining = totalHumans();
    var showMarker = !!(p.ring && p.ring.visible && S.running && !S.over && humansRemaining > 0 && humansRemaining <= 25);
    var nearestHuman = null;
    if (showMarker){
      var bestD2 = 1e18;
      for (var nhi = 0; nhi < S.humans.length; nhi++){
        var nh = S.humans[nhi];
        var ndx = nh.x - p.x, ndy = nh.y - p.y;
        var nd2 = ndx * ndx + ndy * ndy;
        if (nd2 < bestD2){ bestD2 = nd2; nearestHuman = nh; }
      }
      if (S.traffic){
        for (var nci = 0; nci < S.traffic.length; nci++){
          var nc = S.traffic[nci];
          if (nc.driverGone || (nc.state !== 'drive' && nc.state !== 'abandoning')) continue;
          var cdx = nc.x - p.x, cdy = nc.y - p.y;
          var cd2 = cdx * cdx + cdy * cdy;
          if (cd2 < bestD2){ bestD2 = cd2; nearestHuman = nc; }
        }
      }
      if (S.vehicles){
        for (var nvi = 0; nvi < S.vehicles.length; nvi++){
          var nv = S.vehicles[nvi];
          if (nv.crewCount !== undefined && nv.crewCount <= 0) continue;
          var vdx = nv.x - p.x, vdy = nv.y - p.y;
          var vd2 = vdx * vdx + vdy * vdy;
          if (vd2 < bestD2){ bestD2 = vd2; nearestHuman = nv; }
        }
      }
    }
    if (showMarker && nearestHuman){
      var tdx = nearestHuman.x - p.x, tdy = nearestHuman.y - p.y;
      var td = Math.sqrt(tdx * tdx + tdy * tdy);
      var ux = td > 0.001 ? tdx / td : Math.cos(p.dir || 0);
      var uy = td > 0.001 ? tdy / td : Math.sin(p.dir || 0);
      var mRingR = INFECT_RANGE * SCALE * (p.ring ? p.ring.scale.x : 1);
      p.humanMarker.position.set(to3X(p.x) + ux * mRingR, 0.16, to3Z(p.y) + uy * mRingR);
      var pulsePhase = 0.5 + 0.5 * Math.sin(t * 5.2);
      var mud = p.humanMarker.userData;
      if (mud && mud.core){
        var coreSc = 0.9 + 0.25 * pulsePhase;
        mud.core.scale.set(coreSc, coreSc, 1);
        mud.core.material.opacity = 0.8 + 0.2 * pulsePhase;
      }
      if (mud && mud.pulse){
        var haloSc = 0.95 + 0.55 * pulsePhase;
        mud.pulse.scale.set(haloSc, haloSc, 1);
        mud.pulse.material.opacity = 0.82 * (1 - 0.55 * pulsePhase);
      }
      p.humanMarker.visible = true;
    } else {
      p.humanMarker.visible = false;
    }
  }
  var dmgWrap = document.getElementById('dmgDirWrap');
  if (dmgWrap){
    if (S.running && !S.demo && !S.over && (S.dmgDirT || 0) > 0){
      var ddx = S.dmgDirX - p.x, ddy = S.dmgDirY - p.y;
      var sxD, syD;
      if (viewMode === 'fp'){
        var fwdD = ddx * Math.cos(fpYaw) + ddy * Math.sin(fpYaw);
        var rgtD = -ddx * Math.sin(fpYaw) + ddy * Math.cos(fpYaw);
        sxD = rgtD; syD = -fwdD;
      } else {
        sxD = ddx; syD = ddy;
      }
      var slD = Math.hypot(sxD, syD) || 1;
      var uxD = sxD / slD, uyD = syD / slD;
      var rxD = Math.min(240, window.innerWidth * 0.34);
      var ryD = Math.min(180, window.innerHeight * 0.32);
      var rotD = Math.atan2(uxD, -uyD);
      var dArrow = document.getElementById('dmgDirArrow');
      if (dArrow){
        dArrow.style.transform = 'translate(' + (uxD * rxD).toFixed(1) + 'px,' + (uyD * ryD).toFixed(1) + 'px) rotate(' + rotD.toFixed(3) + 'rad)';
      }
      dmgWrap.style.opacity = Math.min(1, S.dmgDirT / 0.36).toFixed(3);
    } else {
      dmgWrap.style.opacity = '0';
    }
  }
  if (daySun){ daySun.position.set(S.camX + 68, 22, S.camZ + 40); daySun.target.position.set(S.camX, 0, S.camZ); }
  if (window.__lampBulbMat && !REDUCED){
    window.__lampBulbMat.emissiveIntensity = 1.45 + Math.sin(t * 2.1) * 0.22;
  }
}

/* ---------------- Loop ---------------- */
var minimapCanvas = null, minimapCtx = null, minimapBg = null;
function layoutMinimap(){
  var hud = document.getElementById('hud');
  var mm = document.getElementById('minimapWrap');
  if (!hud || !mm) return;
  mm.style.top = '';
  var mmr = mm.getBoundingClientRect();
  if (mmr.width > 0){
    hud.style.paddingRight = Math.ceil(mmr.width + 20) + 'px';
  }
}
window.addEventListener('resize', layoutMinimap);
function ensureMinimapBg(cw, ch){
  if (minimapBg && minimapBg.width === cw && minimapBg.height === ch) return minimapBg;
  var bg = document.createElement('canvas');
  bg.width = cw; bg.height = ch;
  var bctx = bg.getContext('2d');
  if (!bctx) return null;
  var sx = cw / WORLD.w, sy = ch / WORLD.h;
  bctx.clearRect(0, 0, cw, ch);
  bctx.fillStyle = 'rgba(48, 86, 52, 0.36)';
  bctx.fillRect(0, 0, cw, ch);
  /* Playground Park & Pond Park */
  bctx.fillStyle = 'rgba(84, 178, 102, 0.52)';
  bctx.fillRect(PARK.x * sx, PARK.y * sy, PARK.w * sx, PARK.h * sy);
  bctx.fillRect(PARK2.x * sx, PARK2.y * sy, PARK2.w * sx, PARK2.h * sy);
  /* Pond & Fenced Dog Park */
  bctx.fillStyle = 'rgba(72, 152, 204, 0.72)';
  bctx.beginPath();
  bctx.ellipse(PARK2_POND.x * sx, PARK2_POND.y * sy, Math.max(2, PARK2_POND.rx * sx), Math.max(1.5, PARK2_POND.ry * sy), 0, 0, Math.PI * 2);
  bctx.fill();
  bctx.strokeStyle = 'rgba(182, 138, 92, 0.85)';
  bctx.lineWidth = 1.1;
  bctx.strokeRect(DOG_PARK.x * sx, DOG_PARK.y * sy, DOG_PARK.w * sx, DOG_PARK.h * sy);
  /* Open neighborhood streets + 3 cul-de-sacs */
  bctx.strokeStyle = 'rgba(236, 245, 238, 0.56)';
  bctx.lineWidth = Math.max(2.4, ROAD_HALF * 2 * sx);
  ROAD_XS.forEach(function(rx){
    for (var ri = 0; ri < ROAD_YS.length - 1; ri++){
      if (isClosedSegmentSpan('V', rx, ROAD_YS[ri], ROAD_YS[ri + 1])) continue;
      bctx.beginPath(); bctx.moveTo(rx * sx, ROAD_YS[ri] * sy); bctx.lineTo(rx * sx, ROAD_YS[ri + 1] * sy); bctx.stroke();
    }
  });
  ROAD_YS.forEach(function(ry){
    for (var ci = 0; ci < ROAD_XS.length - 1; ci++){
      if (isClosedSegmentSpan('H', ry, ROAD_XS[ci], ROAD_XS[ci + 1])) continue;
      bctx.beginPath(); bctx.moveTo(ROAD_XS[ci] * sx, ry * sy); bctx.lineTo(ROAD_XS[ci + 1] * sx, ry * sy); bctx.stroke();
    }
  });
  bctx.fillStyle = 'rgba(236, 245, 238, 0.56)';
  CUL_DE_SACS.forEach(function(cds){
    bctx.beginPath();
    if (cds.axis === 'H'){ bctx.moveTo(cds.entry * sx, cds.fixed * sy); bctx.lineTo(cds.bulbX * sx, cds.bulbY * sy); }
    else { bctx.moveTo(cds.fixed * sx, cds.entry * sy); bctx.lineTo(cds.bulbX * sx, cds.bulbY * sy); }
    bctx.stroke();
    bctx.beginPath(); bctx.arc(cds.bulbX * sx, cds.bulbY * sy, Math.max(3, cds.bulbR * sx), 0, Math.PI * 2); bctx.fill();
  });
  /* Neighborhood houses, school, fire station, corner stores */
  if (typeof buildings !== 'undefined' && buildings.length){
    bctx.fillStyle = 'rgba(218, 206, 186, 0.55)';
    bctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    bctx.lineWidth = 0.7;
    for (var bi = 0; bi < buildings.length; bi++){
      var b = buildings[bi];
      var bx = b.x * sx, by = b.y * sy, bw = Math.max(1.5, b.w * sx), bh = Math.max(1.5, b.h * sy);
      bctx.fillRect(bx, by, bw, bh);
      bctx.strokeRect(bx, by, bw, bh);
    }
  }
  minimapBg = bg;
  return minimapBg;
}
function updateMinimap(){
  if (!minimapCanvas){
    minimapCanvas = document.getElementById('minimapCanvas');
    if (minimapCanvas) minimapCtx = minimapCanvas.getContext('2d');
    layoutMinimap();
  }
  if (!minimapCtx || !S) return;
  var cw = minimapCanvas.width, ch = minimapCanvas.height;
  var sx = cw / WORLD.w, sy = ch / WORLD.h;
  var bg = ensureMinimapBg(cw, ch);
  minimapCtx.clearRect(0, 0, cw, ch);
  if (bg){
    minimapCtx.drawImage(bg, 0, 0);
  } else {
    minimapCtx.fillStyle = 'rgba(54, 80, 62, 0.32)';
    minimapCtx.fillRect(0, 0, cw, ch);
  }

  // Zombies & humans outlines batched in one fillStyle pass, then grouped colors
  minimapCtx.fillStyle = 'rgba(8,14,10,0.85)';
  if (S.zombies){
    for (var zi0 = 0; zi0 < S.zombies.length; zi0++){
      var zm0 = S.zombies[zi0];
      minimapCtx.fillRect(zm0.x * sx - 2, zm0.y * sy - 2, 4, 4);
    }
  }
  if (S.humans){
    for (var hi0 = 0; hi0 < S.humans.length; hi0++){
      var hm0 = S.humans[hi0];
      minimapCtx.fillRect(hm0.x * sx - 2.1, hm0.y * sy - 2.1, 4.2, 4.2);
    }
  }
  if (S.zombies && S.zombies.length){
    minimapCtx.fillStyle = '#39ff14';
    for (var zi = 0; zi < S.zombies.length; zi++){
      var zm = S.zombies[zi];
      minimapCtx.fillRect(zm.x * sx - 1.3, zm.y * sy - 1.3, 2.6, 2.6);
    }
  }
  if (S.humans && S.humans.length){
    minimapCtx.fillStyle = '#ffd166';
    for (var i = 0; i < S.humans.length; i++){
      var h = S.humans[i];
      if (h.kind === 'civ') minimapCtx.fillRect(h.x * sx - 1.5, h.y * sy - 1.5, 3, 3);
    }
    for (var j = 0; j < S.humans.length; j++){
      var h2 = S.humans[j];
      if (h2.kind === 'civ') continue;
      minimapCtx.fillStyle = h2.kind === 'police' ? '#60a5fa' : h2.kind === 'swat' ? '#c084fc' : '#86efac';
      minimapCtx.fillRect(h2.x * sx - 1.5, h2.y * sy - 1.5, 3, 3);
    }
  }

  if (S.endgameActive){
    minimapCtx.strokeStyle = '#ffd166'; minimapCtx.lineWidth = 1.6;
    var markLast = function(x, y){
      minimapCtx.beginPath();
      minimapCtx.arc(x * sx, y * sy, 4.2, 0, Math.PI * 2);
      minimapCtx.stroke();
    };
    if (S.humans) for (var li = 0; li < S.humans.length; li++)
      markLast(S.humans[li].x, S.humans[li].y);
    if (S.traffic) for (var lt = 0; lt < S.traffic.length; lt++){
      var tc = S.traffic[lt];
      if (!tc.driverGone && (tc.state === 'drive' || tc.state === 'abandoning'))
        markLast(tc.x, tc.y);
    }
    if (S.vehicles) for (var lv = 0; lv < S.vehicles.length; lv++){
      var vv = S.vehicles[lv];
      if ((vv.crewCount === undefined ? 2 : vv.crewCount) > 0) markLast(vv.x, vv.y);
    }
  }
  // Player arrow (white with crisp dark outline)
  var px = S.player.x * sx, py = S.player.y * sy;
  minimapCtx.save();
  minimapCtx.translate(px, py);
  minimapCtx.rotate(S.player.dir || 0);
  minimapCtx.beginPath();
  minimapCtx.moveTo(5.5, 0);
  minimapCtx.lineTo(-4.2, -3.8);
  minimapCtx.lineTo(-2, 0);
  minimapCtx.lineTo(-4.2, 3.8);
  minimapCtx.closePath();
  minimapCtx.lineWidth = 1.6;
  minimapCtx.strokeStyle = 'rgba(0,0,0,0.92)';
  minimapCtx.stroke();
  minimapCtx.fillStyle = '#ffffff';
  minimapCtx.fill();
  minimapCtx.restore();
}
var last = 0, _mmTick = 0, _shTick = 0;
function frame(ts){
  requestAnimationFrame(frame);
  try{
    if (!S) return;

    var rawDt = last ? (ts - last) / 1000 : .016;
    if (!(rawDt > 0 && rawDt < 5)) rawDt = .016;
    var dt = Math.min(.033, rawDt); last = ts;
    if (!S.paused) cityTime += dt;
    if (S.demo && S.demoEnding){
      S.demoRestartT -= dt;
      if (S.demoRestartT <= 0){
        newGame(true);
      }
    }
    if (S.running && !S.paused && !S.over){
      update(dt);
    } else if (!S.over && !S.paused){ _hGridValid = false; _zGridValid = false; updateTraffic(dt); updateHumans(dt); resolveCharVehicleOverlaps(); }
    syncAllMeshes(ts / 1000, dt);
    var shStep = window.__isMobilePerf ? 8 : 6;
    if (renderer.shadowMap && renderer.shadowMap.enabled && (_shTick++ % shStep) === 0) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    if ((_mmTick++ % 6) === 0 || !minimapCtx) updateMinimap();
  }catch(err){
    var b = document.getElementById('errBox');
    if (b && b.style.display !== 'block'){ b.style.display = 'block'; b.textContent = '3D view hit a snag: ' + err.message; }
  }
}

/* ---------------- UI buttons ---------------- */
var startPressed = false;
document.getElementById('btnStart').addEventListener('click', function(){
  if (startPressed) return;
  startPressed = true;
  document.getElementById('startOverlay').classList.add('hidden');
  /* Cleanly exit attract/demo mode and start a fresh real game with all counters reset */
  newGame(false);
  S.running = true;
  syncAmbientBed();
  playUiClickSound();
});
/* ---------------- Guide ---------------- */
var guideOpenedDuringPlay = false, guideWasPaused = false;
function openGuide(){
  var startHidden = document.getElementById('startOverlay').classList.contains('hidden');
  var inPlay = !!(S && S.running && !S.demo && !S.over && startHidden);
  guideOpenedDuringPlay = inPlay;
  if (inPlay){
    guideWasPaused = !!S.paused;
    if (!S.paused){
      S.paused = true;
      document.getElementById('btnPause').textContent = '▶ Resume';
    }
  }
  document.getElementById('guideOverlay').classList.remove('hidden');
  playUiClickSound();
}
function closeGuide(){
  document.getElementById('guideOverlay').classList.add('hidden');
  if (guideOpenedDuringPlay && S && !guideWasPaused && !S.over){
    S.paused = false;
    document.getElementById('btnPause').textContent = '⏸ Pause';
  }
  guideOpenedDuringPlay = false;
}
document.getElementById('btnGuide').addEventListener('click', openGuide);
document.getElementById('btnGuideHud').addEventListener('click', openGuide);
document.getElementById('btnGuideClose').addEventListener('click', closeGuide);
document.getElementById('btnGuideDone').addEventListener('click', closeGuide);
document.getElementById('guideOverlay').addEventListener('click', function(e){
  if (e.target === this) closeGuide();
});
window.addEventListener('keydown', function(e){
  if (e.key === 'Escape' && !document.getElementById('guideOverlay').classList.contains('hidden')) closeGuide();
});
document.getElementById('btnRestart').addEventListener('click', function(){
  document.getElementById('overOverlay').classList.add('hidden');
  startPressed = true;
  newGame(false); S.running = true; /* restart after game over: exactly one fresh world */
  syncAmbientBed();
});
document.getElementById('btnPause').addEventListener('click', function(){
  if (!S || S.over || S.demo) return;
  S.paused = !S.paused;
  this.textContent = S.paused ? '▶ Resume' : '⏸ Pause';
});
document.getElementById('btnSound').addEventListener('click', function(){
  soundOn = !soundOn; this.textContent = soundOn ? '🔊' : '🔇';
  syncAmbientBed();
});
document.getElementById('btnView').addEventListener('click', function(){
  if (S && S.demo) return;
  setViewMode(viewMode === 'fp' ? 'third' : 'fp');
  playUiClickSound();
});
/* ---------------- Boot ---------------- */
initThree();
newGame(true); // live attract/demo mode behind the start card
requestAnimationFrame(frame);
    // [JOHNNY FIVE] Extraction epilogue (new): read-only diagnostics so the
    // adapter/tests can prove the real Residential booted with locked values on
    // the engine-owned renderer/scene/camera, plus narrow test hooks used
    // only by Chromium automation to set up scenarios (teleport/grant/hp).
    // The hooks change no gameplay values; the mechanics under test still
    // run through the verbatim button handlers (doInfect/tryMutate/
    // doGrenade/gameOver/btnRestart).
    return {
      diagnostics: function () {
        var kinds = {}, zombieClasses = {};
        if (S) S.humans.forEach(function (h) { kinds[h.kind] = (kinds[h.kind] || 0) + 1; });
        if (S) S.zombies.forEach(function (z) { zombieClasses[z.cls] = (zombieClasses[z.cls] || 0) + 1; });
        return {
          totalHumans: totalHumans(),
          onFoot: S ? S.humans.length : 0,
          kinds: kinds,
          drivers: S ? S.traffic.filter(function (c) { return !c.driverGone; }).length : 0,
          traffic: S ? S.traffic.length : 0,
          trafficKinds: S ? S.traffic.concat(S.vehicles || []).reduce(function (m, c) { m[c.kind] = (m[c.kind] || 0) + 1; return m; }, {}) : {},
          vehicleKinds: S ? (S.vehicles || []).reduce(function (m, c) { m[c.kind] = (m[c.kind] || 0) + 1; return m; }, {}) : {},
          trafficPositions: S ? S.traffic.map(function (c) {
            return { kind: c.kind, dir: c.dir, roadIdx: c.roadIdx,
              pos: Math.round(c.pos), x: Math.round(c.x), y: Math.round(c.y),
              driverGone: !!c.driverGone, state: c.state };
          }) : [],
          minTrafficCenterGap: S && S.traffic.length > 1 ? Math.round(Math.min.apply(null,
            S.traffic.flatMap(function (a, i) {
              return S.traffic.slice(i + 1).map(function (b) { return dist(a, b); });
            }))) : null,
          infected: S ? S.infected : null,
          threat: S ? S.threat : null,
          demo: S ? !!S.demo : null,
          running: S ? !!S.running : null,
          over: S ? !!S.over : null,
          paused: S ? !!S.paused : null,
          outbreakStarted: S ? !!S.outbreakStarted : null,
          biomass: S ? S.biomass : null,
          bioEarned: S ? S.bioEarned : null,
          zombies: S ? S.zombies.length : 0,
          zombieClasses: zombieClasses,
          playerHp: S ? S.player.hp : null,
          playerCharacter: S && S.player.mesh ? (S.player.mesh.userData.character || ((S.player.mesh.userData.veinMat && S.player.mesh.userData.backNeckVeinMat) ? 'zone2-exact-v1.7' : null)) : null,
          playerHasBeacon: S ? !!S.player.beacon : null,
          playerMeshParts: S && S.player.mesh ? (function () {
            var n = 0; S.player.mesh.traverse(function () { n++; }); return n;
          })() : null,
          playerRadius: S ? S.player.r : null,
          policeWarnT: S ? (S.policeWarnT || 0) : null,
          dmgDirT: S ? (S.dmgDirT || 0) : null,
          ringMissT: S ? (S.player.ringMissT || 0) : null,
          boundaryBuilt: typeof buildNeighborhoodBoundary === 'function',
          kids: S ? S.humans.filter(function (h) { return !!h.isKid; }).length : 0,
          playgroundKids: S ? S.humans.filter(function (h) { return !!h.pgSlot; }).length : 0,
          playgroundSlots: S ? S.humans.filter(function (h) { return !!h.pgSlot; }).map(function (h) { return h.pgSlot; }).sort() : [],
          policeTotal: S ? (kinds.police || 0) + S.traffic.filter(function (c) { return c.kind === 'squad' && !c.driverGone; }).length : 0,
          mutateHighlights: S ? S.zombies.filter(function (z) { return !!z.mutateHighlightRing; }).length : 0,
          trafficBlockedMax: S ? S.traffic.reduce(function (m, c) { return Math.max(m, c.blockedT || 0); }, 0) : 0,
          endgameActive: S ? !!S.endgameActive : false,
          hiddenPeople: S ? hiddenPeopleCount() : 0,
          vehicleCrew: S ? (S.vehicles || []).reduce(function (n, v) {
            return n + (v.crewCount === undefined ? 2 : v.crewCount); }, 0) : 0,
          endgameDeployedVehicles: S ? (S.endgameDeployedVehicles || 0) : 0,
          grenades: S ? S.grenades.length : 0,
          gasClouds: S ? S.gasClouds.length : 0,
          shots: S ? S.shots.length : 0,
          humanShots: S ? S.humanShots : 0,
          humanHits: S ? S.humanHits : 0,
          sceneChildren: scene && scene.children ? scene.children.length : null,
          costs: { infector: COSTS.infector, runner: COSTS.runner, brutal: COSTS.brutal, mutator: COSTS.mutator },
          biomassCap: BIO_MAX,
          infectRange: INFECT_RANGE,
          hasRenderer: !!renderer, hasScene: !!scene, hasCamera: !!camera,
          _renderer: renderer, _scene: scene, _camera: camera
        };
      },
      testHooks: {
        teleportPlayerToNearest: function (kind) {
          if (!S) return null;
          var pool = kind === 'zombie' ? S.zombies
            : S.humans.filter(function (h) { return !kind || kind === 'human' || h.kind === kind; });
          var best = null, bd = 1e18;
          if (kind === 'police') {
            // Test-only police probe: find a clear player position around an
            // officer; the original player spawn may be behind a building.
            var removedZombies = S.zombies.length;
            S.zombies.forEach(function (z) { removeMesh(z); });
            S.zombies.length = 0;
            var bestPos = null;
            pool.forEach(function (h) {
              for (var radius of [100, 130, 160]) {
                for (var step = 0; step < 16; step++) {
                  var angle = step * Math.PI / 8;
                  var px = h.x + Math.cos(angle) * radius;
                  var py = h.y + Math.sin(angle) * radius;
                  if (px < 32 || py < 32 || px > WORLD.w - 32 || py > WORLD.h - 32) continue;
                  if (!hasBuildingLOS(h.x, h.y, px, py)) continue;
                  var d = Math.hypot(S.player.x - px, S.player.y - py);
                  if (d < bd) { best = h; bestPos = { x: px, y: py }; bd = d; }
                }
              }
            });
            if (!best || !bestPos) return { kind: 'police', lineOfSight: false, found: false, removedZombies: removedZombies };
            S.player.x = bestPos.x; S.player.y = bestPos.y;
            S.player.dir = Math.atan2(best.y - S.player.y, best.x - S.player.x);
            best.holdX = undefined; best.holdY = undefined;
            best.shotCd = 0; best.burstLeft = 0;
            return { kind: 'police', distance: Math.round(dist(S.player, best)),
              lineOfSight: hasBuildingLOS(best.x, best.y, S.player.x, S.player.y),
              found: true, removedZombies: removedZombies };
          }
          pool.forEach(function (e) {
            var d = dist(S.player, e);
            if (d < bd) { bd = d; best = e; }
          });
          if (!best) return null;
          S.player.x = best.x + 30; S.player.y = best.y;
          S.player.dir = Math.atan2(best.y - S.player.y, best.x - S.player.x);
          return { kind: best.kind || best.cls, distanceBefore: Math.round(bd) };
        },
        grantBiomass: function (n) {
          if (!S) return null;
          S.biomass = Math.min(BIO_MAX, S.biomass + n);
          refreshMutationButtons(); updateHUD();
          return S.biomass;
        },
        setPlayerDir: function (dir) {
          if (!S) return null;
          S.player.dir = dir;
          return S.player.dir;
        },
        teleportPlayerNearTraffic: function () {
          if (!S || !S.traffic.length) return null;
          var best = null, bd = 1e18;
          S.traffic.forEach(function (c) {
            var d = dist(S.player, c);
            if (d < bd) { bd = d; best = c; }
          });
          S.player.x = best.x + 70; S.player.y = best.y + 55;
          S.player.dir = Math.atan2(best.y - S.player.y, best.x - S.player.x);
          return { kind: best.kind, x: Math.round(best.x), y: Math.round(best.y),
            traffic: S.traffic.length };
        },
        teleportPlayerToEmptySpot: function () {
          if (!S) return null;
          var best = null, bestD = -1;
          for (var gx = 240; gx < WORLD.w - 200; gx += 160) {
            for (var gy = 240; gy < WORLD.h - 200; gy += 160) {
              var md = 1e18;
              S.humans.forEach(function (h) {
                var d = Math.hypot(h.x - gx, h.y - gy); if (d < md) md = d;
              });
              S.traffic.forEach(function (c) {
                if (!c.driverGone) {
                  var d = Math.hypot(c.x - gx, c.y - gy); if (d < md) md = d;
                }
              });
              if (md > bestD) { bestD = md; best = { x: gx, y: gy }; }
            }
          }
          S.player.x = best.x; S.player.y = best.y;
          return { x: best.x, y: best.y, nearestHumanOrDriver: Math.round(bestD) };
        },
        teleportPlayerTo: function (x, y) {
          if (!S) return null;
          S.player.x = x; S.player.y = y;
          return { x: S.player.x, y: S.player.y };
        },
        hurtPlayerFrom: function (x, y, dmg) {
          if (!S) return null;
          hurtPlayer(dmg || 3, x, y);
          return { hp: S.player.hp, dmgDirT: S.dmgDirT };
        },
        losProbe: function () {
          var b = buildings.filter(function (bb) { return bb.x > 100 && bb.y > 100 && bb.x + bb.w < WORLD.w - 100 && bb.y + bb.h < WORLD.h - 100; })[0];
          if (!b) return null;
          var cy = b.y + b.h / 2;
          return {
            building: { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.w), h: Math.round(b.h) },
            throughBuilding: hasBuildingLOS(b.x - 60, cy, b.x + b.w + 60, cy),
            openRoad: hasBuildingLOS(180, 180, 620, 180),
            shotThroughBuilding: (function () {
              var before = S.shots.length, hpBefore = S.player.hp;
              S.player.x = b.x + b.w + 40; S.player.y = cy;
              spawnShot(b.x - 60, cy, 0, 3, 'human', false, 'police');
              return { shotsBefore: before, hpBefore: hpBefore };
            })()
          };
        },
        setPlayerHp: function (hp) {
          if (!S) return null;
          S.player.hp = hp;
          return S.player.hp;
        },
        seedCleanupEndgame: function () {
          if (!S) return null;
          S.demo = false; S.over = false; S.paused = false;
          S.endgameActive = false; S.endgameStartedAt = 0; S.endgameDeployedVehicles = 0;
          triggerOutbreak(S.player.x, S.player.y);
          var car = null;
          for (var ti = S.traffic.length - 1; ti >= 0; ti--){
            var tc = S.traffic[ti];
            if (!car && tc.kind !== 'squad'){ car = tc; continue; }
            removeMesh(tc); S.traffic.splice(ti, 1);
          }
          if (!car && S.traffic.length) car = S.traffic[0];
          if (!car) return null;
          car.state = 'drive'; car.driverGone = false; car.flee = true; car.turn = null;
          S.player.x = Math.max(120, Math.min(WORLD.w - 120, car.x + 150));
          S.player.y = Math.max(120, Math.min(WORLD.h - 120, car.y + 120));
          S.player.hp = S.player.maxhp;
          var kept = 0;
          for (var hi = S.humans.length - 1; hi >= 0; hi--){
            var h = S.humans[hi];
            if (kept < 6){
              kept++;
              var pt = freeNear(S.player.x + (kept - 2.5) * 90, S.player.y - 180, 18);
              h.x = pt.x; h.y = pt.y; h.holdX = undefined; h.holdY = undefined;
              h.panicT = 6; h.shotCd = Math.max(h.shotCd || 0, 1);
            } else { removeMesh(h); S.humans.splice(hi, 1); }
          }
          for (var vi = S.vehicles.length - 1; vi >= 0; vi--){
            removeMesh(S.vehicles[vi]); S.vehicles.splice(vi, 1);
          }
          var squad = spawnVehicle('squad',
            freeNear(car.x - 220, car.y + 180, 20), { crewCount: 2, officersInside: 2, silent: true });
          var van = spawnVehicle('swatvan',
            freeNear(car.x + 260, car.y - 200, 20), { crewCount: 1, officersInside: 0, silent: true });
          van.deployed = true; van.parked = true; van.doorsOpen = true; van.speed = 0;
          var jeep = spawnVehicle('jeep',
            freeNear(car.x - 280, car.y - 220, 20), { crewCount: 2, officersInside: 2, silent: true });
          for (var zi = S.zombies.length - 1; zi >= 0; zi--){
            removeMesh(S.zombies[zi]); S.zombies.splice(zi, 1);
          }
          for (var zn = 0; zn < 34; zn++){
            var cls = zn < 24 ? 'standard' : zn < 30 ? 'infector' : zn < 32 ? 'runner' : 'brutal';
            var ang = zn / 34 * Math.PI * 2;
            var zp = freeNear(S.player.x + Math.cos(ang) * 260,
              S.player.y + Math.sin(ang) * 260, 18);
            S.zombies.push(makeZombie(cls, zp.x, zp.y));
          }
          S.infected = 138; S.threat = 4; S.biomass = BIO_MAX;
          S.spawnTimer = 999;
          endgameCleanup(0.016);
          updateHUD();
          return { totalHumans: totalHumans(), onFoot: S.humans.length,
            drivers: S.traffic.filter(function (c) { return !c.driverGone; }).length,
            vehicleCrew: hiddenPeopleCount() -
              S.traffic.filter(function (c) { return !c.driverGone && (c.state === 'drive' || c.state === 'abandoning'); }).length,
            endgameActive: !!S.endgameActive, infected: S.infected };
        },
        stepSim: function (seconds) {
          if (!S) return null;
          var steps = Math.max(1, Math.round((seconds || 1) * 30));
          for (var i = 0; i < steps && !S.over; i++){
            S.player.hp = S.player.maxhp;
            update(1 / 30);
          }
          return { totalHumans: totalHumans(), onFoot: S.humans.length,
            hidden: hiddenPeopleCount(), over: !!S.over,
            endgameActive: !!S.endgameActive, infected: S.infected };
        }
      }
    };
  }
  // ---- End verbatim Residential runtime ----

  function assertLocked(ctx, diag) {
    var L = ctx.locked;
    if (!L) throw new Error('Residential zone requires ctx.locked from the engine');
    var checks = [
      ['population', L.population, 150], ['biomassCap', L.biomassCap, diag.biomassCap],
      ['costs.infector', L.costs.infector, diag.costs.infector],
      ['costs.runner', L.costs.runner, diag.costs.runner],
      ['costs.mutator', L.costs.mutator, diag.costs.mutator],
      ['costs.brute/brutal', L.costs.brute, diag.costs.brutal],
      ['infectRange', L.infectRange, diag.infectRange],
      ['totalHumans', L.population, diag.totalHumans]
    ];
    for (var i = 0; i < checks.length; i++) {
      if (checks[i][1] !== checks[i][2])
        throw new Error('Residential locked-value mismatch ' + checks[i][0] +
          ': engine=' + checks[i][1] + ' residential=' + checks[i][2]);
    }
    if (JSON.stringify(L.threat) !== '[10,20,30,40]')
      throw new Error('Residential locked-value mismatch threat: ' + JSON.stringify(L.threat));
  }

  function createResidentialZone(deps) {
    deps = deps || {};
    var active = null;

    function teardown(state) {
      if (!state || state.disposed) return;
      state.disposed = true;
      state.pendingFrame = null;
      state.timers.forEach(function (t) { clearTimeout(t); clearInterval(t); });
      state.timers.clear();
      state.listeners.forEach(function (l) {
        try { state.win.removeEventListener(l.type, l.fn, l.opts); } catch (_) {}
      });
      state.listeners = [];
      // Engine-owned AudioContext (shell item 49): suspend, never close —
      // it outlives the zone and the shell closes it at shutdown. Closing
      // a context with scheduled Residential nodes produced InvalidStateError
      // page errors in Chromium; suspend stops the ambient bed cleanly
      // and Residential resumes it on next start.
      if (state.engineAudioContext && state.engineAudioContext.suspend &&
          state.engineAudioContext.state === 'running') {
        try {
          var sp = state.engineAudioContext.suspend();
          if (sp && sp.catch) sp.catch(function () {});
        } catch (_) {}
      }
      state.audioContexts.forEach(function (ac) {
        try {
          if (ac.close && ac.state !== 'closed') {
            var p = ac.close();
            if (p && p.catch) p.catch(function () {});
          }
        } catch (_) {}
      });
      state.audioContexts = [];
      // Engine-owned scene: dispose + remove only the children Residential added
      // (baseline children, if any, are left untouched), then restore the
      // scene background/fog snapshot. The engine renderer/canvas are
      // NEVER disposed, force-lost or removed here — they outlive the zone.
      if (state.engineScene) {
        var scene = state.engineScene;
        var baseline = state.baselineChildren || [];
        var residentialChildren = (scene.children || []).filter(function (c) {
          return baseline.indexOf(c) === -1;
        });
        residentialChildren.forEach(function (child) {
          if (child.traverse) child.traverse(function (obj) {
            if (obj.geometry && obj.geometry.dispose) obj.geometry.dispose();
            var mats = Array.isArray(obj.material) ? obj.material : (obj.material ? [obj.material] : []);
            mats.forEach(function (m) {
              if (m.map && m.map.dispose) m.map.dispose();
              if (m.dispose) m.dispose();
            });
          });
          else {
            if (child.geometry && child.geometry.dispose) child.geometry.dispose();
            if (child.material && child.material.dispose) child.material.dispose();
          }
          scene.remove(child);
        });
        if (state.snapshot) {
          scene.background = state.snapshot.background;
          scene.fog = state.snapshot.fog;
        }
      }
      if (state.gpuResources) {
        state.gpuResources.forEach(function (res) {
          try { if (res.dispose) res.dispose(); } catch (_) {}
        });
        state.gpuResources.clear();
      }
      if (state.placeholder && state.placeholder.remove) state.placeholder.remove();
      state.placeholder = null; state.facade = null;
      // Restore engine camera + renderer settings Residential changed in initThree
      // (fov/near/far, pixel ratio, tone mapping, shadow map) to baseline.
      if (state.snapshot && state.engineCamera) {
        var cam = state.engineCamera, cs = state.snapshot.camera;
        cam.fov = cs.fov; cam.aspect = cs.aspect; cam.near = cs.near; cam.far = cs.far;
        if (cs.position && cam.position) {
          cam.position.x = cs.position.x; cam.position.y = cs.position.y; cam.position.z = cs.position.z;
        }
        if (cs.quaternion && cam.quaternion) {
          cam.quaternion.x = cs.quaternion.x; cam.quaternion.y = cs.quaternion.y;
          cam.quaternion.z = cs.quaternion.z; cam.quaternion.w = cs.quaternion.w;
        }
        if (cam.updateProjectionMatrix) cam.updateProjectionMatrix();
      }
      if (state.snapshot && state.engineRenderer) {
        var r = state.engineRenderer, rs = state.snapshot.renderer;
        if (rs.pixelRatio !== null && r.setPixelRatio) r.setPixelRatio(rs.pixelRatio);
        r.toneMapping = rs.toneMapping;
        r.toneMappingExposure = rs.toneMappingExposure;
        r.outputColorSpace = rs.outputColorSpace;
        if (rs.shadowMap && r.shadowMap) {
          r.shadowMap.enabled = rs.shadowMap.enabled;
          r.shadowMap.type = rs.shadowMap.type;
          r.shadowMap.autoUpdate = rs.shadowMap.autoUpdate;
          r.shadowMap.needsUpdate = true;
        }
      }
      if (state.shadow) state.shadow.innerHTML = '';
      if (state.host) { state.host.innerHTML = ''; if (state.host.remove) state.host.remove(); }
      if (active === state) active = null;
    }

    var definition = {
      id: 'residential',
      // [ORIN a804ce1] Residential uses the engine-owned renderer/scene/camera;
      // it renders through them inside its own frame (drivesRender) and
      // hides the shell diagnostic UI while active (hidesShellUi).
      ownsRenderer: false,
      drivesRender: true,
      hidesShellUi: true,
      // Presentation only — no locked keys (engine rejects overrides).
      config: { presentation: 'residential', district: 'zone-2' },
      build: function (ctx) {
        if (active && !active.disposed) throw new Error('Residential zone already active');
        var doc = deps.document || ctx.document || (root && root.document);
        var win = deps.window || ctx.window || root;
        var THREE = deps.THREE || ctx.THREE || (root && root.THREE);
        if (!doc || !win || !THREE || typeof doc.createElement !== 'function')
          throw new Error('Residential zone requires a browser document/window/THREE; refusing to fake a load');
        var engineRenderer = deps.renderer || ctx.renderer || null;
        var engineScene = deps.scene || ctx.scene || null;
        var engineCamera = deps.camera || ctx.camera || null;
        if (!engineRenderer || !engineScene || !engineCamera)
          throw new Error('Residential zone requires engine-owned renderer/scene/camera via ctx; ' +
            'refusing to create a second WebGL context');

        var mount = deps.mount || ctx.mount || null;
        var host;
        if (mount) {
          host = doc.createElement('div');
          host.className = 'residential-zone-host';
          mount.appendChild(host);
        } else {
          host = doc.createElement('div');
          host.className = 'residential-zone-host';
          doc.body.appendChild(host);
        }
        // The engine canvas shows through the shadow host: Residential CSS paints
        // :host opaque (it used to own the canvas), so force transparency.
        if (host.style) host.style.background = 'transparent';
        var shadow = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
        shadow.innerHTML = '<style>' + RESIDENTIAL_CSS + '</style>' + RESIDENTIAL_HTML;

        var state = {
          disposed: false, host: host, shadow: shadow, win: win, runtime: null,
          listeners: [], timers: new Set(), audioContexts: [],
          engineRenderer: engineRenderer, engineScene: engineScene,
          engineCamera: engineCamera, facade: null, placeholder: null,
          rendererCreations: 0, sceneCreations: 0, cameraCreations: 0,
          baselineChildren: (engineScene.children || []).slice(),
          gpuResources: new Set(),
          engineAudioContext: deps.audioContext ||
            (ctx.audio && ctx.audio.context ? ctx.audio.context() : null),
          snapshot: {
            background: engineScene.background,
            fog: engineScene.fog || null,
            camera: {
              fov: engineCamera.fov, aspect: engineCamera.aspect,
              near: engineCamera.near, far: engineCamera.far,
              position: engineCamera.position ? {
                x: engineCamera.position.x, y: engineCamera.position.y,
                z: engineCamera.position.z } : null,
              quaternion: engineCamera.quaternion ? {
                x: engineCamera.quaternion.x, y: engineCamera.quaternion.y,
                z: engineCamera.quaternion.z, w: engineCamera.quaternion.w } : null
            },
            renderer: {
              pixelRatio: engineRenderer.getPixelRatio ? engineRenderer.getPixelRatio() : null,
              toneMapping: engineRenderer.toneMapping,
              toneMappingExposure: engineRenderer.toneMappingExposure,
              outputColorSpace: engineRenderer.outputColorSpace,
              shadowMap: engineRenderer.shadowMap ? {
                enabled: engineRenderer.shadowMap.enabled,
                type: engineRenderer.shadowMap.type,
                autoUpdate: engineRenderer.shadowMap.autoUpdate } : null
            }
          },
          pendingFrame: null, ts: 0, frames: 0
        };
        active = state;
        // Register rollback BEFORE starting the runtime so a partial-build
        // failure still removes listeners/DOM/GPU resources.
        ctx.registerCleanup(function () { teardown(state); });
        ctx.registerResource(function () { teardown(state); }, 'residential runtime');

        var localWindowProps = {};
        var winProxy = new Proxy(win, {
          get: function (target, prop) {
            if (prop === 'addEventListener') return function (type, fn, opts) {
              state.listeners.push({ type: type, fn: fn, opts: opts });
              return target.addEventListener(type, fn, opts);
            };
            if (prop === 'removeEventListener') return function (type, fn, opts) {
              state.listeners = state.listeners.filter(function (l) {
                return !(l.type === type && l.fn === fn);
              });
              return target.removeEventListener(type, fn, opts);
            };
            if (prop === 'AudioContext' || prop === 'webkitAudioContext') {
              var RealAC = target[prop];
              if (!RealAC) return RealAC;
              return function () {
                if (state.engineAudioContext) return state.engineAudioContext;
                var ac = new RealAC();
                state.audioContexts.push(ac);
                return ac;
              };
            }
            if (typeof prop === 'string' && prop.indexOf('__') === 0)
              return localWindowProps[prop];
            var v = Reflect.get(target, prop, target);
            return typeof v === 'function' ? v.bind(target) : v;
          },
          set: function (target, prop, value) {
            if (typeof prop === 'string' && prop.indexOf('__') === 0) {
              localWindowProps[prop] = value; return true;
            }
            return Reflect.set(target, prop, value, target);
          },
          has: function (target, prop) {
            if (typeof prop === 'string' && prop.indexOf('__') === 0)
              return prop in localWindowProps;
            return prop in target;
          }
        });
        var docProxy = new Proxy(doc, {
          get: function (target, prop) {
            if (prop === 'getElementById') return function (id) {
              if (shadow.getElementById) return shadow.getElementById(id);
              return shadow.querySelector ? shadow.querySelector('#' + id) : null;
            };
            var v = Reflect.get(target, prop, target);
            return typeof v === 'function' ? v.bind(target) : v;
          }
        });
        // [ORIN a804ce1] Single-context injection: Residential's verbatim
        // constructor calls receive the engine-owned objects. The renderer
        // facade delegates everything to the engine renderer except
        // domElement, which is a hidden placeholder — Residential appends it to
        // its #gl holder, and the real engine canvas must never be moved
        // into (or removed from) the shadow DOM.
        var THREEProxy = Object.create(THREE);
        // Track every Residential-created geometry/material/texture so teardown
        // disposes GPU resources even for meshes already removed from the
        // scene during gameplay (parts pool, cleared waves, husks).
        Object.keys(THREE).forEach(function (key) {
          if (!/(Geometry|Material|Texture)$/.test(key)) return;
          var Real = THREE[key];
          if (typeof Real !== 'function') return;
          THREEProxy[key] = function () {
            var inst = new (Function.prototype.bind.apply(
              Real, [null].concat([].slice.call(arguments))))();
            state.gpuResources.add(inst);
            return inst;
          };
        });
        THREEProxy.WebGLRenderer = function () {
          state.rendererCreations++;
          if (!state.facade) {
            state.placeholder = doc.createElement('div');
            state.placeholder.className = 'residential-engine-canvas-placeholder';
            if (state.placeholder.style) state.placeholder.style.display = 'none';
            state.facade = new Proxy(engineRenderer, {
              get: function (target, prop) {
                if (prop === 'domElement') return state.placeholder;
                var v = Reflect.get(target, prop, target);
                return typeof v === 'function' ? v.bind(target) : v;
              },
              set: function (target, prop, value) {
                return Reflect.set(target, prop, value, target);
              }
            });
          }
          return state.facade;
        };
        THREEProxy.Scene = function () {
          state.sceneCreations++;
          return engineScene;
        };
        THREEProxy.PerspectiveCamera = function (fov, aspect, near, far) {
          state.cameraCreations++;
          if (fov !== undefined) engineCamera.fov = fov;
          if (aspect !== undefined) engineCamera.aspect = aspect;
          if (near !== undefined) engineCamera.near = near;
          if (far !== undefined) engineCamera.far = far;
          if (engineCamera.updateProjectionMatrix) engineCamera.updateProjectionMatrix();
          return engineCamera;
        };

        var env = {
          window: winProxy, document: docProxy, THREE: THREEProxy,
          requestAnimationFrame: function (cb) { state.pendingFrame = cb; return 1; },
          cancelAnimationFrame: function () { state.pendingFrame = null; },
          setTimeout: function (fn, ms) {
            var t = setTimeout(function () { state.timers.delete(t); if (!state.disposed) fn(); }, ms);
            state.timers.add(t); return t;
          },
          setInterval: function (fn, ms) {
            var t = setInterval(function () { if (!state.disposed) fn(); }, ms);
            state.timers.add(t); return t;
          },
          clearTimeout: function (t) { state.timers.delete(t); clearTimeout(t); },
          clearInterval: function (t) { state.timers.delete(t); clearInterval(t); },
          performance: (win && win.performance) || (typeof performance !== 'undefined' ? performance : { now: function () { return Date.now(); } })
        };

        try {
          state.runtime = (deps.runtime || residentialRuntime)(env);
          var diag = state.runtime.diagnostics();
          assertLocked(ctx, diag);
          if (!diag.hasRenderer || !diag.hasScene || !diag.hasCamera)
            throw new Error('Residential runtime booted without renderer/scene/camera');
          if (diag._renderer !== state.facade || diag._scene !== engineScene ||
              diag._camera !== engineCamera)
            throw new Error('Residential runtime is not on the engine-owned renderer/scene/camera');
        } catch (e) {
          teardown(state);
          throw e;
        }
        ctx.residentialDiagnostics = function () { return definition.diagnostics(); };
      },
      update: function (dt) {
        if (!active || active.disposed) return;
        active.ts += Math.max(0, dt || 0.016) * 1000;
        var cb = active.pendingFrame;
        active.pendingFrame = null;
        if (cb) { active.frames++; cb(active.ts); }
      },
      cleanup: function () { if (active) teardown(active); },
      testHooks: function () {
        return active && active.runtime ? active.runtime.testHooks : null;
      },
      diagnostics: function () {
        if (!active || !active.runtime) return null;
        var d = active.runtime.diagnostics();
        d.rendererIsEngineFacade = d._renderer === active.facade;
        d.sceneIsEngine = d._scene === active.engineScene;
        d.cameraIsEngine = d._camera === active.engineCamera;
        delete d._renderer; delete d._scene; delete d._camera;
        d.frames = active.frames;
        d.listeners = active.listeners.length;
        d.timers = active.timers.size;
        d.audioContexts = active.audioContexts.length;
        d.usesEngineAudio = !!active.engineAudioContext;
        // Exactly one real renderer/context serves Residential: the engine's.
        d.renderers = 1;
        d.rendererCreations = active.rendererCreations;
        d.sceneCreations = active.sceneCreations;
        d.cameraCreations = active.cameraCreations;
        d.baselineSceneChildren = active.baselineChildren.length;
        d.gpuTracked = active.gpuResources ? active.gpuResources.size : 0;
        var info = active.engineRenderer && active.engineRenderer.info;
        if (info) {
          d.rendererGeometries = info.memory ? info.memory.geometries : null;
          d.rendererTextures = info.memory ? info.memory.textures : null;
          d.rendererDrawCalls = info.render ? info.render.calls : null;
          d.rendererTriangles = info.render ? info.render.triangles : null;
        }
        return d;
      }
    };
    return definition;
  }

  if (typeof module !== 'undefined' && module.exports)
    module.exports = { createResidentialZone: createResidentialZone };
  if (root) {
    root.ResidentialZoneFactory = createResidentialZone;
    if (root.THREE) root.ResidentialZone = createResidentialZone({ THREE: root.THREE, window: root, document: root.document });
  }
})(typeof window !== 'undefined' ? window : null);
