import type { ReactNode } from "react";
import Link from "next/link";

import { BrandLogo } from "../../components/BrandLogo";

export default function LeadsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-surface font-body text-on-surface selection:bg-primary/30 selection:text-on-surface">
      <nav className="border-b border-outline-variant/20 bg-white/60 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <BrandLogo href="/" />
          <div className="flex items-center space-x-8">
            <Link
              href="/leads"
              className="font-label border-b-2 border-black pb-1 text-sm font-semibold tracking-tight text-black"
            >
              Leads
            </Link>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-8 py-8">{children}</main>
    </div>
  );
}
