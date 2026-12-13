import Link from 'next/link';
import { buttonClasses } from '@/components/ui/button';

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <p className="font-mono text-xs tracking-[0.3em] text-cyan uppercase">Error 404 · signal lost</p>
        <h1 className="mt-4 text-5xl font-bold sm:text-7xl">
          <span className="text-gradient">Page not found</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-muted">The page you are looking for has moved, been disabled, or never existed in this timeline.</p>
        <Link href="/" className={buttonClasses('primary', 'lg', 'mt-8')}>
          Return home
        </Link>
      </div>
    </main>
  );
}
