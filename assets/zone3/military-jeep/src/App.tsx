/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Crosshair,
  Navigation,
  Pause,
  Play,
  Repeat,
  RotateCcw,
} from 'lucide-react';
import {
  initJeepScene,
  type JeepSceneController,
  type SceneSnapshot,
} from './scene/buildScene';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<JeepSceneController | null>(null);

  const [snapshot, setSnapshot] = useState<SceneSnapshot>({
    phase: 'IDLE',
    paused: false,
    autoLoop: false,
  });
  const [dockOpen, setDockOpen] = useState(true);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const controller = initJeepScene(
      el,
      (next) => {
        setSnapshot(next);
      },
      (lost) => {
        setContextLost(lost);
      },
    );
    controllerRef.current = controller;

    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();
      if (key === 'h') {
        setDockOpen((prev) => !prev);
      } else if (key === 'r') {
        controllerRef.current?.resetView();
      } else if (key === ' ') {
        e.preventDefault();
        controllerRef.current?.togglePause();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const phaseColor =
    snapshot.phase === 'FIRING'
      ? 'text-[#f4a242]'
      : snapshot.phase === 'AIMING'
        ? 'text-[#e5c158]'
        : snapshot.phase === 'DRIVING'
          ? 'text-[#b8d474]'
          : 'text-[#e5e2d8]';

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#c8dce9] font-sans">
      {/* Isolated WebGL canvas container — never re-rendered by React HUD updates */}
      <div
        ref={mountRef}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D viewer of a military jeep with driver and standing gunner turret"
      />

      {/* Compact Top-Left title & phase label (no backdrop-filter, no static pills, no pulsing dots) */}
      <header className="pointer-events-none fixed top-3 left-3 z-10 max-w-[92vw]">
        <div className="pointer-events-auto rounded-lg bg-[#161913]/82 px-3 py-1.5 shadow-md border border-white/12">
          <h1 className="font-display text-base sm:text-xl font-bold tracking-wide text-[#f4f1e8] leading-tight whitespace-nowrap">
            Military Jeep — Driver &amp; Gunner
          </h1>
          <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums tracking-wider text-[#c5c2b4]">
            <span>Phase</span>
            <span className={`font-semibold ${phaseColor}`}>
              {snapshot.paused ? 'PAUSED' : snapshot.phase}
            </span>
            {snapshot.autoLoop && (
              <>
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <span className="text-[#e5c158]">Loop On</span>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Ultra-compact single-row bottom control dock */}
      <div className="dock-transition fixed bottom-2.5 left-1/2 z-10 -translate-x-1/2 max-w-[98vw]">
        {dockOpen ? (
          <nav
            aria-label="Simulation controls"
            className="flex flex-nowrap items-center justify-center gap-1 sm:gap-1.5 rounded-lg bg-[#161913]/88 p-1 sm:p-1.5 shadow-xl border border-white/14"
          >
            <button
              type="button"
              onClick={() => controllerRef.current?.triggerDrive()}
              className={`flex min-h-[36px] items-center justify-center gap-1 sm:gap-1.5 rounded-md px-2.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-display font-bold tracking-wider whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b8d474] ${
                snapshot.phase === 'DRIVING' && !snapshot.paused
                  ? 'bg-[#647831] text-white border border-[#96b050]/65'
                  : 'bg-[#2a3022] text-[#f2f0e9] border border-white/12 hover:bg-[#3a432e]'
              }`}
            >
              <Navigation className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>DRIVE</span>
            </button>

            <button
              type="button"
              onClick={() => controllerRef.current?.triggerAimFire()}
              className={`flex min-h-[36px] items-center justify-center gap-1 sm:gap-1.5 rounded-md px-2.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-display font-bold tracking-wider whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4a242] ${
                (snapshot.phase === 'AIMING' || snapshot.phase === 'FIRING') && !snapshot.paused
                  ? 'bg-[#c96e1d] text-white border border-[#f5b064]/70'
                  : 'bg-[#362c20] text-[#f8e7cf] border border-[#d9922b]/35 hover:bg-[#4e3d28]'
              }`}
            >
              <Crosshair className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>AIM / FIRE</span>
            </button>

            <button
              type="button"
              onClick={() => controllerRef.current?.toggleAutoLoop()}
              aria-pressed={snapshot.autoLoop}
              className={`flex min-h-[36px] items-center justify-center gap-1 sm:gap-1.5 rounded-md px-2.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-display font-bold tracking-wider whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c158] ${
                snapshot.autoLoop
                  ? 'bg-[#8f7426] text-white border border-[#e5c158]/65'
                  : 'bg-[#272a22] text-[#ebe8de] border border-white/12 hover:bg-[#373b2f]'
              }`}
            >
              <Repeat className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>AUTO LOOP</span>
            </button>

            <button
              type="button"
              onClick={() => controllerRef.current?.togglePause()}
              aria-pressed={snapshot.paused}
              className={`flex min-h-[36px] items-center justify-center gap-1 sm:gap-1.5 rounded-md px-2.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-display font-bold tracking-wider whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5e2d8] ${
                snapshot.paused
                  ? 'bg-[#e5e2d8] text-[#171a14] border border-white'
                  : 'bg-[#272a22] text-[#ebe8de] border border-white/12 hover:bg-[#373b2f]'
              }`}
            >
              {snapshot.paused ? (
                <>
                  <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>PLAY</span>
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>PAUSE</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => controllerRef.current?.resetView()}
              aria-label="Reset camera view"
              title="Reset camera view (R)"
              className="flex min-h-[36px] min-w-[34px] items-center justify-center rounded-md bg-[#23261f] px-1.5 text-[#d8d4c5] border border-white/12 hover:bg-[#33372d] hover:text-white transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9922b]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setDockOpen(false)}
              aria-label="Hide controls"
              title="Hide controls (H)"
              className="flex min-h-[36px] min-w-[30px] items-center justify-center rounded-md bg-[#23261f] px-1 text-[#c8c4b5] border border-white/12 hover:bg-[#33372d] hover:text-white transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9922b]"
            >
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </nav>
        ) : (
          <button
            type="button"
            onClick={() => setDockOpen(true)}
            className="flex items-center gap-1 rounded-md bg-[#161913]/84 px-2.5 py-1 text-[11px] font-medium tracking-wide text-[#e5e2d8] border border-white/14 hover:bg-[#252a1f] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9922b]"
            title="Show controls (H)"
          >
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Controls</span>
          </button>
        )}
      </div>

      {/* Discrete orbit hint on wide viewports */}
      <div className="pointer-events-none fixed bottom-2.5 right-3 z-10 hidden lg:block text-[11px] font-medium text-[#2c3322]/75">
        Drag to orbit · Scroll to zoom
      </div>

      {/* WebGL Context Lost safety overlay */}
      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#161913]/92 p-6 text-center">
          <div className="max-w-sm rounded-xl border border-white/15 bg-[#22261e] p-6 shadow-2xl">
            <h2 className="font-display text-xl font-bold text-[#f4f1e8]">
              3D Graphics Context Paused
            </h2>
            <p className="mt-2 text-sm text-[#c8c4b5]">
              Your browser temporarily paused WebGL rendering. It should resume automatically in a moment.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
