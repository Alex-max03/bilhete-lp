import "./globals.css";

export const metadata = {
  title: "Bilhetes · Group Sport",
  description: "Painel de bilhetes",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
