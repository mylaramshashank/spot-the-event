"use client";

import React from "react";
import { trackClick } from "@/lib/storage";

export function JoinChannelSection() {
  const handleJoin = () => {
    trackClick("whatsapp", undefined, "channel_section_cta");
  };

  return (
    <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="w-full bg-navy-900 text-offwhite p-6 sm:p-10 rounded-3xl border border-navy-700 flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="max-w-xl">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-offwhite tracking-tight leading-tight">
            Get the week&rsquo;s events on WhatsApp. No chatter.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-offwhite/85 leading-relaxed max-w-[54ch]">
            Curated Hyderabad &amp; online lineup, official registration links, and closing-soon alerts. Members&rsquo; phone numbers stay&nbsp;private.
          </p>
          <ul className="mt-5 space-y-2 text-xs sm:text-sm text-offwhite/90">
            <li className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
              <span>Direct registration links before reels air</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
              <span>48-hour deadline radar for closing hackathons</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
              <span>Zero member chatter, zero promotional spam</span>
            </li>
          </ul>
        </div>

        <div className="shrink-0 flex flex-col items-start md:items-end gap-2.5">
          <a
            href="https://whatsapp.com/channel/0029Vb9d8yhK5cDAGTE94z47"
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleJoin}
            className="inline-flex items-center justify-center h-12 px-6 rounded-full bg-emerald-500 text-navy-950 font-bold text-sm tracking-wide hover:bg-emerald-400 active:scale-[0.98] transition-all shadow-sm w-full sm:w-auto text-center"
          >
            Join WhatsApp Channel &rarr;
          </a>
          <span className="text-xs text-offwhite/80">
            Free to join · One-way broadcast · Numbers stay private
          </span>
        </div>
      </div>
    </section>
  );
}
