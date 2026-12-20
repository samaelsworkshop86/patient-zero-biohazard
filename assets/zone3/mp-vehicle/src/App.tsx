/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MilitaryPoliceViewer } from './scene/MilitaryPoliceViewer';

export default function App() {
  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#e4e8ed] select-none">
      <MilitaryPoliceViewer />

      <header className="pointer-events-none fixed top-6 left-7 z-10">
        <h1 className="pointer-events-none text-[15px] font-semibold tracking-[-0.01em] text-[#171c24]">
          Military Police SUV
        </h1>
      </header>

      <footer className="pointer-events-none fixed inset-x-0 bottom-6 z-10 flex justify-center">
        <p className="pointer-events-none text-[12px] font-normal tracking-[0.01em] text-[#535d6b]">
          Drag to rotate <span aria-hidden="true">·</span> Scroll to zoom
        </p>
      </footer>
    </main>
  );
}
