import "./globals.css";

export const viewport = { themeColor: "#0b132b" };

export const metadata = {
  title: "Checklist Fotovoltaico | SENAI Hub",
  description: "Registro de inspeção, instalação e comissionamento fotovoltaico.",
  icons: {
    icon: { url: "/app-192.png", type: "image/png" },
    apple: { url: "/app-180.png", sizes: "180x180", type: "image/png" }
  },
  appleWebApp: { capable: true, title: "Checklist FV" }
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
