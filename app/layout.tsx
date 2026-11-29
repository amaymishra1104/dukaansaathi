import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'DukaanSaathi (दुकानसाथी) | AI Voice Khata for Kirana Shopkeepers',
  description:
    'Voice-first AI business assistant designed for small kirana shopkeepers and retailers across India to manage customer credit (udhaar) using natural Hindi, Hinglish and English.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="hi-IN"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF8F5] text-[#0E382B]">
        {children}
      </body>
    </html>
  );
}
