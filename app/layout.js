import './globals.css';

import { Roboto } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';

export const metadata = {
  title: {
    default: 'Patient Monitoring System',
  },
  description: 'Real-time patient input and staff monitoring system',
};

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-roboto',
});

export default function RootLayout({ children }) {
  return (
    <html lang='en'>
      <body className={roboto.variable}>
        {children}
        <Toaster position='top-right' />
      </body>
    </html>
  );
}
