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
        "Spot the Event loads fast inside Instagram's browser with direct access to verified events.",
    },
    {
      num: "3.",
      title: "Register in one tap",
      description:
        "No auto-DM spam, no account walls. Tap straight through to the official organizer form.",
    },
  ];

  return (
    <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-rule">
      <div className="mb-8">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">
          From screen to venue in 30 seconds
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
