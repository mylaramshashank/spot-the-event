import { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Venlix & Spot the Event · Reel Marketplace for Video Editors",
  description:
    "Spot the Event is built by Venlix — a visual-first platform where creators, startups, and businesses hire Telugu, English & Hindi video editors by watching real portfolio reels first.",
  keywords: [
    "venlix",
    "venlix video editors",
    "hire video editors hyderabad",
    "about spot the event",
    "mylaram shashank",
    "divyend reddy",
    "buildwithshashankk",
    "hyderabad tech events",
  ],
  alternates: {
    canonical: "https://spot-the-event.vercel.app/about",
  },
  openGraph: {
    title: "About Venlix & Spot the Event",
    description:
      "Built by Venlix — hire video editors through real portfolio reels, and discover curated Hyderabad tech events with zero spam.",
    url: "https://spot-the-event.vercel.app/about",
    siteName: "Spot the Event",
    locale: "en_IN",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
