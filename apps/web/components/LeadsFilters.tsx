"use client";

import { useRouter, useSearchParams } from "next/navigation";

type LeadsFiltersProps = {
  status?: string;
  priority?: string;
  agent_status?: string;
};

export function LeadsFilters(props: LeadsFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function setParam(key: string, value: string | undefined) {
    const next = new URLSearchParams(searchParams.toString());

    if (!value || value === "all") next.delete(key);
    else next.set(key, value);

    // Keep pagination sane when filters change.
    next.set("page", "1");
    router.push(`/leads?${next.toString()}`);
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <label className="text-xs font-label text-on-surface-variant">
        Status
        <select
          className="mt-1 w-full rounded-xl border border-outline-variant/30 bg-surface-container-high px-3 py-2 text-sm text-on-surface"
          value={props.status ?? "all"}
          onChange={(e) => setParam("status", e.target.value)}
        >
          <option value="all">All</option>
          <option value="new">new</option>
          <option value="qualifying">qualifying</option>
          <option value="quoted">quoted</option>
          <option value="waiting_on_customer">waiting_on_customer</option>
          <option value="won">won</option>
          <option value="lost">lost</option>
          <option value="not_a_fit">not_a_fit</option>
        </select>
      </label>

      <label className="text-xs font-label text-on-surface-variant">
        Priority
        <select
          className="mt-1 w-full rounded-xl border border-outline-variant/30 bg-surface-container-high px-3 py-2 text-sm text-on-surface"
          value={props.priority ?? "all"}
          onChange={(e) => setParam("priority", e.target.value)}
        >
          <option value="all">All</option>
          <option value="very_hot">very_hot</option>
          <option value="hot">hot</option>
          <option value="warm">warm</option>
          <option value="low">low</option>
        </select>
      </label>

      <label className="text-xs font-label text-on-surface-variant">
        Agent status
        <select
          className="mt-1 w-full rounded-xl border border-outline-variant/30 bg-surface-container-high px-3 py-2 text-sm text-on-surface"
          value={props.agent_status ?? "all"}
          onChange={(e) => setParam("agent_status", e.target.value)}
        >
          <option value="all">All</option>
          <option value="ok">ok</option>
          <option value="needs_review">needs_review</option>
          <option value="agent_failed">agent_failed</option>
        </select>
      </label>
    </div>
  );
}

