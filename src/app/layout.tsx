import type { Metadata, Viewport } from "next";
import { Inter, Geist_Mono, Fjalla_One, Poppins } from "next/font/google";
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
// Onelib et l'image de partage générée (titre en Fjalla One, nom d'artiste
// en Poppins semi-bold). Essais précédents abandonnés : Anton (minuscules
// peu lisibles sur un titre à casse mixte), Bungee (jugé trop gras, et ses
// variantes Inline/Hairline de la même famille soit ne réduisaient pas
// vraiment la graisse, soit devenaient illisibles en petite taille).
const fjallaOne = Fjalla_One({
  variable: "--font-fjalla-one",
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
        className={`${geistSans.variable} ${geistMono.variable} ${fjallaOne.variable} ${poppins.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
