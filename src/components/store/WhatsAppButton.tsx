import { MessageCircle } from "lucide-react";

export function WhatsAppButton({ whatsappNumber }: { whatsappNumber: string }) {
  const clean = whatsappNumber.replace(/[^0-9]/g, "") || "923001234567";
  const href = `https://wa.me/${clean}?text=${encodeURIComponent(
    "Assalam-o-Alaikum Al Aisha Jewellers! I would like assistance with your fine jewellery collection."
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] lg:bottom-5 right-4 lg:right-5 z-40 inline-flex items-center gap-2 bg-[#0d0c0b] text-[#c6a15b] border border-[#c6a15b] p-3 sm:px-4 rounded-full shadow-xl hover:bg-[#1e1a16] transition-transform hover:scale-105"
    >
      <MessageCircle className="w-5 h-5 fill-[#c6a15b]/20" />
      <span className="hidden sm:inline text-xs font-semibold tracking-wider uppercase">
        Concierge
      </span>
    </a>
  );
}
