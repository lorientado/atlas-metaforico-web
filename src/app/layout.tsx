import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

export const metadata: Metadata = {
  title: "Atlas Metafórico",
  description:
    "Ferramenta web para traballar metáfora, análise visual, música, publicidade e creación multimodal en galego.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="gl">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
