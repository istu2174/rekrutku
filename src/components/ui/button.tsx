import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost";

const variants: Record<Variant, string> = {
  primary: "bg-cobalt text-white border-2 border-ink shadow-block",
  secondary: "bg-lime text-ink border-2 border-ink shadow-block",
  ghost: "bg-transparent text-ink border-2 border-transparent hover:border-ink",
};

// Exported so links can look like buttons without a second style.
export function buttonClass(variant: Variant = "primary", extra = "") {
  const motion =
    variant === "ghost"
      ? ""
      : "hover:-translate-x-px hover:-translate-y-px hover:shadow-block-hover active:translate-x-0.5 active:translate-y-0.5 active:shadow-block-press";
  return `${variants[variant]} ${motion} inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] px-4 py-2 text-sm font-semibold transition-[transform,box-shadow] duration-150 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer ${extra}`;
}

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button className={buttonClass(variant, className)} {...props} />;
}
