import Link, { type LinkProps } from 'next/link';
import { cn } from '@/lib/utils';

interface ButtonProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  intent?: 'primary' | 'secondary' | 'ghost';
  className?: string;
  href: LinkProps<string>['href'];
}

const variants = {
  primary: 'bg-brand-500 text-white hover:bg-brand-400',
  secondary: 'border border-white/10 bg-white/5 text-white hover:bg-white/10',
  ghost: 'text-slate-200 hover:text-white'
};

export function Button({ intent = 'primary', className, href, children, ...props }: ButtonProps) {
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-300',
        variants[intent],
        className
      )}
      {...props}
    >
      {children}
    </Link>
  );
}
