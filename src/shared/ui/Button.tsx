import clsx from "clsx";
import type { ButtonHTMLAttributes } from "react";

const VARIANT = {
  primary: "bg-primary text-text-invert hover:bg-primary-hover",
  secondary:
    "bg-bg-card text-text-main border border-border hover:bg-primary-light",
  ghost: "bg-transparent text-text-main hover:bg-primary-light",
  danger: "bg-danger text-text-invert hover:bg-danger/90",
} as const;

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANT;
  className?: string;
  children?: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  className,
  children,
  type = "button",
  ...props
}) => {
  return (
    <button
      type={type}
      className={clsx(
        // base (small)
        "inline-flex items-center justify-center",
        "h-8 px-3 text-sm font-medium rounded-md",
        "transition-colors",
        "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-bg-page",
        "disabled:opacity-50 disabled:pointer-events-none",

        // variants
        VARIANT[variant],

        className,
      )}
      {...props}
    >
      {children && <span className="whitespace-nowrap">{children}</span>}
    </button>
  );
};

export default Button;
