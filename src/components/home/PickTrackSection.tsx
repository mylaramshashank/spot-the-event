"use client";

import React from "react";
import Link from "next/link";
import { EventItem } from "@/types";
import { getEventStatus } from "@/lib/utils";

interface PickTrackSectionProps {
  events: EventItem[];
}

export function PickTrackSection({ events }: PickTrackSectionProps) {
  const hackathonsCount = events.filter(
    (e) => e.type === "hackathon" && e.status === "published" && getEventStatus(e) !== "ended"
  ).length;
  const meetupsCount = events.filter(
    (e) =>
      (e.type === "meetup" || e.type === "workshop" || e.type === "conference") &&
      e.status === "published" &&
      getEventStatus(e) !== "ended"
  ).length;

  return (
    <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-rule">
      <div className="mb-8">
        <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-900 tracking-tight">
          What are you building for?
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* Track 1: Hackathons */}
        <Link
          href="/hackathons"
          className="group relative bg-paper border border-rule hover:border-navy-900/40 p-6 sm:p-8 rounded-2xl transition-colors duration-200 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-start justify-between gap-3 mb-3">
              <h3 className="text-2xl sm:text-3xl font-bold text-navy-900 group-hover:text-emerald transition-colors leading-tight">
                Hackathons &amp; Overnight&nbsp;Sprints
              </h3>
              <span className="shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 whitespace-nowrap">
                {hackathonsCount} open now
              </span>
            </div>
            <p className="mt-2 text-sm sm:text-base text-slate leading-relaxed max-w-[54ch]">
              Form a squad, write code for 36 hours, and pitch to startup judges at T-Hub, IIIT-H, and Gachibowli campuses.
            </p>
          </div>

          <div className="mt-8 pt-4 border-t border-rule/70 flex items-center justify-between text-xs sm:text-sm font-semibold text-navy-900 group-hover:text-emerald">
            <span>Explore Hackathons</span>
            <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
          </div>
        </Link>

        {/* Track 2: Meetups & Workshops */}
        <Link
          href="/events?type=meetup"
          className="group relative bg-paper border border-rule hover:border-navy-900/40 p-6 sm:p-8 rounded-2xl transition-colors duration-200 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-start justify-between gap-3 mb-3">
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-navy-900 group-hover:text-emerald transition-colors leading-tight">
                Meetups &amp; Hands-on&nbsp;Workshops
              </h3>
              <span className="shrink-0 text-xs font-sans font-semibold px-2.5 py-1 rounded-full bg-surface border border-rule text-navy-900 whitespace-nowrap">
                {meetupsCount} open now
              </span>
            </div>
            <p className="mt-2 text-sm sm:text-base font-sans text-slate leading-relaxed max-w-[54ch]">
              Weekend sessions in HITEC City and Gachibowli to master modern AI stacks and meet Hyderabad&nbsp;developers.
            </p>
          </div>

          <div className="mt-8 pt-4 border-t border-rule/70 flex items-center justify-between text-xs sm:text-sm font-sans font-semibold text-navy-900 group-hover:text-emerald">
            <span>Browse Meetups &amp; Workshops</span>
            <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
          </div>
        </Link>
      </div>
    </section>
  );
}
