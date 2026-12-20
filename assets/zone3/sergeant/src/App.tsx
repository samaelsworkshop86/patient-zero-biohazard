/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { mountSergeantViewer, type SergeantViewerHandle } from './three/scene';
import type { AnimationPhase } from './three/sergeant';

const PHASE_PILL_STYLES: Record<AnimationPhase, string> = {
  MARCH: 'bg-[#256638] shadow-[0_6px_18px_rgba(37,102,56,0.28)]',
  'POINT / MOVE OUT': 'bg-[#9e5d06] shadow-[0_6px_18px_rgba(158,93,6,0.3)]',
  ATTACK: 'bg-[#bd490e] shadow-[0_6px_18px_rgba(189,73,14,0.3)]',
  'AIM / SHOOT': 'bg-[#a6241d] shadow-[0_6px_18px_rgba(166,36,29,0.32)]',
};

const PHASE_BUTTONS: Array<{
  index: number;
  phase: AnimationPhase;
  label: string;
  activeClass: string;
}> = [
  {
    index: 0,
    phase: 'MARCH',
    label: 'MARCH',
    activeClass: 'bg-[#256638] border-[#1c4f2b] text-white shadow-[0_3px_10px_rgba(37,102,56,0.28)]',
  },
  {
    index: 1,
    phase: 'POINT / MOVE OUT',
    label: 'MOVE OUT',
    activeClass: 'bg-[#9e5d06] border-[#7c4804] text-white shadow-[0_3px_10px_rgba(158,93,6,0.28)]',
  },
  {
    index: 2,
    phase: 'ATTACK',
    label: 'ATTACK',
    activeClass: 'bg-[#bd490e] border-[#96380a] text-white shadow-[0_3px_10px_rgba(189,73,14,0.28)]',
  },
  {
    index: 3,
    phase: 'AIM / SHOOT',
    label: 'AIM/SHOOT',
    activeClass: 'bg-[#a6241d] border-[#821b15] text-white shadow-[0_3px_10px_rgba(166,36,29,0.3)]',
  },
];

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<SergeantViewerHandle | null>(null);

  const [phase, setPhase] = useState<AnimationPhase>('MARCH');
  const [autoLoop, setAutoLoop] = useState(true);
  const [paused, setPaused] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const handle = mountSergeantViewer(container, {
      onPhaseChange: (nextPhase) => {
        setPhase(nextPhase);
      },
      onFirstInteract: () => {
        setHasInteracted(true);
      },
      onContextLost: (lost) => {
        setContextLost(lost);
      },
    });
    viewerRef.current = handle;

    return () => {
      viewerRef.current = null;
      handle.dispose();
    };
  }, []);

  const handleSelectPhase = (index: number, nextPhase: AnimationPhase) => {
    setAutoLoop(false);
    setPaused(false);
    setPhase(nextPhase);
    viewerRef.current?.selectPhase(index);
  };

  const handleToggleAutoLoop = () => {
    const next = !autoLoop;
    setAutoLoop(next);
    viewerRef.current?.setAutoLoop(next);
  };

  const handleTogglePause = () => {
    const next = !paused;
    setPaused(next);
    viewerRef.current?.setPaused(next);
  };

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#eaebee]">
      {/* Dedicated WebGL container isolated from React state updates */}
      <div
        ref={mountRef}
        className="fixed inset-0 h-full w-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D Sergeant model"
      />

      {/* Minimal HUD overlay: Title + color-coded top-center Status Pill */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-10 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6 sm:pt-5">
        <div className="mx-auto flex flex-col items-center gap-1.5 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-4">
          <h1 className="font-display text-lg font-bold tracking-wide text-[#1f2428] whitespace-nowrap sm:justify-self-start sm:text-2xl">
            Sergeant 3D Viewer
          </h1>

          <div
            role="status"
            aria-live="polite"
            className={`font-display inline-flex min-w-[148px] items-center justify-center rounded-full px-6 py-1.5 text-xl font-bold tracking-[0.12em] whitespace-nowrap text-white transition-colors duration-200 sm:min-w-[176px] sm:px-9 sm:py-2 sm:text-2xl ${PHASE_PILL_STYLES[phase]}`}
          >
            {phase}
          </div>

          <div className="hidden sm:block" aria-hidden="true" />
        </div>
      </header>

      {/* Fixed bottom mobile-friendly control bar + subtle orbit hint above it */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 flex flex-col items-center px-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-5">
        <p
          className={`mb-1.5 text-xs font-medium tracking-wide text-[#464d54] transition-opacity duration-300 sm:text-sm ${
            hasInteracted ? 'opacity-50' : 'opacity-85'
          }`}
        >
          Drag to orbit
        </p>

        <nav
          aria-label="Animation phase and playback controls"
          onPointerDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          className="pointer-events-auto w-full max-w-[540px] rounded-2xl border border-[#cfd5dc] bg-[#f7f8fa] p-2 shadow-[0_10px_28px_rgba(24,29,34,0.14)] sm:p-2.5"
        >
          {/* Row 1: Four phase hold buttons */}
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
            {PHASE_BUTTONS.map((btn) => {
              const isActive = phase === btn.phase;
              return (
                <button
                  key={btn.label}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleSelectPhase(btn.index, btn.phase)}
                  className={`font-display flex min-h-[48px] cursor-pointer touch-manipulation items-center justify-center rounded-xl border px-1.5 text-[14px] font-bold tracking-[0.06em] whitespace-nowrap transition active:scale-[0.97] sm:px-3 sm:text-base ${
                    isActive
                      ? btn.activeClass
                      : 'border-[#d3d9e0] bg-white text-[#1f2428] hover:border-[#b7c0ca] hover:bg-[#eef1f4]'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>

          {/* Row 2: AUTO LOOP toggle & PAUSE / PLAY */}
          <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:mt-2 sm:gap-2">
            <button
              type="button"
              aria-pressed={autoLoop}
              onClick={handleToggleAutoLoop}
              className={`font-display flex min-h-[48px] cursor-pointer touch-manipulation items-center justify-center rounded-xl border px-3 text-[15px] font-bold tracking-[0.08em] whitespace-nowrap transition active:scale-[0.98] sm:text-base ${
                autoLoop
                  ? 'border-[#182026] bg-[#1f2428] text-white shadow-[0_3px_10px_rgba(31,36,40,0.22)]'
                  : 'border-[#cfd5dc] bg-[#e5e8ec] text-[#444b52] hover:border-[#b7c0ca] hover:bg-[#dce0e6]'
              }`}
            >
              AUTO LOOP
            </button>

            <button
              type="button"
              aria-pressed={paused}
              onClick={handleTogglePause}
              className={`font-display flex min-h-[48px] cursor-pointer touch-manipulation items-center justify-center rounded-xl border px-3 text-[15px] font-bold tracking-[0.08em] whitespace-nowrap transition active:scale-[0.98] sm:text-base ${
                paused
                  ? 'border-[#1c4f2b] bg-[#256638] text-white shadow-[0_3px_10px_rgba(37,102,56,0.26)]'
                  : 'border-[#d3d9e0] bg-white text-[#1f2428] hover:border-[#b7c0ca] hover:bg-[#eef1f4]'
              }`}
            >
              {paused ? 'PLAY' : 'PAUSE'}
            </button>
          </div>
        </nav>
      </div>

      {contextLost && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-[#eaebee] px-6 text-center">
          <p className="text-base font-medium text-[#1f2428]">
            3D graphics context was interrupted. Reload the page to restore the viewer.
          </p>
        </div>
      )}
    </div>
  );
}
