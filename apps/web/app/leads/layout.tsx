import type { ReactNode } from "react";
import Link from "next/link";
import { Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";

import { BrandLogo } from "../../components/BrandLogo";

const headline = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
});

const body = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export default function LeadsLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${body.className} min-h-screen bg-surface text-on-surface`}>
      <nav className="border-b border-outline-variant/20 bg-surface/80 backdrop-blur">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <BrandLogo
            href="/"
            textClassName={`${headline.className} text-2xl font-bold italic text-primary`}
          />
          <div className="flex gap-6 text-sm font-medium">
            <Link
              href="/leads"
              className="text-primary border-b border-primary pb-1"
            >
              Leads
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-8 py-8">{children}</main>
    </div>
  );
}

