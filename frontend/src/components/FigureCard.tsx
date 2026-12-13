"use client";

import React, { useState } from "react";
import { X, ZoomIn } from "lucide-react";

export interface FigureItem {
  src: string;
  title: string;
  category: string;
  caption: string;
}

export function FigureGrid({ figures }: { figures: FigureItem[] }) {
  const [selected, setSelected] = useState<FigureItem | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {figures.map((fig) => (
          <div
            key={fig.src}
            className="glass-card group flex flex-col overflow-hidden rounded-2xl transition hover:border-cyan-400/50"
          >
            <button
              type="button"
              onClick={() => setSelected(fig)}
              className="relative aspect-4/3 w-full overflow-hidden bg-white/95"
            >
              <img
                src={fig.src}
                alt={fig.title}
                loading="lazy"
                className="h-full w-full object-contain p-2 transition duration-200 group-hover:scale-[1.02]"
              />
              <span className="absolute right-2.5 bottom-2.5 flex items-center gap-1 rounded-md bg-slate-950/80 px-2 py-1 text-[11px] font-medium text-cyan-200 opacity-0 transition group-hover:opacity-100">
                <ZoomIn className="h-3.5 w-3.5" /> Enlarge
              </span>
            </button>
            <div className="flex flex-1 flex-col p-4">
              <span className="w-fit rounded-md border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 text-[11px] font-semibold text-cyan-300">
                {fig.category}
              </span>
              <h4 className="mt-2 text-sm font-bold text-slate-100">{fig.title}</h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                {fig.caption}
              </p>
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-xs"
          onClick={() => setSelected(null)}
        >
          <div
            className="glass-card-strong relative max-h-[90vh] w-full max-w-4xl overflow-auto rounded-2xl p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-start justify-between gap-4">
              <div>
                <span className="rounded-md border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 text-xs font-semibold text-cyan-300">
                  {selected.category}
                </span>
                <h3 className="mt-1 text-lg font-bold text-white">
                  {selected.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close figure preview"
                className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="rounded-xl bg-white p-2">
              <img
                src={selected.src}
                alt={selected.title}
                className="mx-auto max-h-[65vh] w-auto object-contain"
              />
            </div>
            <p className="mt-3 text-sm text-slate-300">{selected.caption}</p>
          </div>
        </div>
      )}
    </>
  );
}
