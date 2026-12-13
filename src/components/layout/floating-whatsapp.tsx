'use client';

import { motion } from 'motion/react';
import { WhatsappIcon } from '@/components/ui/brand-icons';

export function FloatingWhatsApp({ href }: { href: string }) {
  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      initial={{ opacity: 0, scale: 0.6, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: 1.2, type: 'spring', stiffness: 260, damping: 20 }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
      className="group fixed right-4 bottom-4 z-40 flex h-14 w-14 animate-pulse-ring items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-8px_#25D366] sm:right-6 sm:bottom-6"
    >
      <WhatsappIcon size={28} />
      <span className="pointer-events-none absolute right-full mr-3 hidden rounded-lg bg-surface-strong px-3 py-1.5 text-xs whitespace-nowrap text-fg opacity-0 shadow-card ring-1 ring-line transition-opacity group-hover:opacity-100 sm:block">
        Chat on WhatsApp
      </span>
    </motion.a>
  );
}
