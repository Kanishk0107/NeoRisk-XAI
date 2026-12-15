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
    default: "Neonatal Risk Atlas | NeoRisk-XAI",
    template: "%s | NeoRisk-XAI",
  },
  description:
    "Explore neonatal versus postneonatal timing among linked US infant deaths using calibrated CatBoost estimates and TreeSHAP feature attributions.",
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
    title: "Neonatal Risk Atlas | NeoRisk-XAI",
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
    title: "Neonatal Risk Atlas | NeoRisk-XAI",
    description:
      "Calibrated CatBoost + Exact TreeSHAP retrospective neonatal risk research workbench.",
    images: ["/logo.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#203d34",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
