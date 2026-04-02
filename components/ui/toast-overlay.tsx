'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useBridge } from '@/components/bridge-provider';

export default function ToastOverlay() {
  const { isMock } = useBridge();
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isMock) return;
    const handler = (e: Event) => {
      const msg = (e as CustomEvent<string>).detail;
      setMessage(msg);
      setTimeout(() => setMessage(null), 3000);
    };
    window.addEventListener('mock-toast', handler);
    return () => window.removeEventListener('mock-toast', handler);
  }, [isMock]);

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          key={message}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-6 left-4 right-4 z-50 rounded-xl bg-white/10 px-4 py-3 text-center text-sm text-white backdrop-blur-md border border-white/20"
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
