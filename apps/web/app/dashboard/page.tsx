import { BrandLogo } from "../../components/BrandLogo";

export default function DashboardPage() {
  return (
    <div className="bg-surface font-body text-on-surface selection:bg-primary/30 selection:text-on-surface">
      <div className="flex min-h-screen flex-col lg:flex-row">
        <aside className="w-full border-b border-outline-variant/30 bg-surface-container-low p-6 lg:sticky lg:top-0 lg:h-screen lg:w-72 lg:border-b-0 lg:border-r">
          <div className="px-2">
            <BrandLogo href="/" />
          </div>

          <nav className="mt-8 grid gap-1 font-label text-sm lg:space-y-1">
            <a
              className="flex items-center gap-3 rounded-xl bg-black px-4 py-3 font-semibold text-white shadow-lg shadow-black/10"
              href="/dashboard"
            >
              <span
                className="material-symbols-outlined"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                grid_view
              </span>
              <span>Dashboard</span>
            </a>
            <a
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-on-surface-variant transition-colors hover:bg-surface-container"
              href="/leads"
            >
              <span className="material-symbols-outlined">group</span>
              <span>Leads</span>
            </a>
            <a
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-on-surface-variant transition-colors hover:bg-surface-container"
              href="#"
            >
              <span className="material-symbols-outlined">account_tree</span>
              <span>Pipeline</span>
            </a>
            <a
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-on-surface-variant transition-colors hover:bg-surface-container"
              href="#"
            >
              <span className="material-symbols-outlined">auto_awesome</span>
              <span>AI Insights</span>
              <span className="ml-auto size-2 rounded-full bg-primary"></span>
            </a>
            <a
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-on-surface-variant transition-colors hover:bg-surface-container"
              href="#"
            >
              <span className="material-symbols-outlined">settings</span>
              <span>Settings</span>
            </a>
          </nav>

          <div className="mt-6 border-t border-outline-variant/20 pt-6 lg:mt-auto">
            <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-black py-3 font-bold text-white shadow-lg shadow-black/10">
              <span className="material-symbols-outlined">add</span>
              <span>New Lead</span>
            </button>
          </div>
        </aside>

        <main className="flex-1">
          <header className="flex h-auto flex-col gap-4 bg-surface px-6 py-6 lg:h-20 lg:flex-row lg:items-center lg:justify-between lg:px-10 lg:py-0">
            <div className="w-full flex-1 lg:max-w-xl">
              <div className="group relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant">
                  search
                </span>
                <input
                  className="font-body w-full rounded-xl border-none bg-surface-container-high py-2.5 pl-12 pr-4 text-sm transition-all focus:bg-surface-container-highest focus:ring-2 focus:ring-primary/40"
                  placeholder="Search leads, pipelines or emails..."
                  type="text"
                />
              </div>
            </div>
            <div className="ml-0 flex items-center gap-4 lg:ml-8">
              <button className="relative flex size-10 items-center justify-center rounded-xl border border-outline-variant/30 bg-surface-container-high transition-colors hover:bg-surface-container-highest">
                <span className="material-symbols-outlined text-on-surface-variant">
                  notifications
                </span>
                <span className="absolute right-2 top-2 size-2 rounded-full bg-error"></span>
              </button>
              <div className="h-10 w-px bg-outline-variant/30"></div>
              <div className="flex items-center gap-3 rounded-xl bg-surface-container-high px-2 py-1">
                <div className="flex size-8 items-center justify-center rounded-lg bg-on-surface text-xs font-bold text-white">
                  AR
                </div>
                <div className="pr-2 text-left">
                  <p className="text-xs font-bold leading-none">Alex Rivera</p>
                  <p className="text-[10px] text-on-surface-variant">
                    Enterprise Lead
                  </p>
                </div>
              </div>
            </div>
          </header>

          <div className="space-y-10 p-6 lg:p-10">
            <section className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-xl border-b-4 border-primary bg-surface-container-lowest p-6 shadow-sm">
                <p className="font-label mb-2 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Active Leads
                </p>
                <div className="flex items-end justify-between">
                  <h3 className="font-headline text-3xl font-light tracking-tight text-on-surface">
                    1,284
                  </h3>
                  <span className="rounded-lg bg-primary px-2 py-1 text-sm font-bold text-on-surface">
                    +12.4%
                  </span>
                </div>
              </div>
              <div className="rounded-xl border-b-4 border-secondary bg-surface-container-lowest p-6 shadow-sm">
                <p className="font-label mb-2 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Qualified This Week
                </p>
                <div className="flex items-end justify-between">
                  <h3 className="font-headline text-3xl font-light tracking-tight text-on-surface">
                    42
                  </h3>
                  <span className="rounded-lg bg-error-container/30 px-2 py-1 text-sm font-bold text-error">
                    -5.2%
                  </span>
                </div>
              </div>
              <div className="rounded-xl border-b-4 border-primary bg-surface-container-lowest p-6 shadow-sm">
                <p className="font-label mb-2 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Pipeline Value
                </p>
                <div className="flex items-end justify-between">
                  <h3 className="font-headline text-3xl font-light tracking-tight text-on-surface">
                    $4.2M
                  </h3>
                  <span className="rounded-lg bg-primary px-2 py-1 text-sm font-bold text-on-surface">
                    +18%
                  </span>
                </div>
              </div>
              <div className="rounded-xl border-b-4 border-secondary bg-surface-container-lowest p-6 shadow-sm">
                <p className="font-label mb-2 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  AI Confidence Avg
                </p>
                <div className="flex items-end justify-between">
                  <h3 className="font-headline text-3xl font-light tracking-tight text-on-surface">
                    92%
                  </h3>
                  <span className="rounded-lg bg-secondary px-2 py-1 text-sm font-bold text-on-surface">
                    +2%
                  </span>
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
              <div className="space-y-6 xl:col-span-8">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-2xl font-light tracking-tight text-on-surface">
                    Pipeline Snapshot
                  </h2>
                  <button className="font-label flex items-center gap-1 text-sm font-semibold text-black hover:underline">
                    View All{" "}
                    <span className="material-symbols-outlined text-sm">
                      arrow_forward
                    </span>
                  </button>
                </div>

                <div className="overflow-x-auto rounded-xl border border-outline-variant/10 bg-surface-container-lowest shadow-sm">
                  <table className="w-full min-w-[780px] border-collapse text-left">
                    <thead className="border-b border-outline-variant/10 bg-surface-container-low">
                      <tr>
                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                          Lead Name
                        </th>
                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                          Value
                        </th>
                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                          Status
                        </th>
                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                          AI Confidence
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/5">
                      <tr className="transition-colors hover:bg-surface-container-low">
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex size-8 items-center justify-center rounded bg-primary font-bold text-on-primary">
                              A
                            </div>
                            <span className="font-medium">Acme Corp</span>
                          </div>
                        </td>
                        <td className="px-6 py-5 font-medium text-on-surface-variant">
                          $50,000
                        </td>
                        <td className="px-6 py-5">
                          <span className="rounded-full bg-secondary px-3 py-1 text-[11px] font-bold uppercase text-on-secondary">
                            Qualified
                          </span>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-surface-container">
                              <div className="h-full w-[85%] bg-primary"></div>
                            </div>
                            <span className="text-xs font-bold">85%</span>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <button className="rounded-lg border border-outline-variant/30 bg-white px-4 py-2 text-xs font-bold text-on-surface shadow-sm transition-colors hover:bg-surface-container">
                            View Details
                          </button>
                        </td>
                      </tr>

                      <tr className="transition-colors hover:bg-surface-container-low">
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex size-8 items-center justify-center rounded bg-primary font-bold text-on-primary">
                              G
                            </div>
                            <span className="font-medium">Global Tech</span>
                          </div>
                        </td>
                        <td className="px-6 py-5 font-medium text-on-surface-variant">
                          $120,000
                        </td>
                        <td className="px-6 py-5">
                          <span className="rounded-full border border-outline-variant/30 bg-surface-container-highest/20 px-3 py-1 text-[11px] font-bold uppercase text-on-surface-variant">
                            In Review
                          </span>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-surface-container">
                              <div className="h-full w-[92%] bg-primary"></div>
                            </div>
                            <span className="text-xs font-bold">92%</span>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <button className="rounded-lg border border-outline-variant/30 bg-white px-4 py-2 text-xs font-bold text-on-surface shadow-sm transition-colors hover:bg-surface-container">
                            View Details
                          </button>
                        </td>
                      </tr>

                      <tr className="transition-colors hover:bg-surface-container-low">
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex size-8 items-center justify-center rounded bg-primary font-bold text-on-primary">
                              S
                            </div>
                            <span className="font-medium">Starlight Inc</span>
                          </div>
                        </td>
                        <td className="px-6 py-5 font-medium text-on-surface-variant">
                          $15,000
                        </td>
                        <td className="px-6 py-5">
                          <span className="rounded-full bg-error-container/40 px-3 py-1 text-[11px] font-bold uppercase text-on-error-container">
                            Missing Info
                          </span>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-surface-container">
                              <div className="h-full w-[45%] bg-primary"></div>
                            </div>
                            <span className="text-xs font-bold">45%</span>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <button className="rounded-lg border border-outline-variant/30 bg-white px-4 py-2 text-xs font-bold text-on-surface shadow-sm transition-colors hover:bg-surface-container">
                            View Details
                          </button>
                        </td>
                      </tr>

                      <tr className="transition-colors hover:bg-surface-container-low">
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex size-8 items-center justify-center rounded bg-primary font-bold text-on-primary">
                              N
                            </div>
                            <span className="font-medium">Nexus Ltd</span>
                          </div>
                        </td>
                        <td className="px-6 py-5 font-medium text-on-surface-variant">
                          $88,000
                        </td>
                        <td className="px-6 py-5">
                          <span className="rounded-full bg-secondary px-3 py-1 text-[11px] font-bold uppercase text-on-secondary">
                            Qualified
                          </span>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-surface-container">
                              <div className="h-full w-[78%] bg-primary"></div>
                            </div>
                            <span className="text-xs font-bold">78%</span>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <button className="rounded-lg border border-outline-variant/30 bg-white px-4 py-2 text-xs font-bold text-on-surface shadow-sm transition-colors hover:bg-surface-container">
                            View Details
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="space-y-8 xl:col-span-4">
                <div className="relative overflow-hidden rounded-xl border border-outline-variant/20 bg-secondary p-6">
                  <div className="absolute -right-10 -top-10 size-40 rounded-full bg-primary/10 blur-3xl"></div>
                  <div className="mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined relative text-on-surface after:absolute after:right-0 after:top-0 after:h-2 after:w-2 after:rounded-full after:bg-primary after:shadow-[0_0_8px_#EDEE47]">
                      auto_awesome
                    </span>
                    <h2 className="text-sm font-bold uppercase tracking-widest text-on-surface">
                      AI Gap Analysis
                    </h2>
                  </div>
                  <div className="space-y-4">
                    <div className="rounded-xl border-l-4 border-primary bg-white/60 p-4">
                      <p className="mb-1 text-xs font-bold text-on-surface-variant">
                        Recent Lead: Acme Corp
                      </p>
                      <p className="text-lg font-bold">Status: Quote Ready</p>
                      <p className="mt-2 text-xs leading-relaxed text-on-surface-variant">
                        System detected all procurement parameters met. Ready
                        for final contract generation.
                      </p>
                    </div>
                    <button className="w-full rounded-lg bg-on-surface py-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90">
                      Generate Automated Quote
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-on-surface-variant">
                      Latest Inbound
                    </h2>
                    <span className="size-2 animate-pulse rounded-full bg-error"></span>
                  </div>

                  <div className="space-y-3">
                    <div className="group cursor-pointer rounded-xl border border-outline-variant/10 bg-surface-container-low p-4 transition-all hover:bg-white hover:shadow-md">
                      <div className="mb-2 flex items-start justify-between">
                        <span className="rounded bg-primary px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-on-surface">
                          Sales Inquiry
                        </span>
                        <span className="font-mono text-[10px] text-on-surface-variant">
                          2m ago
                        </span>
                      </div>
                      <p className="text-xs font-bold transition-colors group-hover:text-on-surface">
                        Re: Enterprise Plan Pricing
                      </p>
                      <p className="mt-1 text-[11px] text-on-surface-variant">
                        &ldquo;Hi Alex, we are reviewing our Q4 budget and want
                        to see the volume discounts for...&rdquo;
                      </p>
                    </div>

                    <div className="group cursor-pointer rounded-xl border border-outline-variant/10 bg-surface-container-low p-4 transition-all hover:bg-white hover:shadow-md">
                      <div className="mb-2 flex items-start justify-between">
                        <span className="rounded bg-secondary px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-on-surface">
                          Support Request
                        </span>
                        <span className="font-mono text-[10px] text-on-surface-variant">
                          15m ago
                        </span>
                      </div>
                      <p className="text-xs font-bold transition-colors group-hover:text-on-surface">
                        API Authentication Issue
                      </p>
                      <p className="mt-1 text-[11px] text-on-surface-variant">
                        &ldquo;Getting a 403 error on the production endpoint.
                        Our logs show that the token...&rdquo;
                      </p>
                    </div>

                    <div className="group cursor-pointer rounded-xl border border-outline-variant/10 bg-surface-container-low p-4 transition-all hover:bg-white hover:shadow-md">
                      <div className="mb-2 flex items-start justify-between">
                        <span className="rounded bg-primary px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-on-surface">
                          Sales Inquiry
                        </span>
                        <span className="font-mono text-[10px] text-on-surface-variant">
                          1h ago
                        </span>
                      </div>
                      <p className="text-xs font-bold transition-colors group-hover:text-on-surface">
                        Meeting Request: Starlight Inc
                      </p>
                      <p className="mt-1 text-[11px] text-on-surface-variant">
                        &ldquo;We would like to schedule a demo for the AI
                        forecasting module later this week...&rdquo;
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      <div className="fixed bottom-8 left-1/2 w-full max-w-2xl -translate-x-1/2 px-4">
        <div className="flex items-center gap-3 rounded-full border border-outline-variant/30 bg-white/90 p-2 shadow-2xl backdrop-blur-md">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-on-surface text-white">
            <span className="material-symbols-outlined text-sm">
              magic_button
            </span>
          </div>
          <input
            className="flex-1 border-none bg-transparent text-sm font-medium text-on-surface placeholder:text-on-surface-variant/60 focus:ring-0"
            placeholder="Ask AI to update a lead, draft an email, or analyze data..."
            type="text"
          />
          <button className="rounded-full bg-primary px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-on-surface shadow-sm transition-colors hover:bg-primary/90">
            Enter
          </button>
        </div>
      </div>
    </div>
  );
}
