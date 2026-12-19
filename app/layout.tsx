import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Banda Torera del Valle · La música que nos reúne",
  description: "Descubre el archivo musical y las experiencias de Banda Torera del Valle.",
};
export const viewport: Viewport = { themeColor: "#100d0c" };
export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="es"><body>{children}</body></html>;
}
