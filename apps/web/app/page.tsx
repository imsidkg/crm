import Link from "next/link";

import { BrandLogo } from "../components/BrandLogo";

/** Main app entry: pipeline / leads list */
const APP_URL = "/leads";

export default function Home() {
  return (
    <div className="bg-surface font-body text-on-surface selection:bg-primary/30 selection:text-on-surface">
      <nav className="no-line-rule fixed top-0 z-50 w-full border-none bg-white/60 shadow-sm backdrop-blur-xl dark:bg-slate-900/60 dark:shadow-none">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <BrandLogo href="/" />
          <div className="hidden items-center space-x-8 md:flex">
            <a
              className="font-label text-sm font-semibold tracking-tight text-on-surface transition-colors"
              href="#features"
            >
              Features
            </a>
            <a
              className="font-label text-sm font-medium tracking-tight text-slate-600 transition-colors hover:text-black dark:text-slate-400"
              href="#workflow"
            >
              Workflow
            </a>
            <a
              className="font-label text-sm font-medium tracking-tight text-slate-600 transition-colors hover:text-black dark:text-slate-400"
              href="#pricing"
            >
              Pricing
            </a>
          </div>
          <Link
            href={APP_URL}
            className="font-label scale-95 rounded-lg bg-black px-5 py-2 text-sm font-medium text-white transition-transform active:scale-90"
          >
            Get Started
          </Link>
        </div>
      </nav>

      <main className="pt-24">
        <section className="relative overflow-hidden px-6 py-20 md:py-32">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div className="relative z-10">
              <span className="font-label mb-6 inline-flex items-center rounded-full bg-secondary px-3 py-1 text-xs font-semibold uppercase tracking-wider text-on-secondary">
                <span
                  className="material-symbols-outlined mr-2 text-sm"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  auto_awesome
                </span>
                AI-Powered Sales Automation
              </span>
              <h1 className="font-headline mb-6 text-5xl font-light leading-[1.1] tracking-tight text-on-surface md:text-7xl">
                Turn Inbound Emails into Structured Leads.
              </h1>
              <p className="font-body mb-10 max-w-xl text-lg font-light leading-relaxed text-on-surface-variant">
                RelayCRM automatically extracts critical lead data from your
                inbox, so you can stop copy-pasting and start closing.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Link
                  href={APP_URL}
                  className="font-label inline-flex scale-95 items-center justify-center rounded-lg bg-black px-8 py-4 text-lg font-semibold text-white shadow-lg shadow-black/10 transition-all hover:opacity-90 active:scale-90"
                >
                  Get Started for Free
                </Link>
                <a
                  href="#workflow"
                  className="font-label inline-flex scale-95 items-center justify-center rounded-lg border border-black bg-white px-8 py-4 text-lg font-semibold text-black transition-all hover:bg-slate-50 active:scale-90"
                >
                  Watch Demo
                </a>
              </div>
            </div>

            <div className="group relative">
              <div className="absolute -inset-4 rounded-full bg-gradient-to-tr from-primary/20 to-secondary/20 blur-3xl"></div>
              <div className="relative flex flex-col gap-6 overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-6 shadow-2xl md:flex-row">
                <div className="min-w-0 flex-1">
                  <div className="mb-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-on-surface-variant">
                      mail
                    </span>
                    <span className="font-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/60">
                      Raw Inbound
                    </span>
                  </div>
                  <div className="rounded-lg border border-outline-variant/10 bg-surface-container-high p-4 font-mono text-[11px] italic leading-relaxed text-on-surface-variant/70">
                    <p className="mb-2">From: m.ross@globallogistics.com</p>
                    <p className="mb-4">
                      Subject: Request for quote re: fleet mgmt
                    </p>
                    <p>
                      &ldquo;Hi there, we&apos;re looking to upgrade our systems
                      across 12 sites by late August. Budget is roughly $50k but
                      flexible if we can get a maintenance package included. We
                      need a demo ASAP...&rdquo;
                    </p>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-primary/30 to-primary"></div>
                    <span className="material-symbols-outlined animate-pulse text-xl text-on-surface-variant">
                      forward
                    </span>
                  </div>
                </div>

                <div className="flex-1">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-sm text-on-surface">
                        database
                      </span>
                      <span className="font-label text-[10px] font-bold uppercase tracking-widest text-on-surface">
                        Structured Data
                      </span>
                    </div>
                    <span className="font-label rounded bg-secondary px-2 py-0.5 text-[9px] font-black uppercase text-on-secondary">
                      Success
                    </span>
                  </div>
                  <div className="rounded-lg border border-secondary/20 bg-white p-4 shadow-sm">
                    <div className="mb-3">
                      <p className="font-label text-[9px] font-bold uppercase text-on-surface-variant/60">
                        Lead Intent
                      </p>
                      <p className="font-body text-sm font-bold text-on-surface">
                        Enterprise Fleet Upgrade
                      </p>
                    </div>
                    <div className="mb-3 grid grid-cols-2 gap-3">
                      <div>
                        <p className="font-label text-[9px] font-bold uppercase text-on-surface-variant/60">
                          Est. Value
                        </p>
                        <p className="font-body text-sm font-black text-on-surface">
                          $50,000
                        </p>
                      </div>
                      <div>
                        <p className="font-label text-[9px] font-bold uppercase text-on-surface-variant/60">
                          Sites
                        </p>
                        <p className="font-body text-sm font-bold">
                          12 Locations
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="font-label text-[9px] font-bold uppercase text-on-surface-variant/60">
                        AI Confidence
                      </p>
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-container-high">
                          <div className="h-full w-[96%] bg-black"></div>
                        </div>
                        <span className="font-label text-[10px] font-bold text-on-surface">
                          96%
                        </span>
                      </div>
                    </div>
                  </div>
                  <Link
                    href={APP_URL}
                    className="font-label mt-4 flex w-full items-center justify-center rounded-lg bg-black py-2 text-[11px] font-bold uppercase tracking-tight text-white"
                  >
                    Create Opportunity
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="bg-surface-container-low py-24">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-20 text-center">
              <h2 className="font-headline mb-4 text-3xl font-light tracking-tight md:text-4xl">
                The Intelligent Pipeline
              </h2>
              <p className="font-body mx-auto max-w-2xl font-light text-on-surface-variant">
                From messy unstructured emails to high-fidelity leads in
                seconds.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
              <div className="rounded-xl bg-surface-container-lowest p-8 shadow-sm transition-transform hover:-translate-y-1">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-lg bg-primary">
                  <span className="material-symbols-outlined text-black">
                    download
                  </span>
                </div>
                <h3 className="font-headline mb-3 text-lg font-medium">
                  Ingestion via IMAP
                </h3>
                <p className="font-body text-sm font-light leading-relaxed text-on-surface-variant">
                  Connect any mail server. RelayCRM monitors your inbox in
                  real-time for new inquiries.
                </p>
              </div>
              <div className="rounded-xl bg-surface-container-lowest p-8 shadow-sm transition-transform hover:-translate-y-1">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-lg bg-secondary">
                  <span className="material-symbols-outlined text-on-secondary">
                    psychology
                  </span>
                </div>
                <h3 className="font-headline mb-3 text-lg font-medium">
                  AI Analysis
                </h3>
                <p className="font-body text-sm font-light leading-relaxed text-on-surface-variant">
                  Our LLMs parse natural language to identify intent, budget,
                  and project scope instantly.
                </p>
              </div>
              <div className="rounded-xl bg-surface-container-lowest p-8 shadow-sm transition-transform hover:-translate-y-1">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-lg bg-primary">
                  <span className="material-symbols-outlined text-black">
                    verified_user
                  </span>
                </div>
                <h3 className="font-headline mb-3 text-lg font-medium">
                  Lead Qualification
                </h3>
                <p className="font-body text-sm font-light leading-relaxed text-on-surface-variant">
                  Score leads based on your custom criteria. Filter out the
                  noise and focus on high-value targets.
                </p>
              </div>
              <div className="rounded-xl bg-surface-container-lowest p-8 shadow-sm transition-transform hover:-translate-y-1">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-lg bg-secondary">
                  <span className="material-symbols-outlined text-on-secondary">
                    send
                  </span>
                </div>
                <h3 className="font-headline mb-3 text-lg font-medium">
                  Automated Reply
                </h3>
                <p className="font-body text-sm font-light leading-relaxed text-on-surface-variant">
                  Send instant, personalized quotes or meeting links to
                  qualified prospects immediately.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="workflow" className="py-24">
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid grid-cols-1 items-center gap-20 lg:grid-cols-2">
              <div>
                <h2 className="font-headline mb-8 text-4xl font-light tracking-tight">
                  Deep Insights into Every Opportunity
                </h2>
                <div className="space-y-8">
                  <div className="flex gap-4">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-secondary">
                      <span
                        className="material-symbols-outlined text-on-secondary"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        lightbulb
                      </span>
                    </div>
                    <div>
                      <h4 className="font-headline mb-2 text-lg font-medium">
                        Intelligent Qualification
                      </h4>
                      <p className="font-body text-sm font-light text-on-surface-variant">
                        RelayCRM doesn&apos;t just read words; it understands
                        business context. It flags urgent requests and
                        high-budget opportunities automatically.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary">
                      <span
                        className="material-symbols-outlined text-black"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        calculate
                      </span>
                    </div>
                    <div>
                      <h4 className="font-headline mb-2 text-lg font-medium">
                        Deterministic Pricing Engine
                      </h4>
                      <p className="font-body text-sm font-light text-on-surface-variant">
                        Convert text into numbers. Our engine extracts
                        quantities and items from emails to generate precise
                        quotes instantly.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl bg-surface-container p-8">
                <div className="overflow-hidden rounded-xl border border-outline-variant/10 bg-surface-container-lowest shadow-xl">
                  <div className="flex items-center justify-between bg-surface-container-high px-6 py-4">
                    <span className="font-label text-xs font-bold uppercase tracking-widest opacity-60">
                      Lead Summary
                    </span>
                    <span className="font-label rounded bg-secondary px-2 py-1 text-[10px] font-bold uppercase text-on-secondary">
                      AI Analyzed
                    </span>
                  </div>
                  <div className="p-8">
                    <div className="mb-8 flex items-start justify-between">
                      <div>
                        <h3 className="font-headline text-2xl font-light text-on-surface">
                          Acme Corp. Solar Project
                        </h3>
                        <p className="font-body text-sm font-light text-on-surface-variant">
                          Contact: Sarah Jenkins (VP Ops)
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-body text-2xl font-black text-black">
                          $42,500
                        </p>
                        <p className="font-label text-[10px] font-bold uppercase text-on-surface-variant">
                          Estimated Value
                        </p>
                      </div>
                    </div>
                    <div className="mb-8 space-y-4">
                      <div className="rounded-lg bg-primary/20 p-4">
                        <p className="font-label mb-1 text-xs font-bold uppercase tracking-tighter text-black">
                          AI Summary
                        </p>
                        <p className="font-body text-sm font-light italic text-on-surface-variant">
                          &ldquo;Client is looking for a multi-site installation
                          by Q3. Budget is flexible but quality is priority.
                          Previous provider failed on support.&rdquo;
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="rounded-lg border border-outline-variant/20 p-3">
                          <p className="font-label text-[10px] font-bold uppercase opacity-50">
                            Score
                          </p>
                          <p className="font-body text-lg font-bold text-on-surface">
                            98/100
                          </p>
                        </div>
                        <div className="rounded-lg border border-outline-variant/20 p-3">
                          <p className="font-label text-[10px] font-bold uppercase opacity-50">
                            Sentiment
                          </p>
                          <p className="font-body text-lg font-bold">
                            Highly Positive
                          </p>
                        </div>
                      </div>
                    </div>
                    <Link
                      href={APP_URL}
                      className="font-label flex w-full scale-95 items-center justify-center rounded-lg bg-black py-3 text-sm font-bold text-white transition-transform hover:scale-100"
                    >
                      Review &amp; Send Quote
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-surface py-24">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-12">
              <h2 className="font-headline text-3xl font-light tracking-tight">
                Active Pipeline Snapshot
              </h2>
            </div>
            <div className="overflow-hidden rounded-xl border border-outline-variant/10 bg-surface-container-lowest shadow-lg">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-surface-container-high">
                    <th className="font-label px-6 py-4 text-xs font-medium uppercase text-on-surface-variant">
                      Lead Name
                    </th>
                    <th className="font-label px-6 py-4 text-xs font-medium uppercase text-on-surface-variant">
                      Value
                    </th>
                    <th className="font-label px-6 py-4 text-xs font-medium uppercase text-on-surface-variant">
                      AI Confidence
                    </th>
                    <th className="font-label px-6 py-4 text-xs font-medium uppercase text-on-surface-variant">
                      Status
                    </th>
                    <th className="font-label px-6 py-4 text-right text-xs font-medium uppercase text-on-surface-variant">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container">
                  <tr className="font-body transition-colors hover:bg-surface-container-low">
                    <td className="px-6 py-5">
                      <div className="font-semibold text-on-surface">
                        Global Logistics Ltd.
                      </div>
                      <div className="text-xs font-light text-on-surface-variant">
                        Fleet Management System
                      </div>
                    </td>
                    <td className="px-6 py-5 font-medium">$12,400</td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-container">
                          <div className="h-full w-[92%] bg-black"></div>
                        </div>
                        <span className="font-label text-xs font-bold text-black">
                          92%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="font-label inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-on-secondary">
                        Qualified
                      </span>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <Link
                        href={APP_URL}
                        className="font-label text-sm font-bold text-black hover:underline"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                  <tr className="font-body transition-colors hover:bg-surface-container-low">
                    <td className="px-6 py-5">
                      <div className="font-semibold text-on-surface">
                        Horizon Realty
                      </div>
                      <div className="text-xs font-light text-on-surface-variant">
                        Custom CRM Integration
                      </div>
                    </td>
                    <td className="px-6 py-5 font-medium">$8,900</td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-container">
                          <div className="h-full w-[85%] bg-primary"></div>
                        </div>
                        <span className="font-label text-xs font-bold text-on-surface">
                          85%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="font-label inline-flex items-center rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-on-surface">
                        Quote Ready
                      </span>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <Link
                        href={APP_URL}
                        className="font-label text-sm font-bold text-black hover:underline"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                  <tr className="font-body transition-colors hover:bg-surface-container-low">
                    <td className="px-6 py-5">
                      <div className="font-semibold text-on-surface">
                        NexGen Robotics
                      </div>
                      <div className="text-xs font-light text-on-surface-variant">
                        SaaS Subscription (Enterprise)
                      </div>
                    </td>
                    <td className="px-6 py-5 font-medium">$34,000</td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-container">
                          <div className="h-full w-[45%] bg-error-container"></div>
                        </div>
                        <span className="font-label text-xs font-bold text-error">
                          45%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="font-label inline-flex items-center rounded-full bg-error-container px-2.5 py-0.5 text-xs font-medium text-on-error-container">
                        Action Required
                      </span>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <Link
                        href={APP_URL}
                        className="font-label text-sm font-bold text-black hover:underline"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="bg-surface-container-lowest py-20">
          <div className="mx-auto max-w-7xl px-6 text-center">
            <p className="font-label mb-10 text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant/60">
              Seamlessly Integrated With
            </p>
            <div className="flex flex-wrap items-center justify-center gap-12 opacity-60 grayscale transition-all hover:grayscale-0 md:gap-24">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-3xl">mail</span>
                <span className="font-headline text-xl font-light">IMAP</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-3xl">
                  database
                </span>
                <span className="font-headline text-xl font-light">
                  Postgres
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-3xl">
                  neurology
                </span>
                <span className="font-headline text-xl font-light">OpenAI</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-3xl">api</span>
                <span className="font-headline text-xl font-light">
                  Webhooks
                </span>
              </div>
            </div>
          </div>
        </section>

        <section
          id="pricing"
          className="relative overflow-hidden bg-gradient-to-br from-[#EDEE47] to-[#C7EEF5] px-6 py-32"
        >
          <div className="relative z-10 mx-auto max-w-5xl text-center">
            <h2 className="font-headline mb-8 text-4xl font-light tracking-tight text-on-surface md:text-6xl">
              Ready to automate your sales pipeline?
            </h2>
            <p className="font-body mx-auto mb-12 max-w-2xl text-lg font-light text-on-surface md:text-xl">
              Join the RelayCRM waitlist and be the first to experience the
              future of AI-assisted lead management.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <input
                className="font-body w-full max-w-xs rounded-lg border-black/10 bg-white/90 px-6 py-4 text-on-surface outline-none backdrop-blur-sm placeholder:text-on-surface/50 focus:ring-2 focus:ring-black/20"
                placeholder="Enter your work email"
                type="email"
              />
              <Link
                href={APP_URL}
                className="font-label inline-flex scale-95 items-center justify-center rounded-lg bg-black px-8 py-4 text-lg font-bold text-white shadow-lg shadow-black/10 transition-all hover:scale-100 hover:bg-slate-900 active:scale-90"
              >
                Join the Waitlist
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="tonal-shift-bg w-full border-t border-slate-200/20 bg-slate-50 dark:bg-slate-950">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-8 py-12 md:grid-cols-4">
          <div>
            <div className="font-headline mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
              RelayCRM
            </div>
            <p className="font-body text-xs font-light text-slate-500 dark:text-slate-400">
              © 2024 RelayCRM. The Intelligent Canvas.
            </p>
          </div>
          <div className="flex flex-col space-y-3">
            <a
              className="font-label text-xs text-slate-500 opacity-80 decoration-black transition-opacity hover:text-black hover:underline hover:opacity-100 dark:text-slate-400"
              href="#"
            >
              About
            </a>
            <a
              className="font-label text-xs text-slate-500 opacity-80 decoration-black transition-opacity hover:text-black hover:underline hover:opacity-100 dark:text-slate-400"
              href="#"
            >
              Terms
            </a>
            <a
              className="font-label text-xs text-slate-500 opacity-80 decoration-black transition-opacity hover:text-black hover:underline hover:opacity-100 dark:text-slate-400"
              href="#"
            >
              Privacy
            </a>
          </div>
          <div className="flex flex-col space-y-3">
            <a
              className="font-label text-xs text-slate-500 opacity-80 decoration-black transition-opacity hover:text-black hover:underline hover:opacity-100 dark:text-slate-400"
              href="#"
            >
              Twitter
            </a>
            <a
              className="font-label text-xs text-slate-500 opacity-80 decoration-black transition-opacity hover:text-black hover:underline hover:opacity-100 dark:text-slate-400"
              href="#"
            >
              LinkedIn
            </a>
            <a
              className="font-label text-xs text-slate-500 opacity-80 decoration-black transition-opacity hover:text-black hover:underline hover:opacity-100 dark:text-slate-400"
              href="#"
            >
              GitHub
            </a>
          </div>
          <div>
            <span className="font-label inline-block rounded-full bg-black px-3 py-1 text-[10px] font-bold text-white">
              STATUS: OPERATIONAL
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

