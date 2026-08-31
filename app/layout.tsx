import type { Metadata } from "next";
import { Cormorant_Garamond, Roboto } from 'next/font/google'
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
})

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  style: ['normal', 'italic'],
  variable: '--font-roboto',
})

export const metadata: Metadata = {
  title: "Kanchan Jewels — Premium Imitation Jewellery",
  description:
    "Shop stunning earrings, necklaces, rings, and more. Kanchan Jewels offers premium imitation jewellery for every occasion. Free shipping above ₹499.",
  keywords: "kanchan jewels, jewelry, imitation jewellery, earrings, necklaces, rings, bangles",
  openGraph: {
    title: "Kanchan Jewels — Sparkling Styles, Premium Quality",
    description: "Premium imitation jewellery starting from ₹299. Free shipping on orders above ₹499.",
    type: "website",
  },
};

import NextTopLoader from 'nextjs-toploader';
import ToasterProvider from "@/components/ui/ToasterProvider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${roboto.variable}`}>
      <body className="antialiased font-[family-name:var(--font-roboto)] bg-[#FDFAF6] text-[#5C3A1E] overflow-x-hidden">
        <NextTopLoader 
          color="#7B1C2E"
          initialPosition={0.08}
          crawlSpeed={200}
          height={3}
          crawl={true}
          showSpinner={false}
          easing="ease"
          speed={200}
          shadow="0 0 10px #7B1C2E,0 0 5px #7B1C2E"
        />
        <ToasterProvider />
        {children}
      </body>
    </html>
  );
}

