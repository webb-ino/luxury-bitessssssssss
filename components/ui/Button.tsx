import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-saffron text-paper hover:bg-cocoa transition-colors duration-300',
  secondary:
    'border border-ink/30 text-ink hover:border-saffron hover:text-saffron transition-colors duration-300',
  ghost: 'text-ink hover:text-saffron transition-colors duration-300',
};

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

export function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-full px-6 py-3 font-body text-sm font-medium tracking-wide ${variantClasses[variant]} ${className}`}
      {...props}
    />
  );
}

type LinkButtonProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: ButtonVariant;
};

export function LinkButton({ variant = 'primary', className = '', ...props }: LinkButtonProps) {
  return (
    <a
      className={`inline-flex items-center justify-center rounded-full px-6 py-3 font-body text-sm font-medium tracking-wide ${variantClasses[variant]} ${className}`}
      {...props}
    />
  );
}
