import "./globals.css";
import { AppProvider } from "@/lib/app-context";
import Toasts from "@/components/Toasts";

export const metadata = {
  title: "STMS - Sistem Pengurusan Jurulatih Ringkas | Al Amin",
  description:
    "Platform pengurusan kursus latihan AI, jurulatih, bahan dan peserta untuk Al Amin, Malaysia.",
};

const skripTema = `(function(){try{var t=localStorage.getItem('stms_tema')||'gelap';document.documentElement.classList.add(t==='cerah'?'light':'dark');var b=localStorage.getItem('stms_bahasa')||'bm';document.documentElement.lang=b;}catch(e){document.documentElement.classList.add('dark');}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="ms" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: skripTema }} />
      </head>
      <body>
        <div className="app-bg" aria-hidden="true" />
        <div className="app-bg-glow" aria-hidden="true" />
        <AppProvider>
          {children}
          <Toasts />
        </AppProvider>
      </body>
    </html>
  );
}
