import type { Metadata, Viewport } from "next";
import { Inter, Geist_Mono, Bungee, Poppins } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { SITE_URL } from "@/lib/site-config";

const geistSans = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Typographie "urbaine" pour les titres de morceau sur les lecteurs publics
// Onelib et l'image de partage générée (titre en Bungee, nom d'artiste en
// Poppins semi-bold). Anton essayé en premier, abandonné : ses minuscules
// sont peu lisibles sur un vrai titre à casse mixte - Bungee ne pose pas
// ce problème, son dessin reste net quelle que soit la casse du texte.
const bungee = Bungee({
  variable: "--font-bungee",
  subsets: ["latin"],
  weight: "400",
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Studiolib - Gérez vos sessions studio",
  description: "Plateforme tout-en-un pour gérer vos rendez-vous studio, créations musicales et échanges avec les studios.",
  keywords: ["studio", "enregistrement", "musique", "rendez-vous", "artistes", "Studiolib"],
  authors: [{ name: "Studiolib Team" }],
  icons: {
    icon: "/favicon.ico",
    apple: "/icon-192.png",
  },
  manifest: "/manifest.json",
  openGraph: {
    title: "Studiolib",
    description: "Gérez vos sessions studio facilement",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#06080f",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${bungee.variable} ${poppins.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
