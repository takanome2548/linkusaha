
import { Provider } from '@/components/ui/provider';
import AnalyticsTracker from '@/components/analytics/analytics-tracker';

import './globals.css';

const siteUrl =
  process.env.NEXT_PUBLIC_APP_URL || 'https://linkusaha.vercel.app';

export const metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: 'LinkUsaha — Website Usaha Sendiri, Tanpa Ribet',
    template: '%s | LinkUsaha',
  },

  description:
    'Buat website usaha sendiri dengan mudah. Tampilkan produk, lokasi, informasi bisnis, dan terima pesanan langsung melalui WhatsApp.',

  applicationName: 'LinkUsaha',

  keywords: [
    'website UMKM',
    'website usaha',
    'website bisnis',
    'website toko online',
    'LinkUsaha',
    'digitalisasi UMKM',
  ],

  authors: [{ name: 'LinkUsaha' }],

  verification: {
    google: 'HMRewUcypy6_6p66RLpO-dThw2WfjTm4OppEmYnLdFw',
  },

  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: '/',
    siteName: 'LinkUsaha',
    title: 'LinkUsaha — Website Usaha Sendiri, Tanpa Ribet',
    description:
      'Buat website usaha sendiri. Tampilkan produk dan terima pesanan langsung melalui WhatsApp.',
    images: [
      {
        url: '/opengraph-image.png',
        width: 1200,
        height: 630,
        alt: 'LinkUsaha - Website usaha sendiri, tanpa harus ribet',
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',
    title: 'LinkUsaha — Website Usaha Sendiri, Tanpa Ribet',
    description:
      'Buat website usaha sendiri dengan mudah dan terima pesanan melalui WhatsApp.',
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <Provider>
          <AnalyticsTracker />
          {children}
        </Provider>
      </body>
    </html>
  );
}
