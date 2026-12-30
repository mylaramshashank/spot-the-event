"use client";

import React, { useState, useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";
import { EventItem, SuggestionItem, EventType, EventMode, EventStatus } from "@/types";
import {
  getEvents,
  saveEvent,
  deleteEvent,
  getSuggestions,
  updateSuggestionStatus,
  getClickAnalytics,
  clearLocalClickStats,
  generateWeeklyDigest,
  DigestMode,
  WHATSAPP_CHANNEL_URL,
} from "@/lib/storage";
import { formatShortDate, getEventStatus, sanitizeExternalUrl } from "@/lib/utils";

function formatForDatetimeInput(isoString: string): string {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return "";
    const offsetMs = d.getTimezoneOffset() * 60000;
    const local = new Date(d.getTime() - offsetMs);
    return local.toISOString().slice(0, 16);
  } catch {
    return "";
  }
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authConfigured, setAuthConfigured] = useState(true);
  const [loginError, setLoginError] = useState("");
  const [formError, setFormError] = useState("");

  const [activeTab, setActiveTab] = useState<"events" | "new_event" | "suggestions" | "digest" | "analytics">("events");

  const [events, setEvents] = useState<EventItem[]>([]);
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [analytics, setAnalytics] = useState(getClickAnalytics());
  const [digestMode, setDigestMode] = useState<DigestMode>("channel");
  const [includeChannelLink, setIncludeChannelLink] = useState(true);
  const [digestSelectedIds, setDigestSelectedIds] = useState<string[]>([]);
  const [digestText, setDigestText] = useState("");
  const [digestCopied, setDigestCopied] = useState(false);
  const [isCleaningClosed, setIsCleaningClosed] = useState(false);
  const [isResettingAnalytics, setIsResettingAnalytics] = useState(false);
  const [isRefreshingAnalytics, setIsRefreshingAnalytics] = useState(false);
  const [analyticsNotice, setAnalyticsNotice] = useState("");
  const [emailConfig, setEmailConfig] = useState<{ configured: boolean; recipient: string }>({
    configured: false,
    recipient: "mylaramshashank@gmail.com",
  });
  const [isSendingTestEmail, setIsSendingTestEmail] = useState(false);
  const [testEmailNotice, setTestEmailNotice] = useState("");
  const [dbMode, setDbMode] = useState<"checking" | "supabase" | "local">("checking");
  const [statusNotice, setStatusNotice] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingPoster, setIsUploadingPoster] = useState(false);

  // Form State for Event Add / Edit
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    slug: "",
    type: "hackathon" as EventType,
    start_at: "2026-11-20T09:00",
    end_at: "2026-11-21T18:00",
    venue_name: "T-Hub Phase 2, Madhapur",
    venue_map_url: "https://maps.google.com/?q=T-Hub+Phase+2+Hyderabad",
    city: "Hyderabad",
    mode: "in_person" as EventMode,
    fee_text: "Free",
    is_free: true,
    eligibility: "Open to all engineering students",
    team_size: "2 to 4 members",
    prize: "₹1,00,000 cash pool",
    organizer: "Hyderabad Dev Community",
    register_url: "https://",
    deadline_at: "2026-11-18T23:59",
    reel_url: "",
    reel_code: "",
    poster_url: "",
    description: "",
    featured_note: "",
    verified: true,
    status: "published" as EventStatus,
  });

  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  const loadData = async () => {
    try {
      const [evRes, sugRes, anaRes] = await Promise.all([
        fetch("/api/admin/events", { cache: "no-store" }),
        fetch("/api/admin/suggestions", { cache: "no-store" }),
        fetch("/api/admin/analytics", { cache: "no-store" }),
      ]);

      if (evRes.ok) {
        const evData = await evRes.json();
        const list: EventItem[] = Array.isArray(evData.events) ? evData.events : [];
        const openIds = list
          .filter((e) => e.status === "published" && getEventStatus(e) !== "ended")
          .map((e) => e.id);
        setEvents(list);
        setDigestSelectedIds(openIds);
        setDigestText(
          generateWeeklyDigest(list, {
            mode: digestMode,
            includeChannelLink,
            selectedIds: openIds,
          })
        );
        setDbMode("supabase");

        if (sugRes.ok) {
          const sugData = await sugRes.json();
          setSuggestions(Array.isArray(sugData.suggestions) ? sugData.suggestions : []);
          if (sugData.emailConfig && typeof sugData.emailConfig.configured === "boolean") {
            setEmailConfig({
              configured: sugData.emailConfig.configured,
              recipient: sugData.emailConfig.recipient || "mylaramshashank@gmail.com",
            });
          }
        }
        if (anaRes.ok) {
          const anaData = await anaRes.json();
          if (anaData.analytics) setAnalytics(anaData.analytics);
        }
        return;
      }

      if (evRes.status === 503) {
        setDbMode("local");
      }
    } catch {
      // Fallback below
    }

    const evts = getEvents();
    const openIds = evts
      .filter((e) => e.status === "published" && getEventStatus(e) !== "ended")
      .map((e) => e.id);
    setEvents(evts);
    setDigestSelectedIds(openIds);
    setSuggestions(getSuggestions());
    setAnalytics(getClickAnalytics());
    setDigestText(
      generateWeeklyDigest(evts, {
        mode: digestMode,
        includeChannelLink,
        selectedIds: openIds,
      })
    );
    setDbMode("local");
  };

  useEffect(() => {
    // Verify active authenticated session cookie on the server
    fetch("/api/admin/auth")
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (typeof data?.configured === "boolean") {
          setAuthConfigured(data.configured);
        }
        if (res.ok && data?.authenticated === true) {
          setIsAuthenticated(true);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoadingAuth(false));
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoggingIn) return;
    setLoginError("");
    setIsLoggingIn(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.authenticated === true) {
        setIsAuthenticated(true);
        setPasswordInput("");
      } else {
        setLoginError(data?.error || "Invalid admin access key. Please check your credentials.");
      }
    } catch {
      setLoginError("Connection error while authenticating.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
    } catch {}
    setIsAuthenticated(false);
  };

  // Auto generate slug from title
  const handleTitleChange = (val: string) => {
    const slug = val
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-");
    setForm((prev) => ({
      ...prev,
      title: val,
      slug: editingEventId ? prev.slug : slug,
    }));
  };

  const handlePosterUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError("");
    setIsUploadingPoster(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.url) {
        setFormError(data?.error || "Failed to upload poster image.");
        return;
      }
      setForm((prev) => ({ ...prev, poster_url: data.url }));
      setStatusNotice("Poster uploaded to Supabase Storage.");
    } catch {
      setFormError("Network error while uploading poster.");
    } finally {
      setIsUploadingPoster(false);
    }
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setFormError("");
    setStatusNotice("");

    const startDate = new Date(form.start_at);
    const endDate = new Date(form.end_at);
    const deadlineDate = new Date(form.deadline_at);

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime()) ||
      Number.isNaN(deadlineDate.getTime())
    ) {
      setFormError("Please enter valid start, end, and deadline dates.");
      return;
    }

    if (endDate.getTime() < startDate.getTime()) {
      setFormError("End date & time must be after the start date & time.");
      return;
    }

    const safeRegisterUrl = sanitizeExternalUrl(form.register_url.trim());
    if (!safeRegisterUrl.startsWith("http://") && !safeRegisterUrl.startsWith("https://")) {
      setFormError("Registration URL must be a valid https:// or http:// link.");
      return;
    }

    const rawMapUrl = form.venue_map_url.trim();
    const safeMapUrl = rawMapUrl ? sanitizeExternalUrl(rawMapUrl) : "";
    if (rawMapUrl && !safeMapUrl.startsWith("http://") && !safeMapUrl.startsWith("https://")) {
      setFormError("Venue Map URL must be a valid https:// or http:// link.");
      return;
    }

    const rawReelUrl = form.reel_url.trim();
    const safeReelUrl = rawReelUrl ? sanitizeExternalUrl(rawReelUrl) : "";
    if (rawReelUrl && !safeReelUrl.startsWith("http://") && !safeReelUrl.startsWith("https://")) {
      setFormError("Instagram Reel URL must be a valid https:// or http:// link.");
      return;
    }

    const rawPosterUrl = form.poster_url.trim();
    const safePosterUrl = rawPosterUrl ? sanitizeExternalUrl(rawPosterUrl) : "";
    if (rawPosterUrl && safePosterUrl === "#") {
      setFormError("Poster URL must start with / or https://.");
      return;
    }

    const cleanSlug = (form.slug.trim() || form.title.trim())
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    if (!cleanSlug) {
      setFormError("Please provide a valid URL slug or title.");
      return;
    }

    const cleanReelCode = form.reel_code.trim();
    if (cleanReelCode && !/^[a-zA-Z0-9_-]{1,32}$/.test(cleanReelCode)) {
      setFormError("Reel code may only contain letters, numbers, hyphens, and underscores.");
      return;
    }

    const eventItem: EventItem = {
      id: editingEventId || `evt-${Date.now()}`,
      slug: cleanSlug,
      title: form.title.trim(),
      type: form.type,
      start_at: startDate.toISOString(),
      end_at: endDate.toISOString(),
      venue_name: form.venue_name.trim(),
      venue_map_url: safeMapUrl || undefined,
      city: form.city.trim() || "Hyderabad",
      mode: form.mode,
      fee_text: form.fee_text.trim(),
      is_free: form.is_free,
      eligibility: form.eligibility.trim(),
      team_size: form.team_size.trim(),
      prize: form.prize.trim() || undefined,
      organizer: form.organizer.trim(),
      register_url: safeRegisterUrl,
      deadline_at: deadlineDate.toISOString(),
      reel_url: safeReelUrl || undefined,
      reel_code: cleanReelCode || undefined,
      poster_url: safePosterUrl || (editingEventId ? events.find((x) => x.id === editingEventId)?.poster_url : undefined),
      description: form.description.trim(),
      featured_note: form.featured_note.trim(),
      verified: form.verified,
      status: form.status,
      created_at: editingEventId ? (events.find((x) => x.id === editingEventId)?.created_at || new Date().toISOString()) : new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (dbMode === "supabase") {
      setIsSaving(true);
      try {
        const res = await fetch("/api/admin/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...eventItem,
            id: editingEventId || undefined,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setFormError(data?.error || "Failed to save event to Supabase.");
          setIsSaving(false);
          return;
        }
        setStatusNotice("Saved live to Supabase — visible to all visitors.");
      } catch {
        setFormError("Network error saving to Supabase.");
        setIsSaving(false);
        return;
      } finally {
        setIsSaving(false);
      }
    } else {
      saveEvent(eventItem);
      setStatusNotice("Saved locally (browser only). Add SUPABASE_SERVICE_ROLE_KEY for global publishing.");
    }

    await loadData();
    resetForm();
    setActiveTab("events");
  };

  const resetForm = () => {
    setEditingEventId(null);
    setForm({
      title: "",
      slug: "",
      type: "hackathon",
      start_at: "2026-11-20T09:00",
      end_at: "2026-11-21T18:00",
      venue_name: "T-Hub Phase 2, Madhapur",
      venue_map_url: "https://maps.google.com/?q=T-Hub+Phase+2+Hyderabad",
      city: "Hyderabad",
      mode: "in_person",
      fee_text: "Free",
      is_free: true,
      eligibility: "Open to all engineering students",
      team_size: "2 to 4 members",
      prize: "₹1,00,000 cash pool",
      organizer: "Hyderabad Dev Community",
      register_url: "https://",
      deadline_at: "2026-11-18T23:59",
      reel_url: "",
      reel_code: "",
      poster_url: "",
      description: "",
      featured_note: "",
      verified: true,
      status: "published",
    });
  };

  const handleEdit = (evt: EventItem) => {
    setEditingEventId(evt.id);
    setForm({
      title: evt.title,
      slug: evt.slug,
      type: evt.type,
      start_at: formatForDatetimeInput(evt.start_at),
      end_at: formatForDatetimeInput(evt.end_at),
      venue_name: evt.venue_name,
      venue_map_url: evt.venue_map_url || "",
      city: evt.city,
      mode: evt.mode,
      fee_text: evt.fee_text,
      is_free: evt.is_free,
      eligibility: evt.eligibility,
      team_size: evt.team_size,
      prize: evt.prize || "",
      organizer: evt.organizer,
      register_url: evt.register_url,
      deadline_at: formatForDatetimeInput(evt.deadline_at),
      reel_url: evt.reel_url || "",
      reel_code: evt.reel_code || "",
      poster_url: evt.poster_url || "",
      description: evt.description,
      featured_note: evt.featured_note,
      verified: evt.verified,
      status: evt.status,
    });
    setActiveTab("new_event");
  };

  const handleDuplicate = async (evt: EventItem) => {
    const duplicated: EventItem = {
      ...evt,
      id: `evt-${Date.now()}`,
      slug: `${evt.slug}-copy-${Date.now().toString().slice(-4)}`,
      title: `${evt.title} (Copy)`,
      status: "draft",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    if (dbMode === "supabase") {
      await fetch("/api/admin/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...duplicated, id: undefined }),
      });
    } else {
      saveEvent(duplicated);
    }
    await loadData();
  };

  const handleDelete = async (id: string) => {
    if (confirm("Delete this event and any stored poster from the database?")) {
      if (dbMode === "supabase") {
        await fetch(`/api/admin/events?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      } else {
        deleteEvent(id);
      }
      await loadData();
    }
  };

  const handleCleanupClosed = async () => {
    const closedEvents = events.filter((e) => getEventStatus(e) === "ended");
    if (closedEvents.length === 0) return;

    if (
      !confirm(
        `Delete all ${closedEvents.length} registration-closed event(s) and unused stored posters from the database to save storage?`
      )
    ) {
      return;
    }

    setIsCleaningClosed(true);
    try {
      if (dbMode === "supabase") {
        const res = await fetch("/api/admin/events?scope=closed", { method: "DELETE" });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          setStatusNotice(
            `Removed ${data.deletedCount ?? closedEvents.length} closed event(s) and ${data.removedStorageFiles ?? 0} stored poster(s).`
          );
        } else {
          setStatusNotice(data?.error || "Failed to clean up closed events.");
        }
      } else {
        closedEvents.forEach((evt) => deleteEvent(evt.id));
        setStatusNotice(`Removed ${closedEvents.length} closed event(s).`);
      }
      await loadData();
    } finally {
      setIsCleaningClosed(false);
    }
  };

  const handleToggleStatus = async (evt: EventItem) => {
    const newStatus: EventStatus = evt.status === "published" ? "hidden" : "published";
    if (dbMode === "supabase") {
      await fetch("/api/admin/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...evt, status: newStatus }),
      });
    } else {
      saveEvent({ ...evt, status: newStatus });
    }
    await loadData();
  };

  const handleUpdateSuggestionStatus = async (id: string, status: SuggestionItem["status"]) => {
    if (dbMode === "supabase") {
      await fetch("/api/admin/suggestions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
    } else {
      updateSuggestionStatus(id, status);
    }
    await loadData();
  };

  const handleApproveSuggestion = async (sug: SuggestionItem) => {
    await handleUpdateSuggestionStatus(sug.id, "approved");
    setEditingEventId(null);
    setForm((prev) => ({
      ...prev,
      title: sug.name,
      slug: sug.name.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-"),
      register_url: sug.url,
      organizer: sug.organizer || sug.college || "Organized via community",
      status: "draft",
    }));
    setActiveTab("new_event");
  };

  const handleDeleteSuggestion = async (id: string) => {
    if (!confirm("Delete this suggestion from the database?")) return;
    if (dbMode === "supabase") {
      await fetch(`/api/admin/suggestions?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    }
    await loadData();
  };

  const handleSendTestEmail = async () => {
    setIsSendingTestEmail(true);
    setTestEmailNotice("");
    try {
      const res = await fetch("/api/admin/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test_email" }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.emailConfig && typeof data.emailConfig.configured === "boolean") {
        setEmailConfig({
          configured: data.emailConfig.configured,
          recipient: data.emailConfig.recipient || "mylaramshashank@gmail.com",
        });
      }
      if (res.ok && data.delivered) {
        setTestEmailNotice(`Test email sent to ${data.recipient || emailConfig.recipient}. Check inbox or spam.`);
      } else {
        setTestEmailNotice(data?.error || "Email not sent. Make sure RESEND_API_KEY is added in Vercel.");
      }
    } catch {
      setTestEmailNotice("Network error while testing email delivery.");
    } finally {
      setIsSendingTestEmail(false);
    }
  };

  const handleRefreshAnalytics = async () => {
    setIsRefreshingAnalytics(true);
    setAnalyticsNotice("");
    try {
      if (dbMode === "supabase") {
        const res = await fetch(`/api/admin/analytics?ts=${Date.now()}`, { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.analytics) {
          setAnalytics(data.analytics);
          setAnalyticsNotice("Synced latest click counts from Supabase.");
        } else {
          setAnalyticsNotice(data?.error || "Could not refresh click analytics.");
        }
      } else {
        setAnalytics(getClickAnalytics());
        setAnalyticsNotice("Refreshed local click analytics.");
      }
    } finally {
      setIsRefreshingAnalytics(false);
    }
  };

  const handleResetAnalytics = async () => {
    if (
      !confirm(
        "Reset ALL click analytics to 0? This permanently clears tracked clicks in Supabase so tracking starts fresh from today."
      )
    ) {
      return;
    }
    setIsResettingAnalytics(true);
    setAnalyticsNotice("");
    try {
      clearLocalClickStats();
      if (dbMode === "supabase") {
        const res = await fetch("/api/admin/analytics", { method: "DELETE" });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setAnalyticsNotice(data?.error || "Failed to clear Supabase analytics.");
          return;
        }
        setAnalyticsNotice(`Reset complete — cleared ${data.deletedCount ?? 0} tracked click record(s).`);
      } else {
        setAnalyticsNotice("Cleared local click analytics.");
      }
      await loadData();
    } finally {
      setIsResettingAnalytics(false);
    }
  };

  const rebuildDigest = (
    nextMode: DigestMode,
    nextIncludeChannel: boolean,
    nextSelectedIds: string[]
  ) => {
    setDigestMode(nextMode);
    setIncludeChannelLink(nextIncludeChannel);
    setDigestSelectedIds(nextSelectedIds);
    setDigestText(
      generateWeeklyDigest(events, {
        mode: nextMode,
        includeChannelLink: nextIncludeChannel,
        selectedIds: nextSelectedIds,
      })
    );
  };

  const handleToggleDigestEvent = (id: string) => {
    const nextIds = digestSelectedIds.includes(id)
      ? digestSelectedIds.filter((item) => item !== id)
      : [...digestSelectedIds, id];
    rebuildDigest(digestMode, includeChannelLink, nextIds);
  };

  const handleCopyDigest = () => {
    navigator.clipboard?.writeText(digestText).catch(() => {});
    setDigestCopied(true);
    setTimeout(() => setDigestCopied(false), 2000);
  };

  const handleCopyAndOpenChannel = () => {
    navigator.clipboard?.writeText(digestText).catch(() => {});
    setDigestCopied(true);
    setTimeout(() => setDigestCopied(false), 2500);
    window.open(WHATSAPP_CHANNEL_URL, "_blank", "noopener,noreferrer");
  };

  // Loading session check
  if (isLoadingAuth) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <p className="text-xs font-sans text-slate">Verifying admin session...</p>
      </div>
    );
  }

  // Login View
  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <div className="bg-paper border border-rule p-6 sm:p-8 rounded-sm">
          <span className="text-[11px] font-sans font-semibold tracking-eyebrow uppercase text-emerald block mb-1">
            VENLIX INTERNAL
          </span>
          <h1 className="font-display text-3xl font-semibold text-navy-900 mb-2">
            Spot the Event Admin
          </h1>
          <p className="text-xs font-sans text-slate mb-6">
            Private management console for Shashank and Divyend.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            {!authConfigured && (
              <div className="p-3 bg-navy-900/5 border border-navy-900/20 text-navy-900 text-xs font-sans font-medium rounded-sm">
                Server admin authentication is not yet configured. Set <code className="font-mono">ADMIN_PASSWORD</code> and <code className="font-mono">ADMIN_SESSION_SECRET</code> in your deployment environment variables.
              </div>
            )}
            {loginError && (
              <div className="p-3 bg-rust/10 border border-rust/30 text-rust text-xs font-sans font-medium rounded-sm">
                {loginError}
              </div>
            )}
            <div>
              <label className="block text-xs font-sans font-semibold uppercase tracking-eyebrow text-navy-900 mb-1.5">
                Admin Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  maxLength={256}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full h-11 pl-4 pr-11 bg-offwhite border border-rule text-navy-900 text-sm font-sans rounded-sm focus:outline-none focus:ring-2 focus:ring-emerald"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate hover:text-navy-900 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={isLoggingIn || !authConfigured}
              className="w-full h-11 bg-navy-900 text-offwhite text-sm font-sans font-semibold rounded-sm hover:bg-navy-700 active:scale-95 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoggingIn ? "Signing In..." : "Sign In to Console"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Admin Dashboard
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-rule">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-sans font-semibold tracking-eyebrow uppercase text-emerald">
              VENLIX ADMIN CONSOLE
            </span>
            {dbMode === "supabase" && (
              <span className="px-2 py-0.5 text-[10px] font-semibold uppercase rounded-full bg-emerald-100 text-emerald-600">
                Supabase Connected · Global Live
              </span>
            )}
            {dbMode === "local" && (
              <span className="px-2 py-0.5 text-[10px] font-semibold uppercase rounded-full bg-rust/10 text-rust">
                Local Fallback (Set SUPABASE_SERVICE_ROLE_KEY)
              </span>
            )}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-navy-900">
            Spot the Event Control
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              resetForm();
              setActiveTab("new_event");
            }}
            className="h-10 px-4 bg-emerald text-offwhite text-xs font-sans font-semibold rounded-sm hover:bg-emerald/90 transition-colors"
          >
            + New Event
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="h-10 px-3 bg-paper border border-rule text-slate text-xs font-sans font-semibold rounded-sm hover:text-navy-900 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      {statusNotice && (
        <div className="mb-4 p-3 bg-emerald-100/80 border border-emerald/30 rounded-sm text-xs font-sans text-navy-900 flex items-center justify-between gap-2">
          <span>{statusNotice}</span>
          <button type="button" onClick={() => setStatusNotice("")} className="underline text-slate hover:text-navy-900">
            Dismiss
          </button>
        </div>
      )}
      <div className="flex gap-2 border-b border-rule pb-2 mb-6 overflow-x-auto scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveTab("events")}
          className={`px-4 py-2 text-xs font-sans font-semibold rounded-sm transition-colors whitespace-nowrap ${
            activeTab === "events" ? "bg-navy-900 text-offwhite" : "text-slate hover:text-navy-900"
          }`}
        >
          All Events ({events.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("new_event")}
          className={`px-4 py-2 text-xs font-sans font-semibold rounded-sm transition-colors whitespace-nowrap ${
            activeTab === "new_event" ? "bg-navy-900 text-offwhite" : "text-slate hover:text-navy-900"
          }`}
        >
          {editingEventId ? "Edit Event" : "Create Event"}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("suggestions")}
          className={`px-4 py-2 text-xs font-sans font-semibold rounded-sm transition-colors whitespace-nowrap ${
            activeTab === "suggestions" ? "bg-navy-900 text-offwhite" : "text-slate hover:text-navy-900"
          }`}
        >
          Suggestions Queue ({suggestions.filter((s) => s.status === "pending").length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("digest")}
          className={`px-4 py-2 text-xs font-sans font-semibold rounded-sm transition-colors whitespace-nowrap ${
            activeTab === "digest" ? "bg-navy-900 text-offwhite" : "text-slate hover:text-navy-900"
          }`}
        >
          WhatsApp Digest Generator
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("analytics")}
          className={`px-4 py-2 text-xs font-sans font-semibold rounded-sm transition-colors whitespace-nowrap ${
            activeTab === "analytics" ? "bg-navy-900 text-offwhite" : "text-slate hover:text-navy-900"
          }`}
        >
          Click Analytics ({analytics.totalClicks})
        </button>
      </div>

      {/* TAB 1: EVENTS LIST */}
      {activeTab === "events" && (
        <div className="space-y-3">
          {(() => {
            const openCount = events.filter((e) => getEventStatus(e) !== "ended").length;
            const closedCount = events.length - openCount;
            return (
              <div className="flex flex-wrap items-center justify-between gap-3 bg-paper border border-rule p-3.5 rounded-sm">
                <p className="text-xs font-sans text-slate">
                  <strong className="text-navy-900">{openCount}</strong> open ·{" "}
                  <strong className="text-navy-900">{closedCount}</strong> registration-closed
                </p>
                {closedCount > 0 && (
                  <button
                    type="button"
                    disabled={isCleaningClosed}
                    onClick={handleCleanupClosed}
                    className="px-3 py-1.5 text-xs font-sans font-semibold text-rust bg-rust/10 border border-rust/25 rounded-sm hover:bg-rust hover:text-offwhite transition-colors disabled:opacity-50"
                  >
                    {isCleaningClosed
                      ? "Cleaning DB..."
                      : `Clean Up Closed Events (${closedCount})`}
                  </button>
                )}
              </div>
            );
          })()}

          {events.map((evt) => {
            const isClosed = getEventStatus(evt) === "ended";
            return (
              <div
                key={evt.id}
                className="bg-paper border border-rule p-4 sm:p-5 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-sans font-semibold uppercase ${
                        evt.status === "published"
                          ? "bg-emerald-100 text-emerald"
                          : "bg-rule text-slate"
                      }`}
                    >
                      {evt.status}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-sans font-semibold uppercase ${
                        isClosed
                          ? "bg-rust/10 text-rust"
                          : "bg-surface border border-rule text-navy-900"
                      }`}
                    >
                      {isClosed ? "Closed" : "Open"}
                    </span>
                    <span className="text-xs text-slate font-sans">
                      {formatShortDate(evt.start_at)} · {evt.type}
                    </span>
                    {evt.reel_code && (
                      <span className="text-xs text-navy-900 font-semibold font-mono">
                        /r/{evt.reel_code}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-semibold text-navy-900">
                    {evt.title}
                  </h3>
                  <p className="text-xs font-sans text-slate">
                    {evt.venue_name} · {evt.fee_text}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-rule">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(evt)}
                    className="px-2.5 py-1 text-xs font-sans font-medium bg-offwhite border border-rule hover:border-navy-900 rounded-sm"
                  >
                    {evt.status === "published" ? "Hide" : "Publish"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEdit(evt)}
                    className="px-2.5 py-1 text-xs font-sans font-medium bg-offwhite border border-rule hover:border-navy-900 rounded-sm"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicate(evt)}
                    className="px-2.5 py-1 text-xs font-sans font-medium bg-offwhite border border-rule hover:border-navy-900 rounded-sm"
                  >
                    Duplicate
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(evt.id)}
                    className="px-2.5 py-1 text-xs font-sans font-medium text-rust bg-rust/10 border border-rust/20 rounded-sm hover:bg-rust hover:text-offwhite transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: CREATE / EDIT EVENT FORM */}
      {activeTab === "new_event" && (
        <form onSubmit={handleSaveEvent} className="bg-paper border border-rule p-6 sm:p-8 rounded-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-rule">
            <h2 className="font-display text-2xl font-semibold text-navy-900">
              {editingEventId ? "Edit Event Details" : "Add New Event (Under 60 Seconds)"}
            </h2>
            {editingEventId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-sans text-slate hover:text-navy-900 underline"
              >
                Cancel Edit
              </button>
            )}
          </div>

          {formError && (
            <div className="mb-4 p-3 bg-rust/10 border border-rust/30 text-rust text-xs font-sans font-medium rounded-sm">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-sans font-semibold uppercase tracking-eyebrow text-navy-900 mb-1">
                Event Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Build Hyderabad Hackathon 2026"
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 text-sm font-sans rounded-sm focus:ring-2 focus:ring-emerald focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-sans font-semibold uppercase tracking-eyebrow text-navy-900 mb-1">
                Slug (URL identifier) *
              </label>
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 text-sm font-sans rounded-sm focus:ring-2 focus:ring-emerald focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-sans font-semibold uppercase tracking-eyebrow text-navy-900 mb-1">
                Short Reel Code (e.g. 42 for /r/42)
              </label>
              <input
                type="text"
                value={form.reel_code}
                onChange={(e) => setForm({ ...form, reel_code: e.target.value })}
                placeholder="e.g. 07"
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 text-sm font-sans rounded-sm focus:ring-2 focus:ring-emerald focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-sans font-semibold uppercase tracking-eyebrow text-navy-900 mb-1">
                Event Type
              </label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as EventType })}
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 text-sm font-sans rounded-sm focus:ring-2 focus:ring-emerald focus:outline-none"
              >
                <option value="hackathon">Hackathon</option>
                <option value="meetup">Meetup</option>
                <option value="workshop">Workshop</option>
                <option value="conference">Conference</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-sans font-semibold uppercase tracking-eyebrow text-navy-900 mb-1">
                Mode
              </label>
              <select
                value={form.mode}
                onChange={(e) => setForm({ ...form, mode: e.target.value as EventMode })}
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 text-sm font-sans rounded-sm focus:ring-2 focus:ring-emerald focus:outline-none"
              >
                <option value="in_person">In Person</option>
                <option value="online">Online</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-sans font-semibold uppercase tracking-eyebrow text-navy-900 mb-1">
                Start Date & Time *
              </label>
              <input
                type="datetime-local"
                required
                value={form.start_at}
                onChange={(e) => setForm({ ...form, start_at: e.target.value })}
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 text-sm font-sans rounded-sm focus:ring-2 focus:ring-emerald focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-sans font-semibold uppercase tracking-eyebrow text-navy-900 mb-1">
                Registration Deadline *
              </label>
              <input
                type="datetime-local"
                required
                value={form.deadline_at}
                onChange={(e) => setForm({ ...form, deadline_at: e.target.value })}
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 text-sm font-sans rounded-sm focus:ring-2 focus:ring-emerald focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-sans font-semibold uppercase tracking-eyebrow text-navy-900 mb-1">
                Venue Name *
              </label>
              <input
                type="text"
                required
                value={form.venue_name}
                onChange={(e) => setForm({ ...form, venue_name: e.target.value })}
                placeholder="e.g. T-Hub Phase 2, Madhapur, Hyderabad"
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 text-sm font-sans rounded-sm focus:ring-2 focus:ring-emerald focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-sans font-semibold uppercase tracking-eyebrow text-navy-900 mb-1">
                Registration URL *
              </label>
              <input
                type="url"
                required
                value={form.register_url}
                onChange={(e) => setForm({ ...form, register_url: e.target.value })}
                placeholder="https://..."
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 text-sm font-sans rounded-sm focus:ring-2 focus:ring-emerald focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-sans font-semibold uppercase tracking-eyebrow text-navy-900 mb-1">
                Instagram Reel URL
              </label>
              <input
                type="url"
                value={form.reel_url}
                onChange={(e) => setForm({ ...form, reel_url: e.target.value })}
                placeholder="https://instagram.com/reel/..."
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 text-sm font-sans rounded-sm focus:ring-2 focus:ring-emerald focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-sans font-semibold uppercase tracking-eyebrow text-navy-900 mb-1">
                Fee Text
              </label>
              <input
                type="text"
                value={form.fee_text}
                onChange={(e) => setForm({ ...form, fee_text: e.target.value })}
                placeholder="Free or ₹499"
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 text-sm font-sans rounded-sm focus:ring-2 focus:ring-emerald focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-sans font-semibold uppercase tracking-eyebrow text-navy-900 mb-1">
                Prize Pool
              </label>
              <input
                type="text"
                value={form.prize}
                onChange={(e) => setForm({ ...form, prize: e.target.value })}
                placeholder="e.g. ₹2,00,000 cash pool"
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 text-sm font-sans rounded-sm focus:ring-2 focus:ring-emerald focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-sans font-semibold uppercase tracking-eyebrow text-navy-900 mb-1">
                Organizer
              </label>
              <input
                type="text"
                value={form.organizer}
                onChange={(e) => setForm({ ...form, organizer: e.target.value })}
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 text-sm font-sans rounded-sm focus:ring-2 focus:ring-emerald focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-sans font-semibold uppercase tracking-eyebrow text-navy-900 mb-1">
                Publish Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as EventStatus })}
                className="w-full h-11 px-4 bg-offwhite border border-rule text-navy-900 text-sm font-sans rounded-sm focus:ring-2 focus:ring-emerald focus:outline-none"
              >
                <option value="published">Published (Visible to public)</option>
                <option value="draft">Draft (Private)</option>
                <option value="hidden">Hidden</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-sans font-semibold uppercase tracking-eyebrow text-navy-900 mb-1">
                Event Poster Banner (Upload or Paste URL)
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={form.poster_url}
                  onChange={(e) => setForm({ ...form, poster_url: e.target.value })}
                  placeholder="/posters/... or https://..."
                  className="w-full sm:flex-1 h-11 px-4 bg-offwhite border border-rule text-navy-900 text-sm font-sans rounded-sm focus:ring-2 focus:ring-emerald focus:outline-none"
                />
                <label className="h-11 px-4 bg-paper border border-navy-900/20 text-navy-900 text-xs font-sans font-semibold rounded-sm hover:border-navy-900 flex items-center justify-center cursor-pointer shrink-0">
                  {isUploadingPoster ? "Uploading..." : "Upload Image"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={isUploadingPoster || dbMode !== "supabase"}
                    onChange={handlePosterUpload}
                    className="hidden"
                  />
                </label>
              </div>
              {form.poster_url && (
                <p className="mt-1 text-[11px] text-emerald-600 truncate">
                  Active poster: {form.poster_url}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-sans font-semibold uppercase tracking-eyebrow text-navy-900 mb-1">
                Full Description
              </label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Event summary, schedule, and team requirements..."
                className="w-full p-4 bg-offwhite border border-rule text-navy-900 text-sm font-sans rounded-sm focus:ring-2 focus:ring-emerald focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-rule">
            <button
              type="button"
              onClick={resetForm}
              className="h-11 px-5 border border-rule rounded-sm text-xs font-sans font-semibold text-slate hover:text-navy-900"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={isSaving || isUploadingPoster}
              className="h-11 px-6 bg-navy-900 text-offwhite rounded-sm text-xs font-sans font-semibold hover:bg-navy-700 active:scale-95 transition-all disabled:opacity-50"
            >
              {isSaving ? "Saving..." : editingEventId ? "Save Changes" : "Publish Event"}
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: SUGGESTIONS QUEUE */}
      {activeTab === "suggestions" && (
        <div className="space-y-4">
          <div className="bg-paper border border-rule p-4 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded text-xs font-sans font-semibold ${
                    emailConfig.configured
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-rust/10 text-rust"
                  }`}
                >
                  {emailConfig.configured ? "Email Alerts Active" : "Email Key Missing"}
                </span>
                <span className="text-xs font-sans font-semibold text-navy-900">
                  {emailConfig.recipient}
                </span>
              </div>
              <p className="text-xs font-sans text-slate">
                {emailConfig.configured
                  ? "Every new /suggest submission triggers an instant email alert to your Gmail."
                  : "Add RESEND_API_KEY in Vercel Environment Variables (free at resend.com) and redeploy to activate instant Gmail alerts."}
              </p>
              {testEmailNotice && (
                <p className="text-xs font-sans font-semibold text-navy-900">
                  {testEmailNotice}
                </p>
              )}
            </div>

            <button
              type="button"
              disabled={isSendingTestEmail}
              onClick={handleSendTestEmail}
              className="px-3.5 py-2 bg-navy-900 text-offwhite text-xs font-sans font-semibold rounded-sm hover:bg-navy-800 transition-colors shrink-0 disabled:opacity-50"
            >
              {isSendingTestEmail ? "Sending..." : "Send Test Email"}
            </button>
          </div>

          <p className="text-xs font-sans text-slate">
            Community submissions submitted via /suggest. Review and approve into a draft event.
          </p>

          {suggestions.length === 0 ? (
            <div className="p-8 bg-paper border border-rule rounded-sm text-center text-sm font-sans text-slate">
              No suggestions in the queue.
            </div>
          ) : (
            suggestions.map((sug) => (
              <div
                key={sug.id}
                className="bg-paper border border-rule p-4 sm:p-5 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-sans font-semibold uppercase ${
                        sug.status === "pending"
                          ? "bg-rust/10 text-rust"
                          : sug.status === "approved"
                          ? "bg-emerald-100 text-emerald"
                          : "bg-rule text-slate"
                      }`}
                    >
                      {sug.status}
                    </span>
                    <span className="text-xs font-sans text-slate">
                      {new Date(sug.created_at).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <h4 className="font-display text-lg font-semibold text-navy-900">
                    {sug.name}
                  </h4>
                  <p className="text-xs font-sans text-slate mt-0.5">
                    Organizer: {sug.organizer} {sug.college && `· College: ${sug.college}`}
                  </p>
                  <a
                    href={sanitizeExternalUrl(sug.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-emerald underline mt-1 inline-block"
                  >
                    {sug.url}
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {sug.status === "pending" && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleApproveSuggestion(sug)}
                        className="px-3 py-1.5 bg-emerald text-offwhite text-xs font-sans font-semibold rounded-sm hover:bg-emerald/90"
                      >
                        Approve to Draft &rarr;
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateSuggestionStatus(sug.id, "rejected")}
                        className="px-3 py-1.5 bg-paper border border-rule text-slate text-xs font-sans font-medium rounded-sm hover:text-navy-900"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteSuggestion(sug.id)}
                    className="px-3 py-1.5 bg-rust/10 border border-rust/20 text-rust text-xs font-sans font-medium rounded-sm hover:bg-rust hover:text-offwhite transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: WHATSAPP CHANNEL DIGEST GENERATOR */}
      {activeTab === "digest" && (() => {
        const openEvents = events.filter(
          (e) => e.status === "published" && getEventStatus(e) !== "ended"
        );
        const waShareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(digestText)}`;

        return (
          <div className="bg-paper border border-rule p-6 sm:p-8 rounded-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-rule">
              <div>
                <h2 className="font-display text-2xl font-semibold text-navy-900">
                  WhatsApp Channel Digest Generator
                </h2>
                <p className="text-xs font-sans text-slate mt-1">
                  Auto-filters to open events only, uses your short <code className="text-navy-900 font-semibold">/r/code</code> links, and formats for WhatsApp Channels.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyAndOpenChannel}
                  className="h-10 px-4 bg-emerald text-offwhite text-xs font-sans font-semibold rounded-sm hover:bg-emerald/90 active:scale-95 transition-all"
                >
                  {digestCopied ? "Copied! Opening Channel..." : "Copy & Open WhatsApp Channel \u2192"}
                </button>
                <button
                  type="button"
                  onClick={handleCopyDigest}
                  className="h-10 px-3.5 bg-offwhite border border-rule text-navy-900 text-xs font-sans font-semibold rounded-sm hover:border-navy-900 transition-colors"
                >
                  {digestCopied ? "Copied!" : "Copy Only"}
                </button>
                <a
                  href={waShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-10 px-3.5 bg-offwhite border border-rule text-navy-900 text-xs font-sans font-semibold rounded-sm hover:border-navy-900 inline-flex items-center transition-colors"
                >
                  Share to Chats &rarr;
                </a>
              </div>
            </div>

            {/* Format selector + options */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: "channel", label: "Channel Broadcast" },
                    { id: "urgent", label: "Closing Soon Alert" },
                    { id: "compact", label: "Compact List" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => rebuildDigest(tab.id, includeChannelLink, digestSelectedIds)}
                    className={`px-3 py-1.5 text-xs font-sans font-semibold rounded-sm border transition-colors ${
                      digestMode === tab.id
                        ? "bg-navy-900 text-offwhite border-navy-900"
                        : "bg-offwhite text-slate border-rule hover:text-navy-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-sans text-navy-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeChannelLink}
                  onChange={(e) =>
                    rebuildDigest(digestMode, e.target.checked, digestSelectedIds)
                  }
                  className="rounded border-rule accent-emerald"
                />
                <span>Include WhatsApp Channel invite link</span>
              </label>
            </div>

            {/* Event picker checkboxes */}
            {openEvents.length > 0 && (
              <div className="bg-offwhite border border-rule p-3.5 rounded-sm space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-sans font-semibold text-navy-900">
                    Include Open Events ({digestSelectedIds.length}/{openEvents.length})
                  </span>
                  <div className="flex items-center gap-3 text-xs font-sans">
                    <button
                      type="button"
                      onClick={() =>
                        rebuildDigest(
                          digestMode,
                          includeChannelLink,
                          openEvents.map((e) => e.id)
                        )
                      }
                      className="text-emerald font-semibold hover:underline"
                    >
                      Select All
                    </button>
                    <button
                      type="button"
                      onClick={() => rebuildDigest(digestMode, includeChannelLink, [])}
                      className="text-slate hover:text-navy-900 underline"
                    >
                      Clear
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {openEvents.map((evt) => (
                    <label
                      key={evt.id}
                      className="flex items-center gap-2 text-xs font-sans text-navy-900 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={digestSelectedIds.includes(evt.id)}
                        onChange={() => handleToggleDigestEvent(evt.id)}
                        className="rounded border-rule accent-emerald"
                      />
                      <span className="truncate">
                        {evt.title} ({formatShortDate(evt.deadline_at)})
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-sans text-slate">
                  Editable message preview · {digestText.length} characters
                </span>
                <button
                  type="button"
                  onClick={() =>
                    rebuildDigest(digestMode, includeChannelLink, digestSelectedIds)
                  }
                  className="text-xs font-sans font-semibold text-navy-900 hover:text-emerald underline"
                >
                  Reset Draft
                </button>
              </div>
              <textarea
                rows={15}
                value={digestText}
                onChange={(e) => setDigestText(e.target.value)}
                className="w-full p-4 bg-offwhite border border-rule text-navy-900 font-mono text-xs sm:text-sm rounded-sm leading-relaxed focus:outline-none focus:border-navy-900"
              />
            </div>

            <p className="text-xs font-sans text-slate">
              WhatsApp Channels do not support automatic pre-filled links from external websites, so{" "}
              <strong className="text-navy-900">Copy &amp; Open WhatsApp Channel</strong> copies your formatted message first and opens your Channel ready to paste and send.
            </p>
          </div>
        );
      })()}

      {/* TAB 5: CLICK ANALYTICS */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          <div className="bg-paper border border-rule p-4 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-xs font-sans font-semibold text-navy-900">
                Real-time Click Analytics (no cache, paginated beyond 1,000 rows)
              </p>
              {analyticsNotice && (
                <p className="text-xs font-sans font-semibold text-emerald">{analyticsNotice}</p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isRefreshingAnalytics}
                onClick={handleRefreshAnalytics}
                className="px-3.5 py-2 bg-navy-900 text-offwhite text-xs font-sans font-semibold rounded-sm hover:bg-navy-800 transition-colors disabled:opacity-50"
              >
                {isRefreshingAnalytics ? "Refreshing..." : "Refresh Data"}
              </button>
              <button
                type="button"
                disabled={isResettingAnalytics}
                onClick={handleResetAnalytics}
                className="px-3.5 py-2 bg-rust/10 border border-rust/30 text-rust text-xs font-sans font-semibold rounded-sm hover:bg-rust hover:text-offwhite transition-colors disabled:opacity-50"
              >
                {isResettingAnalytics ? "Resetting..." : "Reset All Clicks"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-paper border border-rule p-4 rounded-sm">
              <span className="text-slate text-xs font-sans">Total Tracked</span>
              <div className="font-display text-3xl font-semibold text-navy-900 mt-1">
                {analytics.totalClicks}
              </div>
            </div>
            <div className="bg-paper border border-rule p-4 rounded-sm">
              <span className="text-slate text-xs font-sans">Register Clicks</span>
              <div className="font-display text-3xl font-semibold text-emerald mt-1">
                {analytics.byKind.register}
              </div>
            </div>
            <div className="bg-paper border border-rule p-4 rounded-sm">
              <span className="text-slate text-xs font-sans">WhatsApp Joins</span>
              <div className="font-display text-3xl font-semibold text-navy-900 mt-1">
                {analytics.byKind.whatsapp}
              </div>
            </div>
            <div className="bg-paper border border-rule p-4 rounded-sm">
              <span className="text-slate text-xs font-sans">Instagram Taps</span>
              <div className="font-display text-3xl font-semibold text-navy-900 mt-1">
                {analytics.byKind.instagram}
              </div>
            </div>
            <div className="bg-paper border border-rule p-4 rounded-sm">
              <span className="text-slate text-xs font-sans">Share &amp; Calendar</span>
              <div className="font-display text-3xl font-semibold text-navy-700 mt-1">
                {analytics.byKind.share + analytics.byKind.calendar}
              </div>
            </div>
            <div className="bg-paper border border-rule p-4 rounded-sm">
              <span className="text-slate text-xs font-sans">Venlix Visits</span>
              <div className="font-display text-3xl font-semibold text-navy-700 mt-1">
                {analytics.byKind.venlix}
              </div>
            </div>
          </div>

          <div className="bg-paper border border-rule p-6 rounded-sm">
            <h3 className="font-display text-xl font-semibold text-navy-900 mb-4 pb-2 border-b border-rule">
              Top Events by Register Clicks
            </h3>
            {analytics.topEvents.length === 0 ? (
              <p className="text-xs font-sans text-slate">No registrations recorded yet.</p>
            ) : (
              <div className="space-y-2">
                {analytics.topEvents.map((item, idx) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between py-2 border-b border-rule/50 text-xs font-sans"
                  >
                    <span className="font-medium text-navy-900">
                      {idx + 1}. {item.title}
                    </span>
                    <span className="font-semibold text-emerald bg-emerald-100 px-2 py-0.5 rounded shrink-0">
                      {item.clicks} clicks
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-paper border border-rule p-6 rounded-sm">
            <h3 className="font-display text-xl font-semibold text-navy-900 mb-4 pb-2 border-b border-rule">
              Recent Click Activity (Latest 20)
            </h3>
            {analytics.recent.length === 0 ? (
              <p className="text-xs font-sans text-slate">No click activity recorded yet.</p>
            ) : (
              <div className="space-y-2">
                {analytics.recent.map((clk) => (
                  <div
                    key={clk.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-2 border-b border-rule/50 text-xs font-sans"
                  >
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span className="px-2 py-0.5 rounded bg-surface border border-rule font-semibold uppercase text-[10px] text-navy-900">
                        {clk.kind}
                      </span>
                      <span className="font-medium text-navy-900 truncate">
                        {clk.event_title || clk.source}
                      </span>
                      {clk.event_title && (
                        <span className="text-slate text-[11px]">({clk.source})</span>
                      )}
                    </div>
                    <span className="text-slate shrink-0 text-[11px] tabular-nums">
                      {new Date(clk.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
