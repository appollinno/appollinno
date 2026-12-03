import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "ICT Asset Manager", template: "%s · ICT Asset Manager" },
  description: "Gestão de activos de TI: inventário, atribuições, verificações e relatórios.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt">
      <body className="min-h-screen bg-slate-100 font-sans text-slate-800 antialiased">{children}</body>
    </html>
  );
}
