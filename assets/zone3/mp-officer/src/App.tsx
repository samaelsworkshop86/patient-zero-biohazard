import { useState } from 'react';
import { ViewerCanvas } from './components/ViewerCanvas';
import type { OfficerPhase } from './scene/createMilitaryPoliceOfficer';

export default function App() {
  const [phase, setPhase] = useState<OfficerPhase>('WALK');

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#e4e7ec] select-none">
      <ViewerCanvas onPhaseChange={setPhase} />

      <header className="pointer-events-none fixed top-5 left-6 z-10">
        <h1 className="text-sm font-semibold tracking-tight text-slate-800">
          Military Police Officer 3D Viewer
        </h1>
      </header>

      <footer className="pointer-events-none fixed inset-x-0 bottom-5 z-10 flex flex-col items-center gap-1.5">
        <span
          className={`rounded-full px-3 py-0.5 text-[11px] font-semibold tracking-wider transition-colors duration-150 ${
            phase === 'AIM / SHOOT'
              ? 'bg-amber-600 text-white'
              : 'bg-slate-800 text-white'
          }`}
        >
          {phase}
        </span>
        <p className="text-xs font-medium tracking-normal text-slate-600">
          Drag to orbit - Scroll to zoom
        </p>
      </footer>
    </main>
  );
}
