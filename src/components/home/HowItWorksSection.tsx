import React from "react";

export function HowItWorksSection() {
  const steps = [
    {
      num: "1.",
      title: "Watch the reel",
      description:
        "Catch the 45-second teardown on Instagram covering deadlines, team rules, and prize pools.",
    },
    {
      num: "2.",
      title: "Open link in bio",
      description:
        "Browse reviewed event details, deadlines, eligibility, and fees before heading to the registration page.",
    },
    {
      num: "3.",
      title: "Open official registration",
      description:
        "No auto-DM spam or unnecessary middle steps. Go straight to the organizer's official form (some events require sign-in or host approval).",
    },
  ];

  return (
    <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-rule">
      <div className="mb-8">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">
          How it works
        </h2>
      </div>

      <ol className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-rule rounded-2xl bg-paper border border-rule">
        {steps.map((step) => (
          <li key={step.num} className="p-6 sm:p-7 flex flex-col">
            <h3 className="text-lg sm:text-xl font-bold text-navy-900 mb-2 leading-snug flex items-baseline gap-2">
              <span className="text-emerald font-extrabold tabular-nums">{step.num}</span>
              <span>{step.title}</span>
            </h3>
            <p className="text-sm sm:text-base text-slate leading-relaxed">
              {step.description}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
