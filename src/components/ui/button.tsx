import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c6a15b] cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#0d0c0b] text-[#faf7f2] hover:bg-[#231f1b] border border-[#0d0c0b]",
        gold: "bg-[#c6a15b] text-[#0d0c0b] hover:bg-[#b58e47] font-semibold",
        outline:
          "border border-[#d8cbb2] bg-transparent text-[#141210] hover:bg-[#f2eadc]",
        ghost: "bg-transparent text-[#141210] hover:bg-[#f2eadc]",
        destructive:
          "bg-red-700 text-white hover:bg-red-800 border border-red-700",
        secondary:
          "bg-[#f2eadc] text-[#141210] hover:bg-[#e7dcc7] border border-[#e5dac4]",
      },
      size: {
        default: "h-10 px-5 py-2 rounded-sm",
        sm: "h-8 px-3 text-xs rounded-sm",
        lg: "h-12 px-8 text-sm tracking-wider uppercase rounded-sm",
        icon: "h-9 w-9 rounded-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
