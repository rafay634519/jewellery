"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Home, Gem, Heart, ShoppingBag, User } from "lucide-react";
import { useCart } from "./CartContext";
import { cn } from "@/lib/utils";

/** App-style bottom tab bar, shown on phones and small tablets only. */
export function MobileBottomNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { totalCount, wishlistIds, setDrawerOpen } = useCart();

  const items = [
    { href: "/", label: "Home", icon: Home, match: (p: string) => p === "/" },
    { href: "/shop", label: "Shop", icon: Gem, match: (p: string) => /^\/(shop|rings|earrings|product)/.test(p) },
    { href: "/wishlist", label: "Wishlist", icon: Heart, badge: wishlistIds.length, match: (p: string) => p.startsWith("/wishlist") },
    { href: session?.user ? "/account" : "/login", label: session?.user ? "Account" : "Sign In", icon: User, match: (p: string) => /^\/(account|login|register)/.test(p) },
  ];

  const itemClass = "relative flex flex-1 flex-col items-center justify-center gap-0.5 min-h-14 text-[10px] tracking-wide";

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0d0c0b]/95 backdrop-blur-md border-t border-[#c6a15b]/30 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="flex">
        {items.map(({ href, label, icon: Icon, badge, match }) => {
          const active = match(pathname);
          return (
            <Link
              key={label}
              href={href}
              className={cn(itemClass, active ? "text-[#c6a15b]" : "text-[#cdbfa6]")}
            >
              <span className="relative">
                <Icon className="w-5 h-5" />
                {!!badge && badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-4 h-4 px-1 rounded-full bg-[#c6a15b] text-[#0d0c0b] text-[10px] font-bold flex items-center justify-center">
                    {badge}
                  </span>
                )}
              </span>
              {label}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className={cn(itemClass, "text-[#cdbfa6] cursor-pointer")}
          aria-label="Open shopping bag"
        >
          <span className="relative">
            <ShoppingBag className="w-5 h-5" />
            {totalCount > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-4 h-4 px-1 rounded-full bg-[#c6a15b] text-[#0d0c0b] text-[10px] font-bold flex items-center justify-center">
                {totalCount}
              </span>
            )}
          </span>
          Bag
        </button>
      </div>
    </nav>
  );
}
