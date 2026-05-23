interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  className?: string;
}

export function Label({ className, ...props }: LabelProps) {
  return <label className={`text-sm font-medium text-slate-200 ${className ?? ''}`} {...props} />;
}
