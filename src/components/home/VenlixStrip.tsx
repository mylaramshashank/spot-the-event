"use client";

import React from "react";
import Link from "next/link";
import { trackClick } from "@/lib/storage";

export function VenlixStrip() {
  const handleClick = () => {
    trackClick("venlix", undefined, "home_venlix_strip");
  };

  return (
    <div className="w-full py-6 px-4 border-t border-rule bg-offwhite text-center">
      <p className="text-sm font-sans text-slate">
        Built by{" "}
        <a
          href="https://venlix.tech"
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleClick}
          className="font-semibold text-navy-900 hover:text-emerald underline underline-offset-2 transition-colors"
        >
          Venlix
        </a>
        {" "}— hire Telugu, English &amp; Hindi video editors by watching real portfolio reels first.{" "}
        <Link
          href="/about"
          className="font-semibold text-emerald hover:underline underline-offset-2"
        >
          Learn more &rarr;
        </Link>
      </p>
    </div>
  );
}
