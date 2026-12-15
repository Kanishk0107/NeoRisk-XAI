"use client";

import React from "react";
import { Mail } from "lucide-react";

function GitHubIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

export default function DeveloperConnect({
  compact = false,
}: {
  compact?: boolean;
}) {
  return (
    <div
      className={
        compact
          ? "flex flex-wrap items-center justify-between gap-2 text-xs text-muted"
          : "study-panel flex flex-wrap items-center justify-between gap-3 rounded-md px-4 py-3 text-xs"
      }
    >
      <div className="text-body">
        Developed by <strong className="text-ink">Kanishk Bhardwaj</strong>
        <span className="hidden sm:inline text-muted">
          {" "}
          · NeoRisk-XAI Research Prototype
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <a
          href="mailto:kanishkbhardwaj007@gmail.com"
          aria-label="Email Kanishk Bhardwaj"
          className="tap-press inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-line bg-inset px-3 py-1 text-xs font-medium text-ink transition hover:border-cyan-400/50 hover:text-accent"
        >
          <Mail className="h-3.5 w-3.5 text-accent" />
          <span>Email</span>
        </a>

        <a
          href="https://github.com/Kanishk0107"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Kanishk Bhardwaj GitHub Profile"
          className="tap-press inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-line bg-inset px-3 py-1 text-xs font-medium text-ink transition hover:border-cyan-400/50 hover:text-accent"
        >
          <GitHubIcon className="h-3.5 w-3.5 text-accent" />
          <span>GitHub</span>
        </a>
      </div>
    </div>
  );
}
