import type { Metadata } from "next";
import "./globals.css";
import "./milk.css";

export const metadata: Metadata = {
  title: "BoviWorld 360° · El universo de la vaca lechera",
  description: "Exposición interactiva de Introducción a la Producción Animal. Un proyecto de Raúl Rosero, Carrera de Agroindustria de la Escuela Politécnica Nacional.",
};
export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>{children}</body></html>;
}
