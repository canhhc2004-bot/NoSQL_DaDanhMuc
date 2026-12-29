import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ShopMini | Hệ thống TMĐT Công nghệ Đa Danh Mục',
  description:
    'ShopMini — Hệ thống thương mại điện tử đa danh mục chính hãng: Laptop, Điện thoại, Màn hình, Gaming Gear & Phụ kiện công thái học.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#f6f5fa] text-slate-800 antialiased">
        {children}
      </body>
    </html>
  );
}
