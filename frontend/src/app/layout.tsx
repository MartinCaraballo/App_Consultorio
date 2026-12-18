import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import "./globals.css";
import NavigationBar from "@/app/components/navbar";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });

export const metadata: Metadata = {
  title: "Consultorio Ituzaingó",
  description: "App de reservas de consultorios del Consultorio Ituizaingó.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${figtree.variable} font-sans`}>
        {<NavigationBar></NavigationBar>}
        {children}
      </body>
    </html>
  );
}
