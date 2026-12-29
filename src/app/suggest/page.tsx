"use client";

import React, { useState } from "react";
import Link from "next/link";
import { submitSuggestion } from "@/lib/storage";

export default function SuggestPage() {
  const [formData, setFormData] = useState({
    name: "",
    category: "hackathon",
    mode: "in_person",
    venue: "",
    is_free: true,
    price: "",
    url: "",
    date_text: "",
    deadline_text: "",
    eligibility: "",
    team_size: "",
    organizer: "",
    organizer_profile: "",
    college: "",
    description: "",
    contact: "",
    // Honeypot field for bot protection
    website_hp: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [referenceId, setReferenceId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError("");

    // Honeypot check
    if (formData.website_hp) {
      setSubmitted(true);
      return;
    }

    const cleanName = formData.name.trim();
    const cleanUrl = formData.url.trim();
    const cleanDate = formData.date_text.trim();
    const cleanOrganizer = formData.organizer.trim() || "Independent / Student body";
    const cleanPrice = formData.price.trim();

    if (cleanName.length < 2 || !cleanUrl || !cleanDate) {
      setError("Please fill out event name, official link, and approximate date.");
      return;
    }

    if (!formData.is_free && !cleanPrice) {
      setError("Please enter the ticket / registration fee or select Free.");
      return;
    }

    try {
      const parsed = new URL(cleanUrl);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        setError("Official link must start with https:// or http://.");
        return;
      }
    } catch {
      setError("Please enter a valid registration URL starting with https:// or http://.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          category: formData.category,
          mode: formData.mode,
          venue: formData.venue.trim(),
          is_free: formData.is_free,
          price: formData.is_free ? "" : cleanPrice,
          url: cleanUrl,
          date_text: cleanDate,
          deadline_text: formData.deadline_text.trim(),
          eligibility: formData.eligibility.trim(),
          team_size: formData.team_size.trim(),
          organizer: cleanOrganizer,
          organizer_profile: formData.organizer_profile.trim(),
          college: formData.college.trim(),
          description: formData.description.trim(),
          contact: formData.contact.trim(),
          website_hp: formData.website_hp,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Could not submit event suggestion. Please check your details and try again.");
        setIsSubmitting(false);
        return;
      }

      if (data?.referenceId) {
        setReferenceId(data.referenceId);
      }

      submitSuggestion({
        name: cleanName,
        url: cleanUrl,
        date_text: cleanDate,
        organizer: cleanOrganizer,
        college: formData.college.trim(),
        contact: formData.contact.trim(),
      });

      setSubmitted(true);
    } catch {
      setError("Network error while submitting. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Back button */}
      <div className="mb-6">
        <Link
          href="/"
          className="text-xs font-sans font-semibold text-slate hover:text-navy-900 inline-flex items-center gap-1.5 transition-colors"
        >
          &larr; Back to home
        </Link>
      </div>

      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-navy-900 tracking-tight">
          Suggest an Event
        </h1>
        <p className="mt-3 text-base text-slate leading-relaxed max-w-[62ch]">
          Hosting an offline Hyderabad event, hybrid sprint, or Pan-India / global online hackathon? Share the official details below. Every submission is reviewed before publishing.
        </p>
      </div>

      {submitted ? (
        <div className="p-8 bg-paper border border-rule rounded-3xl text-center">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto mb-4">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-navy-900 mb-2">
            Submission received for review.
          </h2>
          {referenceId && (
            <p className="inline-block mb-3 px-3 py-1 rounded-full bg-surface border border-rule font-mono text-xs font-semibold text-navy-900">
              Reference ID: {referenceId}
            </p>
          )}
          <p className="text-sm text-slate max-w-md mx-auto mb-6">
            We typically review submissions within 24–48 hours by checking the official registration link, schedule, and eligibility. To update or withdraw your listing, email mylaramshashank@gmail.com with your reference ID.
          </p>
          <Link
            href="/events"
            className="inline-flex items-center justify-center h-11 px-6 rounded-full bg-navy-900 text-offwhite text-xs font-semibold hover:bg-navy-800 transition-colors"
          >
            Explore open events &rarr;
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-paper border border-rule p-6 sm:p-8 rounded-3xl space-y-5">
          {error && (
            <div className="p-3.5 bg-rust/10 border border-rust/30 text-rust text-xs sm:text-sm font-medium rounded-xl">
              {error}
            </div>
          )}

          {/* Honeypot field (hidden from humans) */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="website_hp">Leave empty</label>
            <input
              id="website_hp"
              type="text"
              value={formData.website_hp}
              onChange={(e) => setFormData({ ...formData, website_hp: e.target.value })}
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <div>
            <label htmlFor="event_name" className="block text-xs sm:text-sm font-sans font-bold text-navy-900 mb-1.5">
              Event Name *
            </label>
            <input
              id="event_name"
              type="text"
              required
              maxLength={120}
              placeholder="e.g. Hyderabad Web3 Summer Hackathon"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 placeholder:text-slate-600 text-sm font-sans rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald focus:border-emerald"
            />
          </div>

          {/* Entry Fee Toggle: Free vs Paid */}
          <div>
            <span className="block text-xs sm:text-sm font-sans font-bold text-navy-900 mb-1.5">
              Entry Fee *
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, is_free: true, price: "" })}
                className={`h-10 px-4 rounded-full text-xs font-sans font-semibold border transition-colors ${
                  formData.is_free
                    ? "bg-emerald text-white border-emerald"
                    : "bg-offwhite text-navy-900 border-rule hover:border-navy-900/40"
                }`}
              >
                Free Event
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, is_free: false })}
                className={`h-10 px-4 rounded-full text-xs font-sans font-semibold border transition-colors ${
                  !formData.is_free
                    ? "bg-navy-900 text-offwhite border-navy-900"
                    : "bg-offwhite text-navy-900 border-rule hover:border-navy-900/40"
                }`}
              >
                Paid Ticket
              </button>

              {!formData.is_free && (
                <input
                  type="text"
                  required
                  maxLength={60}
                  aria-label="Ticket or registration fee"
                  placeholder="e.g. ₹299 per person"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="flex-1 min-w-[180px] h-10 px-4 bg-offwhite border border-rule text-navy-900 placeholder:text-slate-600 text-sm font-sans rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald focus:border-emerald"
                />
              )}
            </div>
          </div>

          <div>
            <label htmlFor="event_url" className="block text-xs sm:text-sm font-sans font-bold text-navy-900 mb-1.5">
              Registration or Official Link *
            </label>
            <input
              id="event_url"
              type="url"
              required
              maxLength={500}
              placeholder="https://unstop.com/... or https://lu.ma/..."
              value={formData.url}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 placeholder:text-slate-600 text-sm font-sans rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald focus:border-emerald"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="event_category" className="block text-xs sm:text-sm font-sans font-bold text-navy-900 mb-1.5">
                Event Category *
              </label>
              <select
                id="event_category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 text-sm font-sans rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald focus:border-emerald"
              >
                <option value="hackathon">Hackathon</option>
                <option value="meetup">Meetup / Mixer</option>
                <option value="workshop">Workshop</option>
                <option value="conference">Conference</option>
              </select>
            </div>
            <div>
              <label htmlFor="event_mode" className="block text-xs sm:text-sm font-sans font-bold text-navy-900 mb-1.5">
                Event Mode *
              </label>
              <select
                id="event_mode"
                value={formData.mode}
                onChange={(e) => setFormData({ ...formData, mode: e.target.value })}
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 text-sm font-sans rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald focus:border-emerald"
              >
                <option value="in_person">In-Person (Offline)</option>
                <option value="hybrid">Hybrid</option>
                <option value="online">Online (Virtual)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="event_dates" className="block text-xs sm:text-sm font-sans font-bold text-navy-900 mb-1.5">
                Event Dates / Timeline *
              </label>
              <input
                id="event_dates"
                type="text"
                required
                maxLength={100}
                placeholder="e.g. 15–16 Jan 2027"
                value={formData.date_text}
                onChange={(e) => setFormData({ ...formData, date_text: e.target.value })}
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 placeholder:text-slate-600 text-sm font-sans rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald focus:border-emerald"
              />
            </div>

            <div>
              <label htmlFor="event_deadline" className="block text-xs sm:text-sm font-sans font-bold text-navy-900 mb-1.5">
                Registration Deadline (optional)
              </label>
              <input
                id="event_deadline"
                type="text"
                maxLength={100}
                placeholder="e.g. 12 Jan 2027, 11:59 PM IST"
                value={formData.deadline_text}
                onChange={(e) => setFormData({ ...formData, deadline_text: e.target.value })}
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 placeholder:text-slate-600 text-sm font-sans rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald focus:border-emerald"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="event_venue" className="block text-xs sm:text-sm font-sans font-bold text-navy-900 mb-1.5">
                Venue / City (or Online Scope)
              </label>
              <input
                id="event_venue"
                type="text"
                maxLength={160}
                placeholder="e.g. T-Hub Hyderabad / Global Online"
                value={formData.venue}
                onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 placeholder:text-slate-600 text-sm font-sans rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald focus:border-emerald"
              />
            </div>
            <div>
              <label htmlFor="event_organizer" className="block text-xs sm:text-sm font-sans font-bold text-navy-900 mb-1.5">
                Organizer or Club
              </label>
              <input
                id="event_organizer"
                type="text"
                maxLength={100}
                placeholder="e.g. IEEE CBIT / DevCircle"
                value={formData.organizer}
                onChange={(e) => setFormData({ ...formData, organizer: e.target.value })}
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 placeholder:text-slate-600 text-sm font-sans rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald focus:border-emerald"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="event_eligibility" className="block text-xs sm:text-sm font-sans font-bold text-navy-900 mb-1.5">
                Eligibility (optional)
              </label>
              <input
                id="event_eligibility"
                type="text"
                maxLength={160}
                placeholder="e.g. UG/PG students, open to all"
                value={formData.eligibility}
                onChange={(e) => setFormData({ ...formData, eligibility: e.target.value })}
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 placeholder:text-slate-600 text-sm font-sans rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald focus:border-emerald"
              />
            </div>
            <div>
              <label htmlFor="event_team_size" className="block text-xs sm:text-sm font-sans font-bold text-navy-900 mb-1.5">
                Team Size (optional)
              </label>
              <input
                id="event_team_size"
                type="text"
                maxLength={60}
                placeholder="e.g. Individual or 2–4 members"
                value={formData.team_size}
                onChange={(e) => setFormData({ ...formData, team_size: e.target.value })}
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 placeholder:text-slate-600 text-sm font-sans rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald focus:border-emerald"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="event_college" className="block text-xs sm:text-sm font-sans font-bold text-navy-900 mb-1.5">
                College / Community (optional)
              </label>
              <input
                id="event_college"
                type="text"
                maxLength={120}
                placeholder="e.g. VNR VJIET / AWS User Group"
                value={formData.college}
                onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 placeholder:text-slate-600 text-sm font-sans rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald focus:border-emerald"
              />
            </div>
            <div>
              <label htmlFor="event_org_profile" className="block text-xs sm:text-sm font-sans font-bold text-navy-900 mb-1.5">
                Organizer Profile Link (optional)
              </label>
              <input
                id="event_org_profile"
                type="text"
                maxLength={240}
                placeholder="Instagram, LinkedIn, or website"
                value={formData.organizer_profile}
                onChange={(e) => setFormData({ ...formData, organizer_profile: e.target.value })}
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 placeholder:text-slate-600 text-sm font-sans rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald focus:border-emerald"
              />
            </div>
          </div>

          <div>
            <label htmlFor="event_description" className="block text-xs sm:text-sm font-sans font-bold text-navy-900 mb-1.5">
              Short Description / Key Rules (optional)
            </label>
            <textarea
              id="event_description"
              rows={3}
              maxLength={500}
              placeholder="Briefly explain tracks, prizes, approval rules, or what to bring..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2.5 bg-offwhite border border-rule text-navy-900 placeholder:text-slate-600 text-sm font-sans rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald focus:border-emerald"
            />
          </div>

          <div>
            <label htmlFor="event_contact" className="block text-xs sm:text-sm font-sans font-bold text-navy-900 mb-1.5">
              WhatsApp / Email (optional, for verification follow-up)
            </label>
            <input
              id="event_contact"
              type="text"
              maxLength={120}
              placeholder="Never displayed publicly"
              value={formData.contact}
              onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
              className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 placeholder:text-slate-600 text-sm font-sans rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald focus:border-emerald"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 bg-navy-900 text-offwhite font-sans font-semibold text-sm rounded-full hover:bg-navy-800 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Submitting..." : "Submit for Review \u2192"}
            </button>
            <p className="mt-2.5 text-center text-xs font-sans text-slate">
              Submissions enter a private review queue (typically 24–48 hrs). Read our{" "}
              <Link href="/privacy" className="text-emerald font-semibold hover:underline">
                Privacy Notice
              </Link>
              .
            </p>
          </div>
        </form>
      )}
    </div>
  );
}
