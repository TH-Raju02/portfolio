'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useEffect } from 'react';

// True until the first client mount completes. On the server it stays true, so SSR HTML is
// rendered fully visible (no opacity:0 → no LCP penalty); only client-side navigations animate.
let firstLoad = true;

/** Smooth page transition between public routes (re-mounted on every navigation). */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const animate = !firstLoad && !reduce;
  useEffect(() => {
    firstLoad = false;
  }, []);
  return (
    <motion.div
      initial={animate ? { opacity: 0, y: 12, filter: 'blur(6px)' } : false}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
