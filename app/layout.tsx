import "./globals.css";

export const metadata = {
  title: "ГОРОД СТРОЙ",
  description: "Косметический ремонт • Демонтаж • Потолки • Вывоз мусора",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
