import "./globals.css";

export const metadata = {
  title: "Checklist Fotovoltaico | SENAI Hub",
  description: "Registro de inspeção, instalação e comissionamento fotovoltaico."
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
