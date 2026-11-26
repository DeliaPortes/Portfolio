import type { Metadata } from 'next';
import { Newsreader, Hanken_Grotesk } from 'next/font/google';
import './globals.css';

const serif = Newsreader({ subsets: ['latin'], variable: '--font-serif', display: 'swap', adjustFontFallback: false });
const sans = Hanken_Grotesk({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: 'Delia B. Portes | IT Student and OJT Applicant', template: '%s | Delia B. Portes' },
  description: 'Portfolio of Delia B. Portes, BSIT student at Bicol University - Polangui, seeking an On-the-Job Training opportunity.',
  openGraph: {
    title: 'Delia B. Portes | IT Student and OJT Applicant',
    description: 'Projects, certifications and resume of a BSIT student seeking OJT.',
    type: 'website', url: site, images: ['/seed/photo-corporate.png'],
  },
};

const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
