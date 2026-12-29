"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { trackClick } from "@/lib/storage";

interface HeroProps {
  openCount: number;
}

/* ── Instagram Profile Preview Card ── */
function InstagramProfileCard() {
  return (
    <a
      href="https://www.instagram.com/buildwithshashankk/"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Follow on Instagram (@buildwithshashankk)"
      onClick={() => trackClick("instagram", undefined, "hero_instagram_card")}
      className="block w-[280px] sm:w-[320px] md:w-[340px] rounded-3xl bg-white border border-rule shadow-md hover:shadow-lg hover:border-navy-900/25 transition-all duration-200 overflow-hidden"
    >
      <Image
        src="/instagram-card.jpg"
        alt="Shashank Instagram Profile (@buildwithshashankk · 2,008 followers)"
        width={987}
        height={1024}
        priority
        sizes="(max-width: 640px) 280px, (max-width: 768px) 320px, 340px"
        className="w-full h-auto block"
      />
      <div className="px-3 pb-3 pt-1 bg-white">
        <span className="block w-full py-2.5 rounded-xl bg-[#0066CC] text-white text-center text-xs sm:text-sm font-semibold tracking-wide">
          Follow on Instagram
        </span>
      </div>
    </a>
  );
}

export function Hero({ openCount }: HeroProps) {
  const handleWhatsApp = () => {
    trackClick("whatsapp", undefined, "hero_hub_whatsapp");
  };

  return (
    <section className="w-full bg-offwhite">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-16">
          {/* Left: Core editorial value prop */}
          <div className="flex-1 flex flex-col items-center lg:items-start text-center lg:text-left max-w-2xl">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-navy-900 leading-[1.08]">
              Every tech event from the reels,{" "}
              <span className="text-emerald">in one place.</span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate font-medium max-w-[52ch] leading-relaxed">
              Curated Hyderabad &amp; online hackathons, AI workshops, and tech meetups featured on @buildwithshashankk. Direct access to official registration links with zero&nbsp;auto-DM spam.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <a
                href="https://whatsapp.com/channel/0029Vb9d8yhK5cDAGTE94z47"
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleWhatsApp}
                className="h-12 px-7 rounded-full bg-emerald text-white text-sm font-semibold tracking-wide hover:bg-emerald-800 active:scale-[0.98] transition-all shadow-sm inline-flex items-center justify-center gap-2"
              >
                Join WhatsApp Channel &rarr;
              </a>
              <Link
                href="/events"
                className="h-12 px-7 rounded-full bg-navy-900 text-offwhite text-sm font-semibold tracking-wide hover:bg-navy-800 active:scale-[0.98] transition-all shadow-sm inline-flex items-center justify-center"
              >
                Explore Events &rarr;
              </Link>
            </div>

            {/* Factual board facts */}
            <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-600 font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald shrink-0" aria-hidden="true" />
                {openCount > 0
                  ? `${openCount} ${openCount === 1 ? "event" : "events"} open now`
                  : "Updated weekly from reels"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-emerald shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Reviewed listings
              </span>
              <span className="inline-flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-emerald shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Free browsing · Free &amp; paid events
              </span>
            </div>
          </div>

          {/* Right: Instagram Card */}
          <div className="flex-1 flex justify-center lg:justify-end items-center">
            <InstagramProfileCard />
          </div>
        </div>
      </div>
    </section>
  );
}
