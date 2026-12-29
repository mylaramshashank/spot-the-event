"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { EventItem } from "@/types";
import {
  getDeadlineLabel,
  getEventGeoBadge,
  getEventStatus,
  getRegisterPlatformLabel,
  getRegistrationMethodLabel,
  sanitizeExternalUrl,
} from "@/lib/utils";
import { StatusBadge, TypeBadge } from "../common/StatusBadge";
import { isEventSaved, toggleSaveEventId, trackClick } from "@/lib/storage";

interface EventCardRowProps {
  event: EventItem;
  showSaveButton?: boolean;
  headingAs?: "h2" | "h3";
}

export function EventCardRow({
  event,
  showSaveButton = true,
  headingAs = "h3",
}: EventCardRowProps) {
  const [saved, setSaved] = useState(false);
  const status = getEventStatus(event);
  const deadlineLabel = getDeadlineLabel(event);
  const geoBadge = getEventGeoBadge(event);
  const regMethod = getRegistrationMethodLabel(event);
  const regPlatform = getRegisterPlatformLabel(event.register_url);
  const HeadingTag = headingAs;

  useEffect(() => {
    setSaved(isEventSaved(event.id));
    const handleSavedUpdate = () => {
      setSaved(isEventSaved(event.id));
    };
    window.addEventListener("venlix_saved_updated", handleSavedUpdate);
    return () => window.removeEventListener("venlix_saved_updated", handleSavedUpdate);
  }, [event.id]);

  const handleSaveToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const isNowSaved = toggleSaveEventId(event.id);
    setSaved(isNowSaved);
  };

  const handleRegisterClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    trackClick("register", event.id, "row_quick_register");
  };

  return (
    <div className="group relative bg-paper border border-rule hover:border-navy-900/35 transition-colors duration-200 rounded-2xl overflow-hidden mb-3.5 p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left side: Date stamp + Event Meta */}
        <div className="flex items-start gap-3.5 sm:gap-4 min-w-0 flex-1">
          {/* Flat Navy Date Stamp */}
          <div className="shrink-0 w-14 h-14 sm:w-16 sm:h-16 bg-navy-900 text-offwhite flex flex-col items-center justify-center rounded-xl border border-navy-700">
            <span className="text-[11px] font-bold tracking-wider uppercase text-emerald-400 leading-none">
              {new Date(event.start_at).toLocaleDateString("en-IN", { month: "short", timeZone: "Asia/Kolkata" }).toUpperCase()}
            </span>
            <span className="text-xl sm:text-2xl font-bold leading-none mt-1 text-offwhite tabular-nums">
              {new Date(event.start_at).toLocaleDateString("en-IN", { day: "2-digit", timeZone: "Asia/Kolkata" })}
            </span>
          </div>

          {/* Title & Key details */}
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <TypeBadge type={event.type} />
              <span className="inline-flex items-center px-2.5 py-0.5 text-[11px] font-semibold text-navy-900 bg-offwhite border border-rule rounded-full whitespace-nowrap">
                {geoBadge}
              </span>
              <StatusBadge status={status} label={deadlineLabel} />
              {status !== "ended" && regMethod !== "Direct Link" && (
                <span className="inline-flex items-center px-2.5 py-0.5 text-[11px] font-semibold text-navy-900/80 bg-surface border border-rule rounded-full whitespace-nowrap">
                  {regMethod}
                </span>
              )}
            </div>

            <HeadingTag className="text-base sm:text-xl font-bold text-navy-900 leading-snug group-hover:text-emerald transition-colors break-words">
              <Link
                href={`/events/${event.slug}`}
                className="hover:text-emerald transition-colors"
              >
                <span className="absolute inset-0" aria-hidden="true" />
                {event.title}
              </Link>
            </HeadingTag>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs sm:text-sm text-slate min-w-0">
              <span className="inline-flex items-center gap-1 font-semibold text-navy-900 bg-surface border border-rule px-2.5 py-0.5 rounded-full max-w-full min-w-0">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  className="text-emerald shrink-0"
                  aria-hidden="true"
                >
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span className="truncate">{event.venue_name.split(",")[0]}</span>
              </span>
              <span className="whitespace-nowrap font-medium text-navy-900/80">{event.fee_text}</span>
              {event.team_size && (
                <span className="whitespace-nowrap text-slate font-medium">{event.team_size}</span>
              )}
              {event.prize && (
                <span className="text-emerald font-semibold min-w-0 break-words">
                  {event.prize}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right side: Actions */}
        <div className="relative z-10 flex flex-wrap items-center justify-between sm:justify-end gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-rule/60 shrink-0">
          {showSaveButton && (
            <button
              type="button"
              onClick={handleSaveToggle}
              aria-label={saved ? "Unsave event" : "Save event"}
              className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                saved
                  ? "bg-navy-900 text-offwhite border-navy-900"
                  : "border-rule text-slate hover:border-navy-900 hover:text-navy-900 bg-paper"
              }`}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill={saved ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m19 21-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
            </button>
          )}

          <Link
            href={`/events/${event.slug}`}
            className="inline-flex items-center justify-center h-9 px-3.5 rounded-full border border-rule bg-paper text-navy-900 text-xs sm:text-sm font-semibold hover:border-navy-900/40 transition-colors whitespace-nowrap"
          >
            Details
          </Link>

          {status === "ended" ? (
            <span className="inline-flex items-center justify-center h-9 px-4 rounded-full bg-surface text-slate border border-rule text-xs sm:text-sm font-semibold whitespace-nowrap">
              Closed
            </span>
          ) : (
            <a
              href={sanitizeExternalUrl(event.register_url)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleRegisterClick}
              className="inline-flex items-center justify-center h-9 px-4 rounded-full bg-navy-900 text-offwhite text-xs sm:text-sm font-semibold tracking-wide hover:bg-navy-800 active:scale-[0.98] transition-all whitespace-nowrap"
            >
              {regPlatform === "Official Site" ? "Official Site" : regPlatform} &#8599;
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
