import type { Metadata } from 'next';
import { Outfit, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-outfit',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'Tic Tac Toe Arena',
  description:
    'Tactical 3D Tic Tac Toe game with local two-player pass-and-play and Easy, Medium, and Hard Computer AI modes.',
  openGraph: {
    title: 'Tic Tac Toe Arena',
    description:
      'Tactical 3D Tic Tac Toe game with local two-player pass-and-play and Easy, Medium, and Hard Computer AI modes.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tic Tac Toe Arena',
    description:
      'Tactical 3D Tic Tac Toe game with local two-player pass-and-play and Easy, Medium, and Hard Computer AI modes.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body
        className="min-h-screen bg-[#080C16] text-slate-100 antialiased selection:bg-sky-500/30 selection:text-sky-200"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
