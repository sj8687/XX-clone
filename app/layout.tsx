import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ToastContainer } from "react-toastify";


const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Twitter Clone',
  description: 'A beautiful Twitter clone built with Next.js and Tailwind CSS',
  keywords: ['twitter', 'social media', 'nextjs', 'tailwind'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
         <ToastContainer/>
      </body>
    </html>
  );
}