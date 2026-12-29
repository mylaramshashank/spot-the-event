import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { EventItem } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Sanitizes external URLs to prevent XSS (e.g. javascript: or data: URIs)
 */
export function sanitizeExternalUrl(url?: string): string {
  if (!url) return "#";
  const trimmed = url.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return trimmed;
    }
  } catch {
    // invalid URL format
  }
  return "#";
}

export function formatDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });
  } catch {
    return isoString;
  }
}

export function formatShortDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    const day = d.toLocaleDateString("en-IN", { day: "2-digit", timeZone: "Asia/Kolkata" });
    const month = d.toLocaleDateString("en-IN", { month: "short", timeZone: "Asia/Kolkata" }).toUpperCase();
    return `${day} ${month}`;
  } catch {
    return isoString;
  }
}

export function formatTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    });
  } catch {
    return "";
  }
}

export function getDaysUntil(isoString: string): number {
  const target = new Date(isoString).getTime();
  const now = new Date().getTime();
  const diff = target - now;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export type EventComputedStatus = 'open' | 'closing_soon' | 'ended';

export function getEventStatus(event: EventItem): EventComputedStatus {
  const now = new Date().getTime();
  const deadline = new Date(event.deadline_at).getTime();
  const end = new Date(event.end_at).getTime();

  if (now > end || now > deadline) {
    return 'ended';
  }

  const hoursLeft = (deadline - now) / (1000 * 60 * 60);
  if (hoursLeft > 0 && hoursLeft <= 48) {
    return 'closing_soon';
  }

  return 'open';
}

export function getDeadlineLabel(event: EventItem): string {
  const status = getEventStatus(event);
  if (status === 'ended') {
    return 'Registration closed';
  }
  const deadline = new Date(event.deadline_at).getTime();
  const now = new Date().getTime();
  const hoursLeft = Math.floor((deadline - now) / (1000 * 60 * 60));
  const daysLeft = Math.ceil(hoursLeft / 24);

  if (hoursLeft <= 0) {
    return 'Closing soon';
  }
  if (hoursLeft <= 24) {
    return `Closes in ${hoursLeft}h · ${formatTime(event.deadline_at)} IST`;
  }
  if (daysLeft <= 3) {
    return `Closes in ${daysLeft}d · ${formatShortDate(event.deadline_at)}`;
  }
  return `Closes ${formatShortDate(event.deadline_at)}`;
}

export function formatDeadlineIST(isoString: string): string {
  try {
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return isoString;
    const datePart = d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });
    const timePart = d.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    });
    return `${datePart} · ${timePart} IST`;
  } catch {
    return isoString;
  }
}

export function formatLastVerifiedIST(isoString: string): string {
  try {
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return "Recently reviewed";
    const datePart = d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });
    const timePart = d.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    });
    return `${datePart}, ${timePart} IST`;
  } catch {
    return "Recently reviewed";
  }
}

export function getEventGeoBadge(event: EventItem): string {
  const cityLower = (event.city || "").toLowerCase();
  const isGlobal = cityLower.includes("global");
  const isPanIndia = cityLower.includes("pan-india") || cityLower.includes("india");

  if (event.mode === "online") {
    if (isGlobal) return "Global Online";
    if (isPanIndia) return "India Online";
    return "Online";
  }
  if (event.mode === "hybrid") {
    if (isGlobal) return "Global Hybrid";
    if (isPanIndia) return "India Hybrid";
    return `${event.city || "Hyderabad"} Hybrid`;
  }
  return `${event.city || "Hyderabad"} Offline`;
}

export function getRegisterPlatformLabel(url?: string): string {
  if (!url) return "Official Site";
  try {
    const host = new URL(url).hostname.replace(/^www\./, "").toLowerCase();
    if (host.includes("unstop.com")) return "Unstop";
    if (host.includes("luma.com") || host.includes("lu.ma")) return "Luma";
    if (host.includes("meetup.com")) return "Meetup";
    if (host.includes("devnovate.co")) return "Devnovate";
    if (host.includes("devfolio.co")) return "Devfolio";
    if (host.includes("zoho.com")) return "Zoho";
    if (host.includes("docs.google.com") || host.includes("forms.gle")) return "Google Forms";
    if (host.includes("eventbrite.")) return "Eventbrite";
    return host;
  } catch {
    return "Official Site";
  }
}

export function getRegistrationMethodLabel(event: EventItem): string {
  const combined = `${event.fee_text} ${event.eligibility} ${event.description}`.toLowerCase();
  if (combined.includes("approval required") || combined.includes("subject to host approval")) {
    return "Approval Required";
  }
  if (combined.includes("limited seats") || combined.includes("limited spots")) {
    return "Limited Seats";
  }
  return "Direct Link";
}

export function formatEventDateRange(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  if (Number.isNaN(start.getTime())) return startIso;
  if (Number.isNaN(end.getTime())) return `${formatDate(startIso)} (${formatTime(startIso)})`;

  const startDay = start.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const endDay = end.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

  if (startDay === endDay) {
    return `${formatDate(startIso)} (${formatTime(startIso)} – ${formatTime(endIso)} IST)`;
  }
  return `${formatDate(startIso)} – ${formatDate(endIso)}`;
}

export function groupEventsByWeek(events: EventItem[]): Record<string, EventItem[]> {
  const now = new Date();
  const currentWeekStart = new Date(now);
  currentWeekStart.setDate(now.getDate() - now.getDay());
  currentWeekStart.setHours(0, 0, 0, 0);

  const nextWeekStart = new Date(currentWeekStart);
  nextWeekStart.setDate(currentWeekStart.getDate() + 7);

  const laterStart = new Date(currentWeekStart);
  laterStart.setDate(currentWeekStart.getDate() + 14);

  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  const groups: Record<string, EventItem[]> = {
    "This week": [],
    "Next week": [],
    "Later this month": [],
    "Upcoming": [],
  };

  events.forEach((evt) => {
    const evtDate = new Date(evt.start_at);
    if (evtDate < nextWeekStart) {
      groups["This week"].push(evt);
    } else if (evtDate < laterStart) {
      groups["Next week"].push(evt);
    } else if (evtDate <= endOfMonth) {
      groups["Later this month"].push(evt);
    } else {
      groups["Upcoming"].push(evt);
    }
  });

  // Remove empty groups
  const filtered: Record<string, EventItem[]> = {};
  for (const [key, list] of Object.entries(groups)) {
    if (list.length > 0) {
      filtered[key] = list;
    }
  }
  return filtered;
}
