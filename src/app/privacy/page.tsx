import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Notice",
  description:
    "How Spot the Event collects, stores, and handles event submissions, correction reports, analytics, and local browser bookmarks.",
  alternates: {
    canonical: "https://spot-the-event.vercel.app/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-6">
        <Link
          href="/"
          className="text-xs font-sans font-semibold text-slate hover:text-navy-900 inline-flex items-center gap-1.5 transition-colors"
        >
          &larr; Back to home
        </Link>
      </div>

      <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight mb-2">
        Privacy Notice
      </h1>
      <p className="text-xs sm:text-sm text-slate mb-8">
        Last updated: 29 December 2026 · Operated by Spot the Event (Venlix)
      </p>

      <div className="bg-paper border border-rule rounded-2xl p-6 sm:p-8 space-y-6 text-sm sm:text-base text-navy-900/90 leading-relaxed">
        <section>
          <h2 className="text-lg font-bold text-navy-900 mb-2">1. Event Submissions &amp; Correction Reports</h2>
          <p className="text-slate">
            When you submit an event or flag incorrect information, we collect the event details you enter plus any optional contact info (email or WhatsApp) you choose to share. Contact details are used strictly to verify the listing or follow up on your submission — they are never displayed publicly or sold to third parties. Submissions are stored in our private Supabase queue and sent to the curator&rsquo;s email via Resend.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-navy-900 mb-2">2. Saved Events (Local Storage)</h2>
          <p className="text-slate">
            Bookmarked events are saved solely in your browser&rsquo;s local storage on your device. No account or login is required, and we do not sync bookmarks to our servers. Clearing your browser data removes saved events.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-navy-900 mb-2">3. Basic Analytics &amp; Click Tracking</h2>
          <p className="text-slate">
            We record anonymous outbound click counts (such as register button clicks and WhatsApp channel joins) to understand which events are useful, alongside standard aggregate analytics via Vercel Analytics and Google Analytics 4. We do not collect names, phone numbers, or passwords from ordinary visitors browsing the directory.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-navy-900 mb-2">4. External Registration Sites</h2>
          <p className="text-slate">
            Registering for an event takes you to third-party platforms (such as Unstop, Luma, Zoho, or Meetup). Once you leave Spot the Event, the destination organizer&rsquo;s own privacy policy and terms apply. We display the destination domain on registration buttons so you always know where a link goes.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-navy-900 mb-2">5. Retention &amp; Deletion Requests</h2>
          <p className="text-slate">
            Reviewed event submissions and correction notes are deleted from our queue after processing or upon request. To request removal of any contact details or submission data, email{" "}
            <a href="mailto:mylaramshashank@gmail.com" className="text-emerald font-semibold hover:underline">
              mylaramshashank@gmail.com
            </a>{" "}
            with your event name or submission reference ID.
          </p>
        </section>
      </div>
    </div>
  );
}
