import type { Metadata, Viewport } from "next";
import "./globals.css";

function getMetadataBase(): URL {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return new URL(process.env.NEXT_PUBLIC_SITE_URL);
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return new URL(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }
  if (process.env.VERCEL_URL) {
    return new URL(`https://${process.env.VERCEL_URL}`);
  }
  return new URL("https://neorisk-xai.vercel.app");
}

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: {
    default: "NeoRisk-XAI | Neonatal Risk Estimation & Explainable AI",
    template: "%s | NeoRisk-XAI",
  },
  description:
    "Retrospective neonatal mortality risk estimation research workbench built on the 2023 US NCHS linked cohort using calibrated CatBoost and exact TreeSHAP.",
  keywords: [
    "NeoRisk-XAI",
    "neonatal mortality risk",
    "explainable AI",
    "SHAP",
    "TreeSHAP",
    "CatBoost",
    "NCHS linked birth infant death",
    "clinical machine learning research",
  ],
  authors: [
    {
      name: "Kanishk Bhardwaj",
      url: "https://github.com/Kanishk0107",
    },
  ],
  creator: "Kanishk Bhardwaj",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "NeoRisk-XAI",
    title: "NeoRisk-XAI | Neonatal Risk Estimation & Explainable AI",
    description:
      "Experimental research demonstration for retrospective neonatal mortality risk estimation with calibrated CatBoost and exact TreeSHAP.",
    images: [
      {
        url: "/logo.png",
        width: 512,
        height: 512,
        alt: "NeoRisk-XAI Logo",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "NeoRisk-XAI | Neonatal Risk Estimation & Explainable AI",
    description:
      "Calibrated CatBoost + Exact TreeSHAP retrospective neonatal risk research workbench.",
    images: ["/logo.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#050B18",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased selection:bg-cyan-400/30 selection:text-cyan-100">
        {children}
      </body>
    </html>
  );
}
