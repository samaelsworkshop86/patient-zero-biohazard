/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ControlMode, StatusLabel } from './scene/character';
import { createViewerScene, type SceneController } from './scene/createScene';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<SceneController | null>(null);

  const [status, setStatus] = useState<StatusLabel>('WALKING');
  const [mode, setMode] = useState<ControlMode>('auto');
  const [paused, setPaused] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const controller = createViewerScene({
      container,
      onStatusChange: (nextStatus) => setStatus(nextStatus),
      onError: (msg) => setErrorMsg(msg),
    });
    controllerRef.current = controller;

    return () => {
      controllerRef.current = null;
      controller.dispose();
    };
  }, []);

  const handleSelectMode = useCallback((nextMode: ControlMode) => {
    setMode(nextMode);
    setPaused(false);
    controllerRef.current?.setMode(nextMode);
  }, []);

  const handleTogglePause = useCallback(() => {
    setPaused((prev) => {
      const next = !prev;
      controllerRef.current?.setPaused(next);
      return next;
    });
  }, []);

  const isWalking = status === 'WALKING';
  const isPaused = status === 'PAUSED';

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#dfe4e8]">
      {/* Dedicated isolated container for the Three.js WebGL canvas */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {/* Fallback message only shown if WebGL is unavailable */}
      {errorMsg && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center p-6">
          <div className="max-w-sm rounded-xl border border-[#2b343b]/15 bg-[#f7f8f9] px-6 py-5 text-center shadow-lg">
            <h1 className="font-display text-lg font-semibold text-[#1f262b]">
              Unarmed Base Personnel 3D Viewer
            </h1>
            <p className="mt-2 text-sm text-[#4f5b63]">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Top-center fixed status pill: exact labels 'WALKING', 'STANDING / IDLE', 'PAUSED' */}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-10 flex justify-center px-4 sm:top-5">
        <div
          role="status"
          aria-live="polite"
          className={`inline-flex items-center justify-center rounded-full border px-6 py-2 shadow-[0_6px_22px_rgba(24,32,38,0.14)] transition-colors duration-200 sm:py-2.5 ${
            isPaused
              ? 'border-[#7c5319]/40 bg-[#6e4a16]/95 text-[#fffaf2]'
              : isWalking
                ? 'border-[#3e522d]/40 bg-[#2d3b21]/95 text-[#f4f7f1]'
                : 'border-[#3a454d]/30 bg-[#f6f7f8]/95 text-[#222a30]'
          }`}
        >
          <span className="font-display whitespace-nowrap text-base font-bold tracking-[0.06em] sm:text-lg">
            {status}
          </span>
        </div>
      </div>

      {/* Bottom fixed manual control bar + quiet title/hint (kept low so boots stay unobstructed) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-3 z-10 flex flex-col items-center gap-2 px-3 sm:bottom-4 sm:px-4">
        <div
          role="group"
          aria-label="Animation controls"
          className="pointer-events-auto grid w-full max-w-[460px] grid-cols-4 gap-1.5 rounded-2xl border border-[#2c363d]/18 bg-[#f5f7f8]/95 p-1.5 shadow-[0_8px_28px_rgba(24,32,38,0.16)] sm:gap-2 sm:p-2"
        >
          <button
            type="button"
            onClick={() => handleSelectMode('standing')}
            aria-pressed={!paused && mode === 'standing'}
            className={`font-display flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-xl px-2 text-[11px] font-bold tracking-[0.03em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2d3b21] sm:min-h-[46px] sm:px-3 sm:text-xs ${
              !paused && mode === 'standing'
                ? 'bg-[#2d3b21] text-[#f4f7f1] shadow-sm'
                : 'bg-[#e6eaed] text-[#263036] hover:bg-[#dae0e4] active:bg-[#ced6db]'
            }`}
          >
            STANDING
          </button>

          <button
            type="button"
            onClick={() => handleSelectMode('walking')}
            aria-pressed={!paused && mode === 'walking'}
            className={`font-display flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-xl px-2 text-[11px] font-bold tracking-[0.03em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2d3b21] sm:min-h-[46px] sm:px-3 sm:text-xs ${
              !paused && mode === 'walking'
                ? 'bg-[#2d3b21] text-[#f4f7f1] shadow-sm'
                : 'bg-[#e6eaed] text-[#263036] hover:bg-[#dae0e4] active:bg-[#ced6db]'
            }`}
          >
            WALKING
          </button>

          <button
            type="button"
            onClick={() => handleSelectMode('auto')}
            aria-pressed={!paused && mode === 'auto'}
            className={`font-display flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-xl px-2 text-[11px] font-bold tracking-[0.03em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2d3b21] sm:min-h-[46px] sm:px-3 sm:text-xs ${
              !paused && mode === 'auto'
                ? 'bg-[#2d3b21] text-[#f4f7f1] shadow-sm'
                : 'bg-[#e6eaed] text-[#263036] hover:bg-[#dae0e4] active:bg-[#ced6db]'
            }`}
          >
            AUTO LOOP
          </button>

          <button
            type="button"
            onClick={handleTogglePause}
            aria-pressed={paused}
            className={`font-display flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-xl px-2 text-[11px] font-bold tracking-[0.03em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e4a16] sm:min-h-[46px] sm:px-3 sm:text-xs ${
              paused
                ? 'bg-[#6e4a16] text-[#fffaf2] shadow-sm'
                : 'bg-[#e6eaed] text-[#263036] hover:bg-[#dae0e4] active:bg-[#ced6db]'
            }`}
          >
            {paused ? 'PLAY' : 'PAUSE'}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-center leading-none">
          <h1 className="font-display text-[11px] font-semibold tracking-[0.02em] text-[#222a30]/90 sm:text-xs">
            Unarmed Base Personnel 3D Viewer
          </h1>
          <span aria-hidden="true" className="text-[11px] text-[#3b464e]/55">
            ·
          </span>
          <p className="text-[11px] font-medium text-[#3b464e]/80">
            Drag to orbit - Pinch to zoom
          </p>
        </div>
      </div>
    </div>
  );
}
