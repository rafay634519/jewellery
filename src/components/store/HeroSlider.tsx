"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface HeroSlide {
  id: string;
  title: string;
  subtitle: string | null;
  ctaText: string | null;
  ctaLink: string | null;
  imageUrl: string;
}

export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (slides.length === 0) return null;
  const active = slides[index] || slides[0];

  return (
    <section className="relative h-[72vh] min-h-[480px] max-h-[760px] w-full overflow-hidden bg-[#0d0c0b]">
      {slides.map((slide, idx) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            idx === index ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        >
          <Image
            src={slide.imageUrl}
            alt={slide.title}
            fill
            priority={idx === 0}
            sizes="100vw"
            className="object-cover opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d0c0b] via-[#0d0c0b]/45 to-transparent" />
        </div>
      ))}

      <div className="relative z-10 max-w-7xl mx-auto h-full px-6 sm:px-10 flex flex-col justify-end pb-16 sm:pb-20 text-[#faf7f2]">
        <p className="text-[11px] uppercase tracking-[0.35em] text-[#c6a15b] mb-3">
          Al Aisha Jewellers · Lahore Atelier
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl max-w-2xl leading-[1.08] font-normal">
          {active.title}
        </h1>
        {active.subtitle && (
          <p className="text-sm sm:text-base text-[#e4dac9] max-w-xl mt-4 leading-relaxed">
            {active.subtitle}
          </p>
        )}
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href={active.ctaLink || "/shop"}>
            <Button variant="gold" size="lg">
              {active.ctaText || "Explore Collection"}
            </Button>
          </Link>
          <Link href="/rings">
            <Button
              variant="outline"
              size="lg"
              className="border-[#c6a15b]/60 text-[#faf7f2] hover:bg-[#c6a15b]/15"
            >
              Shop Gold Rings
            </Button>
          </Link>
        </div>
      </div>

      {slides.length > 1 && (
        <>
          <button
            onClick={() => setIndex((i) => (i - 1 + slides.length) % slides.length)}
            aria-label="Previous banner"
            className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/45 border border-[#c6a15b]/40 text-white items-center justify-center hover:bg-black/80 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => setIndex((i) => (i + 1) % slides.length)}
            aria-label="Next banner"
            className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/45 border border-[#c6a15b]/40 text-white items-center justify-center hover:bg-black/80 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => setIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === index ? "w-8 bg-[#c6a15b]" : "w-2 bg-white/40"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
