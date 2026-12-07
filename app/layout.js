import "./globals.css";

export const metadata = {
  title: "DataPathology LIMS",
  description: "Gestion de laboratoire et visualisation de lames numériques",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" data-scroll-behavior="smooth">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
