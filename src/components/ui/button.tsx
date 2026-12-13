import Link from 'next/link';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger' | 'whatsapp';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

const base =
  'inline-flex items-center justify-center gap-2 rounded-xl font-medium whitespace-nowrap select-none transition-all duration-300 ease-out-expo disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan';

const variants: Record<ButtonVariant, string> = {
  primary:
    'text-white bg-[linear-gradient(110deg,var(--accent),var(--accent-2))] shadow-[0_8px_30px_-10px_var(--accent)] hover:shadow-[0_10px_40px_-8px_var(--accent-2)] hover:-translate-y-0.5 active:translate-y-0',
  secondary: 'glass text-fg hover:border-line-strong hover:bg-surface-strong hover:-translate-y-0.5',
  ghost: 'text-muted hover:text-fg hover:bg-surface',
  outline: 'border border-line-strong text-fg hover:border-accent hover:text-accent',
  danger: 'bg-danger/15 text-danger border border-danger/30 hover:bg-danger/25',
  whatsapp: 'text-white bg-[#25D366] hover:bg-[#1ebe5a] shadow-[0_8px_30px_-10px_#25D366] hover:-translate-y-0.5',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-13 px-7 text-base',
  icon: 'h-10 w-10',
};

export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: ButtonSize };

export function Button({ variant = 'primary', size = 'md', className, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, size, className)} {...props} />;
}

type LinkButtonProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  external?: boolean;
  children: ReactNode;
};

/** Link styled as a button. External links get rel="noopener noreferrer". */
export function LinkButton({ href, variant = 'primary', size = 'md', className, external, children, ...props }: LinkButtonProps) {
  const cls = buttonClasses(variant, size, className);
  const isExternal = external ?? /^https?:\/\//.test(href);
  if (isExternal || href.startsWith('/api/')) {
    return (
      <a href={href} className={cls} {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...props}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...props}>
      {children}
    </Link>
  );
}
