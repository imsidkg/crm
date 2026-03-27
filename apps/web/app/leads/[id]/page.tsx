import Link from "next/link";

type Lead = {
  id: string;
  companyName: string | null;
  contactName: string | null;
  contactEmail: string | null;
  status: string;
  priorityBucket: string;
  agentStatus: string;
  createdAt: string | null;
  updatedAt: string | null;
};

type Qualification = {
  productType: string;
  quantity: number | null;
  deadlineDate: string | null;
  city: string | null;
  country: string | null;
  budgetTier: string;
  useCase: string;
  artworkStatus: string;
  infoCompleteness: number | string;
};

type LatestQuote = {
  currency: string;
  totalMin: number | null;
  totalMax: number | null;
  fitStatus: string;
  unitPriceMin: number | null;
  unitPriceMax: number | null;
  validUntil: string | null;
};

type LeadEmail = {
  id: string;
  direction: "inbound" | "outbound";
  receivedAt: string | null;
  sentAt: string;
  subject: string;
  bodyText: string;
};

type LeadEvent = {
  id: string;
  type: string;
  createdAt: string;
  payload: unknown | null;
};

type AgentRun = {
  id: string;
  startedAt: string | null;
  finishedAt: string | null;
  status: string;
  // Keep this untyped for now since it's not currently used in the UI.
  result: unknown;
};

type LeadDetailResponse = {
  lead: Lead;
  qualification: Qualification | null;
  latestQuote: LatestQuote | null;
  emails: LeadEmail[];
  events: LeadEvent[];
  agentRuns: AgentRun[];
};

type LeadDetailPageProps = {
  params: Promise<{ id: string }>;
};

function formatDate(value: unknown) {
  if (!value) return "–";
  const d = new Date(String(value));
  if (Number.isNaN(d.getTime())) return "–";
  return d.toLocaleString();
}

function formatMaybeNumber(value: unknown) {
  if (value === null || value === undefined) return "–";
  return String(value);
}

export default async function LeadDetailPage({
  params,
}: LeadDetailPageProps) {
  const { id } = await params;

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  if (!backendUrl) {
    return (
      <div className="text-sm text-error">
        Missing `NEXT_PUBLIC_BACKEND_URL` env var.
      </div>
    );
  }

  const res = await fetch(`${backendUrl}/api/leads/${id}`, {
    cache: "no-store",
  });

  if (res.status === 404) {
    return <div className="text-sm text-error">Lead not found.</div>;
  }

  if (!res.ok) {
    return (
      <div className="text-sm text-error">
        Failed to load lead detail. Please try again.
      </div>
    );
  }

  const {
    lead,
    qualification,
    latestQuote,
    emails,
    events,
  }: LeadDetailResponse = await res.json();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <Link
          href="/leads"
          className="font-label border-b-2 border-black pb-1 text-sm font-semibold tracking-tight text-black"
        >
          Back to leads
        </Link>
        <div className="text-sm text-on-surface-variant">
          ID: <span className="font-mono">{lead.id}</span>
        </div>
      </div>

      <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-surface-container p-6 rounded-2xl shadow-sm border border-outline-variant/20">
            <div className="text-xs uppercase tracking-widest text-outline">
              Lead meta
            </div>
            <h1 className="font-headline mt-2 text-3xl font-light tracking-tight text-on-surface">
              {lead.companyName ?? "Unknown company"}
            </h1>
            <div className="mt-4 space-y-2 text-sm">
              <div>
                <div className="text-on-surface-variant text-xs uppercase tracking-widest">
                  Contact
                </div>
                <div className="font-medium">
                  {lead.contactName ?? "—"}
                </div>
                <div className="text-xs text-on-surface-variant">
                  {lead.contactEmail ?? "—"}
                </div>
              </div>

              <div className="pt-3 border-t border-outline-variant/20">
                <div className="text-on-surface-variant text-xs uppercase tracking-widest">
                  Status
                </div>
                <div className="mt-1 font-medium">{lead.status}</div>
              </div>

              <div>
                <div className="text-on-surface-variant text-xs uppercase tracking-widest">
                  Priority
                </div>
                <div className="mt-1 font-medium">
                  {lead.priorityBucket}
                </div>
              </div>

              <div>
                <div className="text-on-surface-variant text-xs uppercase tracking-widest">
                  Agent
                </div>
                <div className="mt-1 font-medium">
                  {lead.agentStatus}
                </div>
              </div>
            </div>

            <div className="mt-5 text-sm text-on-surface-variant">
              Created: {formatDate(lead.createdAt)} <br />
              Updated: {formatDate(lead.updatedAt)}
            </div>
          </div>

          <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/20">
            <div className="text-xs uppercase tracking-widest text-outline">
              Qualification
            </div>

            {qualification ? (
              <div className="mt-4 grid grid-cols-1 gap-4 text-sm">
                <div>
                  <div className="text-on-surface-variant text-xs uppercase tracking-widest">
                    Product
                  </div>
                  <div className="font-medium">
                    {qualification.productType} / qty {formatMaybeNumber(qualification.quantity)}
                  </div>
                </div>

                <div>
                  <div className="text-on-surface-variant text-xs uppercase tracking-widest">
                    Deadline
                  </div>
                  <div className="font-medium">
                    {qualification.deadlineDate ? formatDate(qualification.deadlineDate) : "–"}
                  </div>
                </div>

                <div>
                  <div className="text-on-surface-variant text-xs uppercase tracking-widest">
                    Shipping
                  </div>
                  <div className="font-medium">
                    {[qualification.city, qualification.country].filter(Boolean).join(", ") || "–"}
                  </div>
                </div>

                <div className="pt-3 border-t border-outline-variant/20">
                  <div className="text-on-surface-variant text-xs uppercase tracking-widest">
                    Ops details
                  </div>
                  <div className="mt-1 space-y-1">
                    <div>
                      Budget: {qualification.budgetTier} <br />
                      Use case: {qualification.useCase} <br />
                      Artwork: {qualification.artworkStatus} <br />
                      Info completeness: {qualification.infoCompleteness}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-4 text-sm text-on-surface-variant">
                No qualification yet.
              </div>
            )}
          </div>

          <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/20">
            <div className="text-xs uppercase tracking-widest text-outline">
              Latest quote
            </div>

            {latestQuote ? (
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-baseline justify-between gap-4">
                  <div className="font-medium">
                    {latestQuote.currency}
                    {" "}
                    {formatMaybeNumber(latestQuote.totalMin)}–
                    {formatMaybeNumber(latestQuote.totalMax)}
                  </div>
                  <div className="text-xs text-on-surface-variant">
                    Fit: {latestQuote.fitStatus}
                  </div>
                </div>

                <div className="pt-3 border-t border-outline-variant/20">
                  <div className="text-on-surface-variant text-xs uppercase tracking-widest">
                    Unit price
                  </div>
                  <div className="mt-1 font-medium">
                    {formatMaybeNumber(latestQuote.unitPriceMin)}–
                    {formatMaybeNumber(latestQuote.unitPriceMax)}
                  </div>
                </div>

                <div className="text-on-surface-variant">
                  Valid until: {formatDate(latestQuote.validUntil)}
                </div>
              </div>
            ) : (
              <div className="mt-4 text-sm text-on-surface-variant">
                No quote generated yet.
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-8 space-y-6">
          <div className="bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant/20">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h2 className="font-headline text-2xl font-bold">
                  Conversation timeline
                </h2>
                <p className="text-sm text-on-surface-variant mt-1">
                  Emails (customer ↔ relay) and key system events.
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-8">
              <section>
                <div className="text-xs uppercase tracking-widest text-outline">
                  Emails
                </div>
                <div className="mt-4 space-y-6">
                  {emails.map((email) => {
                    const ts = email.receivedAt ?? email.sentAt;
                    const icon = email.direction === "inbound" ? "mail" : "reply";
                    const who =
                      email.direction === "inbound" ? "Customer" : "Relay reply";

                    return (
                      <div key={email.id} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <span className="material-symbols-outlined text-primary">
                            {icon}
                          </span>
                          <div className="w-px bg-outline-variant/30 flex-1" />
                        </div>
                        <div className="flex-1 bg-surface-container-low rounded-xl p-4 shadow-sm border border-outline-variant/10">
                          <div className="flex justify-between items-center mb-1 gap-3">
                            <div className="text-xs uppercase tracking-widest text-outline">
                              {who}
                            </div>
                            <div className="text-xs text-on-surface-variant">
                              {formatDate(ts)}
                            </div>
                          </div>
                          <div className="font-medium mb-2">{email.subject}</div>
                          <div className="text-sm text-on-surface-variant whitespace-pre-wrap break-words max-h-36 overflow-hidden">
                            {email.bodyText}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {emails.length === 0 ? (
                    <div className="text-sm text-on-surface-variant">
                      No emails recorded for this lead yet.
                    </div>
                  ) : null}
                </div>
              </section>

              <section>
                <div className="text-xs uppercase tracking-widest text-outline">
                  Events
                </div>
                <div className="mt-4 space-y-3">
                  {events.map((ev) => {
                    const icon =
                      ev.type === "price_computed"
                        ? "attach_money"
                        : ev.type === "policy_decision"
                          ? "gavel"
                          : ev.type.includes("error")
                            ? "error"
                            : ev.type === "state_transition"
                              ? "autorenew"
                              : "event";

                    return (
                      <div
                        key={ev.id}
                        className="bg-surface-container-low rounded-xl p-4 border border-outline-variant/10"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <span className="material-symbols-outlined text-primary">
                              {icon}
                            </span>
                            <div className="font-medium">{ev.type}</div>
                          </div>
                          <div className="text-xs text-on-surface-variant">
                            {formatDate(ev.createdAt)}
                          </div>
                        </div>
                        {ev.payload ? (
                          <pre className="mt-2 text-xs text-on-surface-variant whitespace-pre-wrap break-words max-h-28 overflow-hidden">
                            {JSON.stringify(ev.payload, null, 2)}
                          </pre>
                        ) : null}
                      </div>
                    );
                  })}

                  {events.length === 0 ? (
                    <div className="text-sm text-on-surface-variant">
                      No events recorded yet.
                    </div>
                  ) : null}
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

