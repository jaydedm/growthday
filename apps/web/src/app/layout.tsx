import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Providers } from './providers';
import CssBaseline from '@mui/material/CssBaseline';

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'GrowthDay Personal Development',
  description:
    "Introducing GrowthDay, the world's first all-in-one personal development app for achieving your full potential! All your habit tracking, journaling, goal planning, courses, and life coaching in one place. Because self-improvement should be a way of life!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  
  return (
    <html lang="en">
      <body className={inter.className}>
        <CssBaseline />
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
