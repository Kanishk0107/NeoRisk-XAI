"use client";

import { useEffect, useRef } from "react";
import AtlasMark from "./AtlasMark";

export default function AtlasSplash({ onDismiss }: { onDismiss: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    const timer = window.setTimeout(
      onDismiss,
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 900
        : 2200,
    );
    return () => {
      window.clearTimeout(timer);
      dialog?.close();
    };
  }, [onDismiss]);
  return (
    <dialog
      ref={ref}
      className="atlas-splash"
      aria-labelledby="splash-title"
      onCancel={onDismiss}
    >
      <div className="splash-sheet">
        <div className="splash-mast">
          <span>NeoRisk-XAI</span>
          <span>US NCHS · 2023</span>
        </div>
        <div className="splash-center">
          <div className="splash-mark">
            <AtlasMark />
          </div>
          <h2 id="splash-title">Neonatal Risk Atlas</h2>
          <p>Birth records and model explanations</p>
        </div>
        <div className="splash-end">
          <span>Research edition</span>
          <button autoFocus onClick={onDismiss}>
            Enter atlas <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </dialog>
  );
}
