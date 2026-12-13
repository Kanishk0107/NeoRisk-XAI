import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NeoRisk-XAI — Neonatal Risk Estimation & Explainable AI",
    short_name: "NeoRisk-XAI",
    description:
      "Experimental research demonstration for retrospective neonatal mortality risk estimation using calibrated CatBoost and exact TreeSHAP.",
    start_url: "/",
    display: "standalone",
    background_color: "#050B18",
    theme_color: "#050B18",
    icons: [
      {
        src: "/logo.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
