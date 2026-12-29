"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { EventItem } from "@/types";
import { trackClick } from "@/lib/storage";
import { useLiveEvents } from "@/lib/useLiveEvents";
import { EventCardRow } from "@/components/events/EventCardRow";
import { TypographicPoster } from "@/components/common/TypographicPoster";
import {
  formatDeadlineIST,
  formatEventDateRange,
  getEventGeoBadge,
  getEventStatus,
  getRegisterPlatformLabel,
  sanitizeExternalUrl,
} from "@/lib/utils";

function CountdownDisplay({ targetDate }: { targetDate: string }) {
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number } | null>(
    null
  );

  useEffect(() => {
    const calculate = () => {
      const diff = new Date(targetDate).getTime() - Date.now();
      if (Number.isNaN(diff) || diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0 });
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      setTimeLeft({ days, hours, minutes });
    };

    calculate();
    const interval = setInterval(calculate, 60000);
    return () => clearInterval(interval);
  }, [targetDate]);

  if (!timeLeft) {
    return (
      <span className="font-mono text-xs sm:text-sm font-semibold text-rust bg-rust/10 px-2.5 py-1 rounded border border-rust/20 tabular-nums whitespace-nowrap">
        {formatDeadlineIST(targetDate)}
      </span>
    );
  }

  return (
    <div className="flex flex-col sm:items-end gap-1">
      <div className="flex items-center gap-1.5 font-mono text-sm sm:text-base font-semibold text-rust tabular-nums">
        <span className="bg-rust/10 px-2 py-1 rounded border border-rust/20">{timeLeft.days}d</span>
        <span>:</span>
        <span className="bg-rust/10 px-2 py-1 rounded border border-rust/20">{timeLeft.hours}h</span>
        <span>:</span>
        <span className="bg-rust/10 px-2 py-1 rounded border border-rust/20">{timeLeft.minutes}m</span>
      </div>
      <span className="text-[11px] font-medium text-slate">
        {formatDeadlineIST(targetDate)}
      </span>
    </div>
  );
}

interface HackathonsClientProps {
  initialEvents: EventItem[];
}

export function HackathonsClient({ initialEvents }: HackathonsClientProps) {
  const { events } = useLiveEvents(initialEvents);

  const hackathons = events
    .filter((e) => e.type === "hackathon" && e.status === "published")
    .sort((a, b) => {
      const aEnded = Number(getEventStatus(a) === "ended");
      const bEnded = Number(getEventStatus(b) === "ended");
      if (aEnded !== bEnded) return aEnded - bEnded;
      return new Date(a.deadline_at).getTime() - new Date(b.deadline_at).getTime();
    });

  const nextHackathon = hackathons[0];
  const isNextEnded = nextHackathon ? getEventStatus(nextHackathon) === "ended" : false;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-navy-900 tracking-tight">
          Hackathons &amp; Coding Competitions
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate max-w-[65ch] leading-relaxed">
          Curated student and developer hackathons in Hyderabad plus major Pan-India and global online sprints — with prize pools up to ₹5 Lakhs and direct official registration links.
        </p>
      </div>

      {/* Featured Next Hackathon Highlight Card */}
      {nextHackathon && (
        <div className="mb-10 bg-paper border border-navy-900/20 rounded-2xl overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-[360px_1fr]">
          <div className="bg-surface border-b lg:border-b-0 lg:border-r border-rule flex items-center justify-center min-w-0">
            <TypographicPoster
              title={nextHackathon.title}
              type={nextHackathon.type}
              date={nextHackathon.start_at}
              venue={nextHackathon.venue_name}
              posterUrl={nextHackathon.poster_url}
              aspectRatio="video"
              className="border-b-0"
            />
          </div>

          <div className="p-5 sm:p-6 flex flex-col justify-between min-w-0">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4 pb-3 border-b border-rule">
                <div className="min-w-0">
                  <h2 className="text-xl sm:text-2xl font-bold text-navy-900 leading-snug">
                    {nextHackathon.title}
                  </h2>
                </div>
                <div className="flex flex-col sm:items-end shrink-0">
                  {isNextEnded ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-slate bg-surface border border-rule">
                      Registrations Closed
                    </span>
                  ) : (
                    <>
                      <span className="text-xs text-slate mb-1 font-medium">Closes in:</span>
                      <CountdownDisplay targetDate={nextHackathon.deadline_at} />
                    </>
                  )}
                </div>
              </div>

              <p className="text-sm text-slate mb-5 leading-relaxed line-clamp-2 max-w-[54ch]">
                {nextHackathon.description.replace(/\*\*/g, "").replace(/⚠️\s*/g, "")}
              </p>

              {/* Flat metadata strip (no nested boxes) */}
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3.5 mb-5 border-y border-rule/70 text-xs sm:text-sm min-w-0">
                <div className="min-w-0">
                  <dt className="text-slate text-xs font-semibold">Format / Venue</dt>
                  <dd className="text-navy-900 font-bold mt-0.5 truncate">{getEventGeoBadge(nextHackathon)}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-slate text-xs font-semibold">Prize Pool</dt>
                  <dd className="text-emerald font-bold mt-0.5 truncate">{nextHackathon.prize || "Prizes & Grants"}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-slate text-xs font-semibold">Event Timeline</dt>
                  <dd className="text-navy-900 font-bold mt-0.5 leading-snug">{formatEventDateRange(nextHackathon.start_at, nextHackathon.end_at)}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-slate text-xs font-semibold">Team Size</dt>
                  <dd className="text-navy-900 font-bold mt-0.5 truncate">{nextHackathon.team_size}</dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {isNextEnded ? (
                <span className="h-10 px-5 rounded-full bg-surface text-slate border border-rule font-semibold text-xs inline-flex items-center justify-center cursor-not-allowed">
                  Registrations Closed
                </span>
              ) : (
                <a
                  href={sanitizeExternalUrl(nextHackathon.register_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackClick("register", nextHackathon.id, "hackathons_featured_card")}
                  className="h-10 px-5 rounded-full bg-emerald text-white font-semibold text-xs tracking-wide hover:bg-emerald-800 active:scale-[0.98] transition-all inline-flex items-center justify-center shadow-xs"
                >
                  Register on {getRegisterPlatformLabel(nextHackathon.register_url)} &#8599;
                </a>
              )}
              <Link
                href={`/events/${nextHackathon.slug}`}
                className="h-10 px-4 rounded-full border border-rule bg-paper text-navy-900 font-semibold text-xs hover:border-navy-900/40 inline-flex items-center justify-center transition-colors"
              >
                Full Details
              </Link>
              {nextHackathon.reel_url && (
                <a
                  href={sanitizeExternalUrl(nextHackathon.reel_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackClick("instagram", nextHackathon.id, "hackathons_featured_reel")}
                  className="h-10 px-4 rounded-full border border-rule bg-paper text-navy-900 font-semibold text-xs hover:border-navy-900/40 inline-flex items-center justify-center transition-colors"
                >
                  Watch Reel &rarr;
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* List of All Hackathons */}
      <div>
        <h2 className="text-2xl font-bold text-navy-900 mb-4 pb-2 border-b border-rule">
          All Listed Hackathons ({hackathons.length})
        </h2>
        <div className="space-y-3">
          {hackathons.map((hack) => (
            <EventCardRow key={hack.id} event={hack} />
          ))}
        </div>
      </div>
    </div>
  );
}
