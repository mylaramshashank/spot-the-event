import React from "react";
import { fetchPublishedEventsServer } from "@/lib/supabase/server";
import { EventsCatalogClient } from "@/components/events/EventsCatalogClient";

export const revalidate = 60;

export default async function EventsPage() {
  const initialEvents = await fetchPublishedEventsServer();
  const baseUrl = "https://spot-the-event.vercel.app";

  const eventsStructuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${baseUrl}/events#catalog`,
    name: "All Tech Events, Hackathons & Workshops | Spot the Event",
    description:
      "Directory of curated hackathons, coding contests, AI workshops, and developer meetups in Hyderabad and online across India & globally.",
    numberOfItems: initialEvents.length,
    itemListElement: initialEvents.map((event, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: event.title,
      url: `${baseUrl}/events/${event.slug}`,
      description: event.description.replace(/\*\*/g, "").replace(/⚠️\s*/g, "").slice(0, 220),
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(eventsStructuredData).replace(/</g, "\\u003c"),
        }}
      />
      <EventsCatalogClient initialEvents={initialEvents} />
    </>
  );
}
