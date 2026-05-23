import { cn } from '@/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

export function Card({ className, ...props }: CardProps) {
  return <div className={cn('rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-glass backdrop-blur', className)} {...props} />;
}
