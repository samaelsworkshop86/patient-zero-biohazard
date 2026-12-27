// [JOHNNY FIVE] Exact Zones 1/2 procedural audio for Zone 3 staging.
// Mechanically extracted from zones/city.js lines 790-1568; the same slice
// is byte-identical in zones/residential.js lines 877-1655
// (sha256 a3f918a697e78173ef565ec3c51649775f25e100b9f5ffd39bb522430f666f06).
// Adaptations only: IIFE wrapper, injected engine AudioContext, explicit
// Zone 3 state object, sound toggle/stats, and exported event functions.
// No sound synthesis, gain, timing, or event recipe was rewritten.
(function () {
'use strict';
var S = { demo: false, running: true, over: false };
var injectedContext = null;
function AudioContextCtor() {
  if (injectedContext) return injectedContext;
  var Ctor = window.AudioContext || window.webkitAudioContext;
  return new Ctor();
}
var AC = null, soundOn = true, _infectNoiseBuf = null, _lastInfectSfx = 0;
var _sfxNoiseBuf = null, _lastSfxTime = {}, _ambientBed = null;
function getAudioCtx(){
  if (!soundOn || (S && S.demo)) return null;
  try{
    if (!AC) AC = new AudioContextCtor();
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
    if (!AC) AC = new AudioContextCtor();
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


var stats = {};
function counted(name, fn) {
  return function () {
    stats[name] = (stats[name] || 0) + 1;
    return fn.apply(null, arguments);
  };
}
window.PZLegacyAudio = {
  init: function (context) { injectedContext = context || null; },
  setState: function (state) {
    if (!state) return;
    S.demo = !!state.demo; S.running = state.running !== false; S.over = !!state.over;
  },
  unlock: function () {
    var ctx = getAudioCtx();
    if (ctx && ctx.state === 'suspended') ctx.resume();
    syncAmbientBed();
    return ctx ? ctx.state : 'unavailable';
  },
  toggle: function () {
    soundOn = !soundOn;
    syncAmbientBed();
    return soundOn;
  },
  isOn: function () { return soundOn; },
  stats: function () { return Object.assign({}, stats); },
  contextState: function () { return AC ? AC.state : 'not-created'; },
  stop: function () { stopAmbientBed(); },
  gunshot: counted('gunshot', playGunshotSound),
  explosion: counted('explosion', playExplosionSound),
  grenadeLaunch: counted('grenadeLaunch', playGrenadeLaunchSound),
  deny: counted('deny', playDenyBlipSound),
  infectWhiff: counted('infectWhiff', playInfectWhiffSound),
  bruteWindup: counted('bruteWindup', playBruteWindupSound),
  bruteImpact: counted('bruteImpact', playBruteImpactSound),
  mutate: counted('mutate', playMutateSound),
  mutateDenied: counted('mutateDenied', playMutateDeniedSound),
  outbreak: counted('outbreak', playOutbreakAlarmSound),
  threatRise: counted('threatRise', playThreatRiseSound),
  severe: counted('severe', playSevereAlarmSound),
  vehicleSpawn: counted('vehicleSpawn', playVehicleSpawnSound),
  deploy: counted('deploy', playDeploySound),
  honk: counted('honk', playCarHonkSound),
  humanKilled: counted('humanKilled', playHumanKilledSound),
  uiClick: counted('uiClick', playUiClickSound),
  win: counted('win', playWinSound),
  lose: counted('lose', playLoseSound),
  infect: counted('infect', playInfectSound),
  syncAmbient: syncAmbientBed
};
})();
