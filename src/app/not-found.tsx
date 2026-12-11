import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#faf7f2] flex flex-col items-center justify-center px-4 text-center space-y-5">
      <p className="text-xs uppercase tracking-[0.35em] text-[#9e7b38]">404 · Not Found</p>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#141210]">
        This Treasure Could Not Be Found
      </h1>
      <p className="text-sm text-[#6e655a] max-w-md">
        The piece or page you are looking for may have moved or sold out. Explore our signature rings and earrings below.
      </p>
      <div className="flex gap-3">
        <Link href="/">
          <Button variant="gold">Return Home</Button>
        </Link>
        <Link href="/shop">
          <Button variant="outline">Browse Catalogue</Button>
        </Link>
      </div>
    </div>
  );
}
