import * as React from "react";
import { cn } from "@/lib/utils";

export function Label({
  className,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn(
        "text-xs font-semibold uppercase tracking-wider text-[#4b433a] block mb-1.5",
        className
      )}
      {...props}
    />
  );
}

export function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "gold" | "success" | "warning" | "danger" | "outline";
}) {
  const styles: Record<string, string> = {
    default: "bg-[#0d0c0b] text-[#faf7f2]",
    gold: "bg-[#c6a15b]/20 text-[#866424] border border-[#c6a15b]/40",
    success: "bg-emerald-50 text-emerald-800 border border-emerald-200",
    warning: "bg-amber-50 text-amber-800 border border-amber-200",
    danger: "bg-red-50 text-red-800 border border-red-200",
    outline: "border border-[#d8cbb2] text-[#4b433a]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 text-[11px] font-medium rounded-sm tracking-wide",
        styles[variant],
        className
      )}
      {...props}
    />
  );
}

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-sm border border-[#e5dac4] bg-white shadow-[0_2px_12px_rgba(20,18,16,0.03)]",
        className
      )}
      {...props}
    />
  );
}
