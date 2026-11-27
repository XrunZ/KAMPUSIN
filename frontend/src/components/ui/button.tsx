import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";

import { cn } from "@/lib/utils/cn";

type Variant = "primary" | "secondary" | "ghost" | "destructive";
type Size = "sm" | "md";

const base =
  "inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 rounded-full cursor-pointer select-none";

const variants: Record<Variant, string> = {
  primary: "bg-[#2f5bff] text-white hover:bg-[#1f43d6] shadow-xs active:scale-[0.98]",
  secondary: "border border-slate-300 bg-white text-slate-700 hover:border-[#2f5bff] hover:text-[#2f5bff]",
  ghost: "text-slate-600 hover:text-[#2f5bff] hover:bg-blue-50/80",
  destructive: "bg-red-600 text-white hover:bg-red-700",
};

const sizes: Record<Size, string> = {
  sm: "px-3.5 py-1.5 text-xs font-medium",
  md: "px-5 py-2.5 text-sm font-medium",
};

export function buttonStyles(variant: Variant = "primary", size: Size = "md") {
  return cn(base, variants[variant], sizes[size]);
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  ref?: Ref<HTMLButtonElement>;
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  ref,
  ...props
}: ButtonProps) {
  return <button ref={ref} className={cn(buttonStyles(variant, size), className)} {...props} />;
}

type ButtonLinkProps = {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
};

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
}: ButtonLinkProps) {
  return (
    <Link href={href} className={cn(buttonStyles(variant, size), className)}>
      {children}
    </Link>
  );
}
