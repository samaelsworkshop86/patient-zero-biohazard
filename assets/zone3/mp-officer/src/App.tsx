import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { ViewerCanvas } from './components/ViewerCanvas';
import type { OfficerMode, OfficerPhase } from './scene/createMilitaryPoliceOfficer';

export default function App() {
  const [mode, setMode] = useState<OfficerMode>('AUTO');
  const [paused, setPaused] = useState(false);
  const [phase, setPhase] = useState<OfficerPhase>('WALK');

  const statusLabel = phase;

  const modeBtnClass = (target: OfficerMode) =>
    `min-h-[36px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-2.5 sm:px-3.5 text-[11px] sm:text-xs font-semibold tracking-wide transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 ${
      mode === target
        ? target === 'AIM'
          ? 'bg-amber-600 text-white shadow-xs'
          : 'bg-slate-800 text-white shadow-xs'
        : 'text-slate-700 hover:bg-slate-200/80 active:bg-slate-200'
    }`;

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#e4e7ec] select-none">
      <ViewerCanvas mode={mode} paused={paused} onPhaseChange={setPhase} />

      <header className="pointer-events-none fixed top-5 left-6 z-10">
        <h1 className="text-sm font-semibold tracking-tight text-slate-800">
          Military Police Officer 3D Viewer
        </h1>
      </header>

      <footer className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex flex-col items-center gap-2 px-3 sm:bottom-5">
        <span
          className={`rounded-full px-3 py-0.5 text-[11px] font-semibold tracking-wider transition-colors duration-150 ${
            paused
              ? 'bg-slate-700 text-amber-200'
              : statusLabel === 'AIM / SHOOT'
                ? 'bg-amber-600 text-white'
                : 'bg-slate-800 text-white'
          }`}
        >
          {paused ? `${statusLabel} · PAUSED` : statusLabel}
        </span>

        <div
          role="group"
          aria-label="Animation controls"
          className="pointer-events-auto flex max-w-full items-center gap-1 rounded-xl border border-slate-300/90 bg-white/95 p-1 shadow-sm"
        >
          <button
            type="button"
            aria-pressed={mode === 'WALK'}
            onClick={() => setMode('WALK')}
            className={modeBtnClass('WALK')}
          >
            WALK
          </button>
          <button
            type="button"
            aria-pressed={mode === 'AIM'}
            onClick={() => setMode('AIM')}
            className={modeBtnClass('AIM')}
          >
            AIM/SHOOT
          </button>
          <button
            type="button"
            aria-pressed={mode === 'AUTO'}
            onClick={() => setMode('AUTO')}
            className={modeBtnClass('AUTO')}
          >
            AUTO LOOP
          </button>
          <button
            type="button"
            aria-pressed={paused}
            aria-label={paused ? 'Play animation' : 'Pause animation'}
            onClick={() => setPaused((p) => !p)}
            className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg px-2.5 sm:px-3.5 text-[11px] sm:text-xs font-semibold tracking-wide transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 ${
              paused
                ? 'bg-amber-500 text-slate-950 shadow-xs hover:bg-amber-400'
                : 'border border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200/80 active:bg-slate-200'
            }`}
          >
            {paused ? <Play className="h-3.5 w-3.5 fill-current" /> : <Pause className="h-3.5 w-3.5 fill-current" />}
            <span>{paused ? 'PLAY' : 'PAUSE'}</span>
          </button>
        </div>

        <p className="pointer-events-none text-xs font-medium tracking-normal text-slate-600">
          Drag to orbit - Scroll to zoom
        </p>
      </footer>
    </main>
  );
}
