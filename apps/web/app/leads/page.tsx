import Link from "next/link";

import { LeadsFilters } from "../../components/LeadsFilters";

type LeadSummary = {
  id: string;
  companyName: string | null;
  contactName: string | null;
  contactEmail: string;
  status: string;
  priorityBucket: string;
  lastContactedAt: string | null;
  agentStatus: string;
};

type LeadsListResponse = {
  data: LeadSummary[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

type LeadsSearchParams = {
  status?: string;
  priority?: string;
  agent_status?: string;
  page?: string;
};

type LeadsPageProps = {
  // Next.js may provide this as a Promise in Server Components for dynamic routes.
  searchParams?: LeadsSearchParams | Promise<LeadsSearchParams>;
};

function formatDate(value: string | null | undefined) {
  if (!value) return "–";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "–";
  return d.toLocaleString();
}

function statusPill(status: string) {
  switch (status) {
    case "new":
      return "bg-surface-container-high text-on-surface-variant";
    case "qualifying":
      return "bg-tertiary-container text-on-tertiary-fixed";
    case "quoted":
      return "bg-primary text-on-primary-fixed";
    case "waiting_on_customer":
      return "bg-surface-variant text-on-surface-variant";
    case "won":
      return "bg-green-600 text-white";
    case "lost":
      return "bg-error text-on-error";
    case "not_a_fit":
      return "bg-secondary-dim text-on-surface";
    default:
      return "bg-surface-container-high text-on-surface-variant";
  }
}

function priorityPill(priorityBucket: string) {
  switch (priorityBucket) {
    case "very_hot":
      return "bg-error-container text-on-error";
    case "hot":
      return "bg-primary-container text-on-primary-fixed";
    case "warm":
      return "bg-tertiary-container text-on-tertiary-fixed";
    case "low":
      return "bg-surface-variant text-on-surface-variant";
    default:
      return "bg-surface-variant text-on-surface-variant";
  }
}

export default async function LeadsPage({ searchParams }: LeadsPageProps) {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  if (!backendUrl) {
    return (
      <div className="text-sm text-error">
        Missing `NEXT_PUBLIC_BACKEND_URL` env var.
      </div>
    );
  }

  const sp: LeadsSearchParams = await (searchParams ?? {});

  const params = new URLSearchParams();
  const status = sp.status;
  const priority = sp.priority;
  const agent_status = sp.agent_status;
  const page = sp.page ?? "1";

  if (status) params.set("status", status);
  if (priority) params.set("priority", priority);
  if (agent_status) params.set("agent_status", agent_status);
  if (page) params.set("page", page);

  const res = await fetch(`${backendUrl}/api/leads?${params.toString()}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    return (
      <div className="text-sm text-error">
        Failed to load leads. Please try again.
      </div>
    );
  }

  const { data, pagination }: LeadsListResponse = await res.json();

  function buildPaginationHref(nextPage: number) {
    const params = new URLSearchParams();
    if (sp.status) params.set("status", sp.status);
    if (sp.priority) params.set("priority", sp.priority);
    if (sp.agent_status) params.set("agent_status", sp.agent_status);
    params.set("page", String(nextPage));
    const qs = params.toString();
    return qs ? `/leads?${qs}` : `/leads?page=${nextPage}`;
  }

  const prevDisabled = pagination.page <= 1;
  const nextDisabled = pagination.page >= pagination.totalPages;

  return (
    <div className="space-y-6">
      <div className="bg-surface-container p-6 rounded-2xl shadow-sm border border-outline-variant/20">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-headline text-3xl font-bold">Pipeline Snapshot</h1>
            <p className="text-sm text-on-surface-variant mt-1">
              Leads currently being worked by the email agents.
            </p>
          </div>
          <div className="text-sm text-on-surface-variant">
            Page {pagination.page} of {pagination.totalPages}
          </div>
        </div>

        <div className="mt-5">
          <LeadsFilters
            status={sp.status}
            priority={sp.priority}
            agent_status={sp.agent_status}
          />
        </div>
      </div>

      <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/20">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-separate" cellSpacing={0}>
            <thead>
              <tr className="text-left text-xs uppercase tracking-widest text-outline">
                <th className="pb-3 pr-3">Status</th>
                <th className="pb-3 pr-3">Priority</th>
                <th className="pb-3 pr-3">Company</th>
                <th className="pb-3 pr-3">Contact</th>
                <th className="pb-3 pr-3">Last contacted</th>
                <th className="pb-3 pr-3">Agent</th>
              </tr>
            </thead>
            <tbody>
              {data.map((lead) => (
                <tr
                  key={lead.id}
                  className="hover:bg-surface-container-high transition-colors"
                >
                  <td className="py-3 pr-3">
                    <Link
                      href={`/leads/${lead.id}`}
                      className="inline-flex items-center"
                    >
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${statusPill(
                          lead.status,
                        )}`}
                      >
                        {lead.status}
                      </span>
                    </Link>
                  </td>
                  <td className="py-3 pr-3">
                    <Link href={`/leads/${lead.id}`} className="block">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${priorityPill(
                          lead.priorityBucket,
                        )}`}
                      >
                        {lead.priorityBucket}
                      </span>
                    </Link>
                  </td>
                  <td className="py-3 pr-3">
                    <Link href={`/leads/${lead.id}`} className="block font-medium">
                      {lead.companyName ?? "Unknown company"}
                    </Link>
                  </td>
                  <td className="py-3 pr-3">
                    <Link href={`/leads/${lead.id}`} className="block">
                      <span className="text-on-surface-variant">
                        {lead.contactName ?? "—"}
                      </span>
                      <div className="text-xs text-on-surface-variant">
                        {lead.contactEmail}
                      </div>
                    </Link>
                  </td>
                  <td className="py-3 pr-3">
                    <Link href={`/leads/${lead.id}`} className="block">
                      {formatDate(lead.lastContactedAt)}
                    </Link>
                  </td>
                  <td className="py-3 pr-3">
                    <Link href={`/leads/${lead.id}`} className="block">
                      <span className="text-on-surface-variant">
                        {lead.agentStatus}
                      </span>
                    </Link>
                  </td>
                </tr>
              ))}
              {data.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-on-surface-variant">
                    No leads match these filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          {prevDisabled ? (
            <span className="px-4 py-2 rounded-xl border border-outline-variant/30 text-sm opacity-50">
              Previous
            </span>
          ) : (
            <Link
              href={buildPaginationHref(pagination.page - 1)}
              className="px-4 py-2 rounded-xl border border-outline-variant/30 text-sm bg-surface-container-highest hover:bg-surface-container-high transition-colors"
            >
              Previous
            </Link>
          )}

          <div className="text-xs text-on-surface-variant">
            Total: {pagination.total}
          </div>

          {nextDisabled ? (
            <span className="px-4 py-2 rounded-xl border border-outline-variant/30 text-sm opacity-50">
              Next
            </span>
          ) : (
            <Link
              href={buildPaginationHref(pagination.page + 1)}
              className="px-4 py-2 rounded-xl border border-outline-variant/30 text-sm bg-surface-container-highest hover:bg-surface-container-high transition-colors"
            >
              Next
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

