import { Metadata } from "next";
import { notFound } from "next/navigation";
import { fetchPublishedEventsServer } from "@/lib/supabase/server";
import { EventDetailClient } from "@/components/events/EventDetailClient";
import { formatDate, getEventGeoBadge, sanitizeExternalUrl } from "@/lib/utils";

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  const events = await fetchPublishedEventsServer();
  return events.map((event) => ({ slug: event.slug }));
}

interface EventPageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: EventPageProps): Promise<Metadata> {
  const allEvents = await fetchPublishedEventsServer();
  const event = allEvents.find((e) => e.slug === params.slug);

  if (!event) {
    return {
      title: "Event Not Found · Spot the Event",
      description: "This Hyderabad tech event or hackathon could not be found.",
    };
  }

  const geoLabel = getEventGeoBadge(event);
  const title = `${event.title} · ${geoLabel}`;
  const cleanDesc = (event.featured_note || event.description || "")
    .replace(/⚠️\s*/g, "")
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 155);

  const locationContext =
    event.mode === "online"
      ? `${geoLabel}`
      : `${event.venue_name.split(",")[0]} (${geoLabel})`;
  const description = `${event.title} — ${locationContext} (${formatDate(event.start_at)}). ${cleanDesc}`;
  const canonicalUrl = `https://spot-the-event.vercel.app/events/${event.slug}`;
  const posterUrl = event.poster_url ? sanitizeExternalUrl(event.poster_url) : "/og-image.png";
  const absolutePosterUrl = posterUrl.startsWith("http")
    ? posterUrl
    : `https://spot-the-event.vercel.app${posterUrl}`;

  return {
    title,
    description,
    keywords: [
      event.title,
      event.type,
      "hackathons in hyderabad",
      "hyderabad tech events",
      "hyderabad hackathons 2026",
      "developer meetups hyderabad",
      event.organizer,
      event.city,
      "spot the event",
      "buildwithshashankk",
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "Spot the Event",
      locale: "en_IN",
      type: "article",
      images: [
        {
          url: absolutePosterUrl,
          alt: event.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [absolutePosterUrl],
      creator: "@buildwithshashankk",
    },
  };
}

export default async function EventPage({ params }: EventPageProps) {
  const allEvents = await fetchPublishedEventsServer();
  const event = allEvents.find((e) => e.slug === params.slug);

  if (!event) {
    notFound();
  }

  const isEnded = new Date(event.deadline_at || event.end_at).getTime() < Date.now();
  const safeRegUrl = sanitizeExternalUrl(event.register_url);
  const posterUrl = event.poster_url ? sanitizeExternalUrl(event.poster_url) : "/og-image.png";
  const absolutePosterUrl = posterUrl.startsWith("http")
    ? posterUrl
    : `https://spot-the-event.vercel.app${posterUrl}`;

  const placeLocation = {
    "@type": "Place",
    name: event.venue_name,
    address: {
      "@type": "PostalAddress",
      addressLocality: event.city || "Hyderabad",
      addressRegion: (event.city || "").toLowerCase().includes("hyderabad") ? "Telangana" : "India",
      addressCountry: "IN",
    },
  };
  const virtualLocation = {
    "@type": "VirtualLocation",
    url: safeRegUrl,
  };

  // Schema.org Event JSON-LD for Google Rich Results
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    startDate: event.start_at,
    endDate: event.end_at,
    eventAttendanceMode:
      event.mode === "online"
        ? "https://schema.org/OnlineEventAttendanceMode"
        : event.mode === "hybrid"
        ? "https://schema.org/MixedEventAttendanceMode"
        : "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location:
      event.mode === "online"
        ? virtualLocation
        : event.mode === "hybrid"
        ? [placeLocation, virtualLocation]
        : placeLocation,
    image: [absolutePosterUrl],
    description: event.description.replace(/\*\*/g, "").replace(/⚠️\s*/g, ""),
    offers: {
      "@type": "Offer",
      price: event.is_free ? "0" : (event.fee_text.match(/\d[\d,]*/)?.[0]?.replace(/,/g, "") || "0"),
      priceCurrency: "INR",
      url: safeRegUrl,
      availability: isEnded
        ? "https://schema.org/SoldOut"
        : "https://schema.org/InStock",
      validThrough: event.deadline_at,
    },
    organizer: {
      "@type": "Organization",
      name: event.organizer,
      url: safeRegUrl !== "#" ? safeRegUrl : "https://spot-the-event.vercel.app",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <EventDetailClient event={event} allEvents={allEvents} />
    </>
  );
}
