import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import './globals.css';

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
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF8F5] text-[#0E382B]">
        {children}
      </body>
    </html>
  );
}
