import { useEffect, useRef, useState } from 'react';
import type { AnimationPhase, PhaseStatus, ViewerMode } from './three/animationController';
import { SoldierViewer } from './three/SoldierViewer';

interface DisplayState {
  phase: AnimationPhase;
  mode: ViewerMode;
  paused: boolean;
  label: string;
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<SoldierViewer | null>(null);
  const [state, setState] = useState<DisplayState>({
    phase: 'walk',
    mode: 'auto',
    paused: false,
    label: 'WALK - GUN ON BACK',
  });
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const viewer = new SoldierViewer(container, {
      onPhaseChange: (next: PhaseStatus) => {
        setState({
          phase: next.phase,
          mode: next.mode,
          paused: next.paused,
          label: next.label,
        });
      },
      onContextLost: () => setContextLost(true),
      onContextRestored: () => setContextLost(false),
    });
    viewerRef.current = viewer;

    return () => {
      viewerRef.current = null;
      viewer.dispose();
    };
  }, []);

  const handleSelectMode = (nextMode: ViewerMode) => {
    viewerRef.current?.setMode(nextMode);
  };

  const handleTogglePause = () => {
    viewerRef.current?.setPaused(!state.paused);
  };

  const isShooting = !state.paused && state.phase === 'shoot';
  const isPaused = state.paused;

  const pillClasses = isPaused
    ? 'border-[#9aa8b8] bg-[#212b36]/92 text-[#dce4ed]'
    : isShooting
      ? 'border-[#ff9d2e] bg-[#2a1a10]/92 text-[#ffe08a]'
      : 'border-white/25 bg-[#1b242e]/90 text-[#f4f7fa]';

  const modeBtnClass = (active: boolean) =>
    `min-h-[44px] flex-1 cursor-pointer rounded-lg border px-2.5 py-2 text-center font-display text-[13px] font-bold leading-tight tracking-[0.04em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b242e] active:scale-[0.98] sm:px-3.5 sm:text-sm whitespace-nowrap ${
      active
        ? 'border-[#ff9d2e] bg-[#1b242e] text-[#ffe08a] shadow-sm'
        : 'border-[#25313e]/20 bg-[#eef2f6]/92 text-[#1b242e] hover:bg-white'
    }`;

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#c6ced7]">
      {/* Isolated WebGL canvas mount container */}
      <div
        ref={mountRef}
        className="absolute inset-0 h-full w-full touch-none"
        aria-label="3D viewer showing a camouflaged soldier with a black MP6 assault rifle"
      />

      {/* Top-center status pill */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-10 flex justify-center px-4 pt-4 sm:pt-5">
        <div
          role="status"
          aria-live="polite"
          className={`font-display rounded-full border px-6 py-2 text-lg font-bold tracking-[0.06em] shadow-md transition-colors duration-200 sm:px-8 sm:py-2.5 sm:text-2xl ${pillClasses}`}
        >
          {state.label}
        </div>
      </div>

      {/* Bottom manual control bar + compact title & hint (positioned below feet) */}
      <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-10 flex flex-col items-center gap-1.5 px-3 pb-3 sm:gap-2 sm:px-4 sm:pb-4">
        <div
          role="toolbar"
          aria-label="Animation controls"
          className="pointer-events-auto grid w-full max-w-[680px] grid-cols-2 gap-1.5 rounded-xl border border-[#1b242e]/20 bg-[#1b242e]/14 p-1.5 shadow-lg sm:flex sm:flex-nowrap sm:items-stretch sm:gap-2"
        >
          <button
            type="button"
            onClick={() => handleSelectMode('walk')}
            aria-pressed={state.mode === 'walk'}
            className={modeBtnClass(state.mode === 'walk')}
          >
            WALK GUN ON BACK
          </button>
          <button
            type="button"
            onClick={() => handleSelectMode('shoot')}
            aria-pressed={state.mode === 'shoot'}
            className={modeBtnClass(state.mode === 'shoot')}
          >
            ATTACK / SHOOT
          </button>
          <button
            type="button"
            onClick={() => handleSelectMode('auto')}
            aria-pressed={state.mode === 'auto'}
            className={modeBtnClass(state.mode === 'auto')}
          >
            AUTO LOOP
          </button>
          <button
            type="button"
            onClick={handleTogglePause}
            aria-pressed={isPaused}
            className={`min-h-[44px] flex-1 cursor-pointer rounded-lg border px-2.5 py-2 text-center font-display text-[13px] font-bold leading-tight tracking-[0.04em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b242e] active:scale-[0.98] sm:px-3.5 sm:text-sm whitespace-nowrap ${
              isPaused
                ? 'border-[#d97706] bg-[#9a4b06] text-white shadow-sm hover:bg-[#b45309]'
                : 'border-[#25313e]/20 bg-[#eef2f6]/92 text-[#1b242e] hover:bg-white'
            }`}
          >
            {isPaused ? 'PLAY' : 'PAUSE'}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-2 text-center text-[11px] font-medium text-[#2c3844] sm:text-xs">
          <span className="font-display text-xs font-semibold tracking-[0.04em] text-[#17202a] sm:text-sm">
            Regular Soldier MP6 3D Viewer
          </span>
          <span aria-hidden="true" className="text-[#5a6774]">
            ·
          </span>
          <span>Drag to orbit - Pinch to zoom</span>
        </div>
      </footer>

      {/* Graceful fallback if WebGL context is lost */}
      {contextLost && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-[#c6ced7]/95 p-6 text-center">
          <div className="max-w-sm rounded-xl border border-[#8e9aa7] bg-[#e9edf2] px-6 py-5 shadow-lg">
            <h2 className="font-display text-xl font-bold text-[#1c252f]">
              Display Paused
            </h2>
            <p className="mt-1.5 text-sm text-[#3d4a57]">
              Graphics context was interrupted. Waiting for it to restore automatically.
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
