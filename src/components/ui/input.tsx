import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full rounded-sm border border-[#d8cbb2] bg-white px-3 py-2 text-sm text-[#141210] placeholder:text-[#8b8175] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#c6a15b] focus-visible:border-[#c6a15b] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";
