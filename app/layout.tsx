import type { Metadata, Viewport } from 'next';
import './globals.css';
import { BridgeProvider } from '@/components/bridge-provider';
import ToastOverlay from '@/components/ui/toast-overlay';

export const metadata: Metadata = {
  title: 'AzamMiniApps',
  description: 'Play and win with AzamPesa',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <BridgeProvider>
          <ToastOverlay />
          {children}
        </BridgeProvider>
      </body>
    </html>
  );
}
