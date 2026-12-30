import { notFound, redirect } from "next/navigation";
import { fetchPublishedEventsServer } from "@/lib/supabase/server";

export const revalidate = 60;

export default async function ReelCodeRedirectPage({
  params,
}: {
  params: { code: string };
}) {
  const clean = (params?.code || "").trim();
  if (!/^[a-zA-Z0-9_-]{1,32}$/.test(clean)) {
    notFound();
  }

  const events = await fetchPublishedEventsServer();
  const padded = clean.padStart(2, "0");
  const event = events.find(
    (e) => e.reel_code === clean || e.reel_code === padded
  );

  if (!event?.slug) {
    notFound();
  }

  const safeSlug = encodeURIComponent(event.slug.replace(/[^a-zA-Z0-9-_]/g, ""));
  redirect(`/events/${safeSlug}`);
}
