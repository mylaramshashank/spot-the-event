"use client";

import React from "react";
import Link from "next/link";
import { Linkedin, Github, Mail, ArrowUpRight } from "lucide-react";
import { VenlixLogo } from "@/components/common/VenlixLogo";
import { trackClick } from "@/lib/storage";

const VENLIX_STEPS = [
  {
    num: "01",
    title: "Editors showcase their work",
    detail: "Editors upload short portfolio reels showing pacing, transitions, motion, and retention style.",
  },
  {
    num: "02",
    title: "Clients explore the reels",
    detail: "Filter across Video Editing, Motion Graphics, Brand Films, Podcasts, Thumbnails, 3D & VFX, and more.",
  },
  {
    num: "03",
    title: "Connect & hire directly",
    detail: "Send a hire request and discuss project scope, pricing, and deadlines straight over WhatsApp.",
  },
];

const REVIEW_CRITERIA = [
  {
    title: "Official registration URL",
    body: "Direct links to Unstop, Luma, Zoho, Meetup, or the organizer's official page — with the destination domain shown right on buttons.",
  },
  {
    title: "Schedule, deadline & mode",
    body: "Verified event dates, IST registration cutoff times, and clear geographic badges (Hyderabad Offline, India Hybrid, Global Online).",
  },
  {
    title: "Fees & eligibility",
    body: "Transparent free vs paid pricing, host-approval notices, student/team requirements, and prize pools from official announcements.",
  },
  {
    title: "Corrections & updates",
    body: "Every listing includes a Report Incorrect Info form so schedule shifts, closed links, or venue changes get fixed fast.",
  },
];

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Page Header */}
      <div className="mb-8">
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full mb-3">
          About Venlix &amp; Spot the Event
        </span>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-navy-900 tracking-tight leading-[1.12]">
          Built by Venlix — Where Skill Flows
        </h1>
        <p className="mt-3 text-base sm:text-lg text-slate max-w-3xl leading-relaxed">
          We build visual-first platforms for creators and builders: <strong className="text-navy-900">Venlix</strong> helps businesses and creators hire video editors by watching their work first, and <strong className="text-navy-900">Spot the Event</strong> curates tech events without spam.
        </p>
      </div>

      {/* 1. Flagship Venlix Showcase Card (Above the Fold, Full 2-Column Layout) */}
      <section className="bg-navy-900 text-offwhite p-6 sm:p-8 lg:p-10 rounded-3xl border border-navy-700 mb-10 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Core Venlix Pitch + Primary CTAs */}
          <div className="lg:col-span-7 space-y-5">
            <VenlixLogo variant="venlix" size={34} />

            <h2 className="font-display text-2xl sm:text-3xl font-bold text-offwhite leading-snug">
              Find the right video editor. See their work first.
            </h2>

            <p className="text-sm sm:text-base font-sans text-offwhite/85 leading-relaxed">
              Great editing speaks for itself. Instead of screening dry PDF resumes or cold DMs, <strong className="text-offwhite">Venlix</strong> lets startups, brands, and content creators discover talented <strong className="text-emerald-400">Telugu, English &amp; Hindi video editors</strong> by browsing real portfolio reels across 10 editing styles — and hire them directly via WhatsApp.
            </p>

            <div className="flex flex-wrap gap-2 pt-1 text-xs font-medium text-offwhite/90">
              {["Reels & Short-Form", "Motion Graphics", "Brand Films", "Podcast Editing", "Thumbnails", "Color Grading"].map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full bg-navy-800 border border-navy-700 text-offwhite/90"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href="https://venlix.tech/feed"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackClick("venlix", undefined, "about_venlix_browse_editors")}
                className="h-11 px-6 rounded-full bg-emerald-500 text-navy-950 text-xs sm:text-sm font-sans font-bold inline-flex items-center gap-1.5 hover:bg-emerald-400 active:scale-[0.98] transition-all shadow-sm"
              >
                <span>Browse Video Editors</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
              <a
                href="https://venlix.tech"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackClick("venlix", undefined, "about_page_venlix_link")}
                className="h-11 px-5 rounded-full border border-offwhite/25 hover:border-offwhite/60 text-offwhite text-xs sm:text-sm font-sans font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <span>Explore venlix.tech</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
              <a
                href="https://venlix.tech/auth"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackClick("venlix", undefined, "about_venlix_editor_signup")}
                className="text-xs sm:text-sm font-semibold text-emerald-400 hover:underline px-2 py-2"
              >
                I&rsquo;m an Editor &rarr;
              </a>
            </div>
          </div>

          {/* Right: How Venlix Works Visual Panel */}
          <div className="lg:col-span-5 bg-navy-800/80 border border-navy-700 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-navy-700 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                How Venlix Works
              </span>
              <span className="text-xs text-offwhite/70">Zero resume clutter</span>
            </div>

            <ol className="space-y-4">
              {VENLIX_STEPS.map((step) => (
                <li key={step.num} className="flex items-start gap-3">
                  <span className="shrink-0 w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-400 font-mono text-xs font-bold flex items-center justify-center mt-0.5">
                    {step.num}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-offwhite leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-offwhite/75 leading-relaxed mt-0.5">
                      {step.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 2. Why Spot the Event Exists (Balanced 2-Column Editorial Grid) */}
      <section className="bg-paper border border-rule p-6 sm:p-8 rounded-2xl mb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          <div className="lg:col-span-7 space-y-4 text-sm sm:text-base font-sans text-navy-900/90 leading-relaxed">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-900">
              Why Spot the Event Exists
            </h2>
            <p>
              If you follow tech in Hyderabad, you already know the frustration: you watch a reel about an exciting weekend hackathon, drop a comment to get an auto-DM bot link, and either receive nothing or get spammed with irrelevant promotional messages.
            </p>
            <p>
              We started <strong className="font-semibold text-navy-900">Spot the Event</strong> to replace that friction cleanly. No auto-DM traps, no clutter of 400 dead listings — just active hackathons, workshops, and meetups personally curated for reels on{" "}
              <a
                href="https://instagram.com/buildwithshashankk"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald font-semibold hover:underline"
              >
                @buildwithshashankk
              </a>
              .
            </p>
            <p className="pt-1 text-sm font-medium text-slate">
              &mdash; Shashank &amp; Divyend, Co-founders at Venlix
            </p>
          </div>

          <div className="lg:col-span-5 bg-offwhite border border-rule rounded-xl p-5 sm:p-6 space-y-3">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-navy-900">
              Why Both Share One Roof
            </h3>
            <p className="text-sm text-slate leading-relaxed">
              Every reel we ship on <strong className="text-navy-900">@buildwithshashankk</strong> proves how strong visual storytelling drives developer action.
            </p>
            <p className="text-sm text-slate leading-relaxed">
              Whether you&rsquo;re a student hunting your next hackathon on <strong className="text-navy-900">Spot the Event</strong> or a founder/creator needing high-retention video edits on <strong className="text-navy-900">Venlix</strong>, both products share one philosophy: <strong className="text-emerald">show real proof, cut the noise.</strong>
            </p>
          </div>
        </div>
      </section>

      {/* 3. How We Review Listings */}
      <section className="bg-paper border border-rule p-6 sm:p-8 rounded-2xl mb-10">
        <div className="mb-5">
          <h2 className="font-display text-2xl font-bold text-navy-900 mb-2">
            How We Review Event Listings
          </h2>
          <p className="text-sm sm:text-base text-slate leading-relaxed">
            Every listing is checked against its official registration page before publishing. A &ldquo;Reviewed Listing&rdquo; badge summarizes those checks rather than implying sponsorship:
          </p>
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm text-navy-900/90">
          {REVIEW_CRITERIA.map((item) => (
            <li key={item.title} className="bg-offwhite border border-rule rounded-xl p-4">
              <strong className="block text-sm sm:text-base text-navy-900 mb-1">
                {item.title}
              </strong>
              <span className="text-sm text-slate leading-relaxed">{item.body}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 4. Collaborate / Feature / Hire CTA Card (Balanced 2-Column) */}
      <section className="bg-paper border border-rule rounded-2xl p-6 sm:p-8 mb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-navy-900 mb-2">
              Want to feature an event, collaborate, or connect?
            </h2>
            <p className="text-sm sm:text-base font-sans text-slate leading-relaxed">
              Organizing a college hackathon, workshop, or developer meetup? Submit it directly for review, or reach out to collaborate on community reels or Venlix creator partnerships.
            </p>
          </div>
          <div className="lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-2.5">
            <Link
              href="/suggest"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-emerald text-white text-xs sm:text-sm font-semibold hover:bg-emerald-800 transition-colors"
            >
              <span>Submit an Event &rarr;</span>
            </Link>
            <a
              href="https://www.linkedin.com/in/mylaramshashank/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-navy-900 text-offwhite text-xs font-semibold hover:bg-navy-800 transition-colors"
            >
              <Linkedin className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span>LinkedIn</span>
            </a>
            <a
              href="https://github.com/mylaramshashank"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-navy-900 text-offwhite text-xs font-semibold hover:bg-navy-800 transition-colors"
            >
              <Github className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span>GitHub</span>
            </a>
            <a
              href="mailto:mylaramshashank@gmail.com"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-rule bg-offwhite text-navy-900 text-xs font-semibold hover:border-navy-900/40 transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-emerald" aria-hidden="true" />
              <span>Email</span>
            </a>
          </div>
        </div>
      </section>

      {/* 5. Co-founders & Team (Balanced Symmetry) */}
      <section className="border-t border-rule pt-8">
        <h2 className="font-display text-2xl font-semibold text-navy-900 mb-4">
          The Team Behind Venlix &amp; Spot the Event
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <div className="bg-paper border border-rule p-5 sm:p-6 rounded-2xl flex flex-col justify-between">
            <div>
              <h3 className="font-display text-xl font-bold text-navy-900">
                Mylaram Shashank
              </h3>
              <p className="text-xs font-sans text-emerald font-bold mt-0.5 mb-3">
                Co-founder · Product, Community &amp; Reels
              </p>
              <p className="text-sm font-sans text-slate leading-relaxed mb-4">
                Creator of @buildwithshashankk, vetting tech events across Hyderabad and growing Venlix&rsquo;s creator and founder ecosystem.
              </p>
            </div>
            <div className="space-y-2.5 pt-3.5 border-t border-rule text-xs sm:text-sm font-medium text-navy-900">
              <a
                href="https://instagram.com/buildwithshashankk"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-emerald transition-colors"
              >
                <span>@buildwithshashankk on Instagram &rarr;</span>
              </a>
              <a
                href="https://www.linkedin.com/in/mylaramshashank/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-emerald transition-colors"
              >
                <Linkedin className="w-4 h-4 text-navy-700" aria-hidden="true" />
                <span>linkedin.com/in/mylaramshashank</span>
              </a>
              <a
                href="https://github.com/mylaramshashank"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-emerald transition-colors"
              >
                <Github className="w-4 h-4 text-navy-700" aria-hidden="true" />
                <span>github.com/mylaramshashank</span>
              </a>
              <a
                href="mailto:mylaramshashank@gmail.com"
                className="flex items-center gap-2 text-emerald font-semibold hover:underline"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>mylaramshashank@gmail.com</span>
              </a>
            </div>
          </div>

          <div className="bg-paper border border-rule p-5 sm:p-6 rounded-2xl flex flex-col justify-between">
            <div>
              <h3 className="font-display text-xl font-bold text-navy-900">
                Divyend Reddy
              </h3>
              <p className="text-xs font-sans text-emerald font-bold mt-0.5 mb-3">
                Co-founder · Engineering &amp; Architecture
              </p>
              <p className="text-sm font-sans text-slate leading-relaxed mb-4">
                Architecting the Venlix reel marketplace, fast video delivery pipelines, and creator hiring workflows that power the platform.
              </p>
            </div>
            <div className="space-y-2.5 pt-3.5 border-t border-rule text-xs sm:text-sm font-medium text-navy-900">
              <a
                href="https://venlix.tech"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackClick("venlix", undefined, "about_team_divyend_venlix")}
                className="flex items-center gap-2 hover:text-emerald transition-colors"
              >
                <span>Explore Venlix (venlix.tech) &rarr;</span>
              </a>
              <a
                href="https://venlix.tech/feed"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackClick("venlix", undefined, "about_team_divyend_feed")}
                className="flex items-center gap-2 text-emerald font-semibold hover:underline"
              >
                <span>Browse Video Editor Reels &rarr;</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
