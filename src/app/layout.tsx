import type { Metadata, Viewport } from "next";
import { Fraunces, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";

// Display serif for the almanac voice: wordmark, places, the big number.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz", "SOFT"],
  style: ["normal", "italic"],
  display: "swap",
});

// Instrument-grade sans for readings and UI text, with tabular figures.
const plex = IBM_Plex_Sans({
  variable: "--font-plex",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Atmoxis, local weather and forecast",
  description:
    "Current conditions, a 24 hour timeline, the week ahead and air quality for any city.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2eee5" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1215" },
  ],
};

// Runs before first paint so the saved theme and motion setting never flash.
const bootScript = `(function(){try{var d=document.documentElement;var t=localStorage.getItem('atmoxis-theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}d.setAttribute('data-theme',t);var m=null;try{var p=JSON.parse(localStorage.getItem('atmoxis-preferences')||'null');if(p&&p.state&&typeof p.state.motionEnabled==='boolean'){m=p.state.motionEnabled}}catch(e){}if(m===null){m=!matchMedia('(prefers-reduced-motion: reduce)').matches}d.setAttribute('data-motion',m?'on':'off')}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="light"
      data-motion="on"
      suppressHydrationWarning
      className={`${fraunces.variable} ${plex.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className="flex min-h-full flex-col overflow-x-hidden bg-paper text-ink">
        {children}
      </body>
    </html>
  );
}
