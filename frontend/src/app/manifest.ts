import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NeoRisk-XAI — Neonatal Risk Estimation & Explainable AI",
    short_name: "NeoRisk-XAI",
    description:
      "Experimental research demonstration for retrospective neonatal mortality risk estimation using calibrated CatBoost and exact TreeSHAP.",
    start_url: "/",
    display: "standalone",
    background_color: "#203d34",
    theme_color: "#203d34",
    icons: [
      { src: "/atlas-192.png", sizes: "192x192", type: "image/png" },
      {
        src: "/atlas-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
