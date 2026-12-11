import * as React from "react";
import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[96px] w-full rounded-sm border border-[#d8cbb2] bg-white px-3 py-2 text-sm text-[#141210] placeholder:text-[#8b8175] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#c6a15b] focus-visible:border-[#c6a15b] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";
