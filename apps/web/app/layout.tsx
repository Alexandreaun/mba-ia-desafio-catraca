import type { Metadata } from "next";
import localFont from "next/font/local";
import BarraTopoSessao from "@/components/BarraTopoSessao";
import "./globals.css";

const archivo = localFont({
  src: "./fonts/Archivo-latin.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--fonte-archivo",
});

export const metadata: Metadata = {
  title: "Catraca",
  description: "Ingressos para shows de bar, workshops e meetups.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${archivo.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <BarraTopoSessao />
        {children}
      </body>
    </html>
  );
}
