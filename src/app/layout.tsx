import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KonferenzService",
  description: "Konferenzraum-Buchungen, Produkte und Abrechnung",
};

// Ohne eigene Wahl folgt die App der Systemeinstellung, auch wenn diese sich im Betrieb ändert.
const themeInitScript = `(function(){var m=window.matchMedia('(prefers-color-scheme: dark)');function a(){var t=null;try{t=localStorage.getItem('ks_theme')}catch(e){}document.documentElement.classList.toggle('dark',t?t==='dark':m.matches)}a();m.addEventListener('change',a)})();`

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" className="dark h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col font-sans">
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {children}
      </body>
    </html>
  );
}
