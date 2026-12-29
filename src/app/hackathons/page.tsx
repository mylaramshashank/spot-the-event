import { Metadata } from "next";
import { fetchPublishedEventsServer } from "@/lib/supabase/server";
import { HackathonsClient } from "@/components/events/HackathonsClient";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Hackathons & Coding Competitions · Prizes up to ₹5L",
  description:
    "Discover reviewed hackathons in Hyderabad plus Pan-India and global online sprints with prize pools up to ₹5 Lakhs, clear deadlines, eligibility, and direct official registration links.",
  keywords: [
    "hackathons in hyderabad",
    "hyderabad hackathons",
    "online hackathons india",
    "coding competitions hyderabad",
    "student hackathons hyderabad",
    "college hackathons hyderabad",
    "ai hackathons hyderabad",
    "cash prize hackathons",
    "spot the event",
  ],
  alternates: {
    canonical: "https://spot-the-event.vercel.app/hackathons",
  },
  openGraph: {
    title: "Hackathons & Coding Competitions | Spot the Event",
    description:
      "Explore reviewed Hyderabad, Pan-India, and global online hackathons with prizes up to ₹5 Lakhs and direct official registration links.",
    url: "https://spot-the-event.vercel.app/hackathons",
    siteName: "Spot the Event",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Hyderabad & Online Hackathons and Coding Competitions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hackathons & Coding Competitions | Spot the Event",
    description: "Explore reviewed Hyderabad & online hackathons with prize pools up to ₹5 Lakhs.",
    images: ["/og-image.png"],
    creator: "@buildwithshashankk",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Hyderabad Hackathons & Coding Competitions 2026",
  description: "Curated collection of verified student and developer hackathons in Hyderabad.",
  url: "https://spot-the-event.vercel.app/hackathons",
  isPartOf: {
    "@type": "WebSite",
    name: "Spot the Event",
    url: "https://spot-the-event.vercel.app"
  }
};

export default async function HackathonsPage() {
  const events = await fetchPublishedEventsServer();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <HackathonsClient initialEvents={events} />
    </>
  );
}
