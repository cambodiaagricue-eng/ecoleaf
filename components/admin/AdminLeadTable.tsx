"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

type LeadType = "enquiry" | "investor";
type LeadStatus = "new" | "reviewed" | "contacted";

export type AdminLeadRow = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  message?: string;
  source?: string;
  budget?: string;
  interest?: string;
  createdAt: Date | string;
  status?: LeadStatus;
};

function formatDate(value: Date | string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function StatusBadge({ status }: { status: LeadStatus | undefined }) {
  const normalized = status || "new";
  const classes =
    normalized === "contacted"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : normalized === "reviewed"
        ? "bg-amber-50 text-amber-700 border-amber-200"
        : "bg-slate-50 text-slate-700 border-slate-200";

  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 font-body text-[0.58rem] uppercase tracking-[0.22em] ${classes}`}
    >
      {normalized}
    </span>
  );
}

async function runLeadAction(
  method: "PATCH" | "DELETE",
  payload: Record<string, unknown>,
) {
  const response = await fetch("/api/admin/leads", {
    method,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const result = (await response.json()) as { error?: string };

  if (!response.ok) {
    throw new Error(result.error || "Action failed");
  }
}

export default function AdminLeadTable({
  title,
  subtitle,
  leadType,
  leads,
  currentPage,
  pageCount,
  pageKey,
  otherPageKey,
  otherPage,
  theme = "estate",
}: {
  title: string;
  subtitle: string;
  leadType: LeadType;
  leads: AdminLeadRow[];
  currentPage: number;
  pageCount: number;
  pageKey: "enquiryPage" | "investorPage";
  otherPageKey: "enquiryPage" | "investorPage";
  otherPage: number;
  theme?: "estate" | "midnight" | "sand";
}) {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loadingAction, setLoadingAction] = useState<string>("");
  const [error, setError] = useState("");

  const allSelected = useMemo(
    () => leads.length > 0 && selectedIds.length === leads.length,
    [leads.length, selectedIds.length],
  );

  const toggleAll = () => {
    setSelectedIds(allSelected ? [] : leads.map((lead) => lead._id));
  };

  const toggleOne = (id: string) => {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };

  const handleBulkStatus = async (status: "reviewed" | "contacted") => {
    if (!selectedIds.length) {
      return;
    }

    setLoadingAction(status);
    setError("");

    try {
      await runLeadAction("PATCH", {
        leadType,
        ids: selectedIds,
        action: status,
      });
      setSelectedIds([]);
      router.refresh();
    } catch (actionError) {
      setError(
        actionError instanceof Error ? actionError.message : "Unable to update leads.",
      );
    } finally {
      setLoadingAction("");
    }
  };

  const handleDelete = async (ids: string[]) => {
    if (!ids.length) {
      return;
    }

    setLoadingAction("delete");
    setError("");

    try {
      await runLeadAction("DELETE", {
        leadType,
        ids,
      });
      setSelectedIds((current) => current.filter((id) => !ids.includes(id)));
      router.refresh();
    } catch (actionError) {
      setError(
        actionError instanceof Error ? actionError.message : "Unable to delete leads.",
      );
    } finally {
      setLoadingAction("");
    }
  };

  const themeClasses = {
    estate: {
      shell: "border-border/60 bg-white/92",
      actionBar: "border-border/70 bg-[#f9f6ef]",
      tableHead: "bg-[linear-gradient(180deg,#f7f4ef_0%,#f2efe9_100%)]",
      rowOdd: "bg-[#fbfaf7]",
      rowEven: "bg-white",
      title: "text-foreground",
      muted: "text-muted-foreground",
      selectInfo: "text-foreground",
      outerBorder: "border-border/70",
    },
    midnight: {
      shell: "border-slate-700/70 bg-[linear-gradient(180deg,#0f172a_0%,#111827_100%)] text-slate-100",
      actionBar: "border-slate-700/70 bg-slate-900/70",
      tableHead: "bg-[linear-gradient(180deg,#172033_0%,#101827_100%)]",
      rowOdd: "bg-[#0f172a]",
      rowEven: "bg-[#111827]",
      title: "text-slate-100",
      muted: "text-slate-400",
      selectInfo: "text-slate-200",
      outerBorder: "border-slate-700/70",
    },
    sand: {
      shell: "border-[#d8ccb7] bg-[linear-gradient(180deg,#fffaf1_0%,#f7f0e3_100%)]",
      actionBar: "border-[#dfd1bc] bg-[#f8f1e5]",
      tableHead: "bg-[linear-gradient(180deg,#fbf6ee_0%,#f2e7d4_100%)]",
      rowOdd: "bg-[#fdf8f0]",
      rowEven: "bg-white",
      title: "text-foreground",
      muted: "text-muted-foreground",
      selectInfo: "text-foreground",
      outerBorder: "border-[#dfd1bc]",
    },
  }[theme];

  return (
    <div
      className={`rounded-[2rem] border p-6 shadow-[0_26px_80px_-54px_rgba(32,51,42,0.24)] ${themeClasses.shell}`}
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-body text-xs uppercase tracking-[0.28em] text-gold">
            {title}
          </p>
          <h2 className={`mt-3 font-display text-3xl ${themeClasses.title}`}>
            {subtitle}
          </h2>
        </div>
        <p className={`font-body text-xs uppercase tracking-[0.2em] ${themeClasses.muted}`}>
          Page {currentPage} / {pageCount}
        </p>
      </div>

      <div
        className={`mt-6 flex flex-col gap-3 rounded-[1.35rem] border p-4 lg:flex-row lg:items-center lg:justify-between ${themeClasses.actionBar}`}
      >
        <div className={`font-body text-sm ${themeClasses.selectInfo}`}>
          {selectedIds.length ? `${selectedIds.length} selected` : "Select leads for bulk actions"}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleBulkStatus("reviewed")}
            disabled={!selectedIds.length || !!loadingAction}
            className="inline-flex items-center justify-center rounded-full border border-amber-200 bg-white px-4 py-2 font-body text-[0.62rem] uppercase tracking-[0.22em] text-amber-700 transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loadingAction === "reviewed" ? "Updating..." : "Mark Reviewed"}
          </button>
          <button
            type="button"
            onClick={() => handleBulkStatus("contacted")}
            disabled={!selectedIds.length || !!loadingAction}
            className="inline-flex items-center justify-center rounded-full border border-emerald-200 bg-white px-4 py-2 font-body text-[0.62rem] uppercase tracking-[0.22em] text-emerald-700 transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loadingAction === "contacted" ? "Updating..." : "Mark Contacted"}
          </button>
          <button
            type="button"
            onClick={() => handleDelete(selectedIds)}
            disabled={!selectedIds.length || !!loadingAction}
            className="inline-flex items-center justify-center rounded-full border border-red-200 bg-white px-4 py-2 font-body text-[0.62rem] uppercase tracking-[0.22em] text-red-600 transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loadingAction === "delete" ? "Deleting..." : "Delete Selected"}
          </button>
        </div>
      </div>

      {error ? (
        <p className="mt-4 rounded-[1rem] border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-red-600">
          {error}
        </p>
      ) : null}

      <div className={`mt-8 overflow-hidden rounded-[1.4rem] border ${themeClasses.outerBorder}`}>
        <div className="overflow-x-auto">
          <table className="min-w-full border-separate border-spacing-0">
            <thead className={themeClasses.tableHead}>
              <tr>
                <th className="px-4 py-4 text-left">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleAll}
                    aria-label="Select all leads"
                    className="h-4 w-4 accent-[hsl(var(--gold))]"
                  />
                </th>
                <th className={`px-4 py-4 text-left font-body text-[0.68rem] uppercase tracking-[0.24em] ${themeClasses.muted}`}>
                  Lead
                </th>
                <th className={`px-4 py-4 text-left font-body text-[0.68rem] uppercase tracking-[0.24em] ${themeClasses.muted}`}>
                  Details
                </th>
                <th className={`px-4 py-4 text-left font-body text-[0.68rem] uppercase tracking-[0.24em] ${themeClasses.muted}`}>
                  Status
                </th>
                <th className={`px-4 py-4 text-left font-body text-[0.68rem] uppercase tracking-[0.24em] ${themeClasses.muted}`}>
                  Received
                </th>
                <th className={`px-4 py-4 text-right font-body text-[0.68rem] uppercase tracking-[0.24em] ${themeClasses.muted}`}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead, index) => (
                <tr
                  key={lead._id}
                  className={index % 2 === 0 ? themeClasses.rowEven : themeClasses.rowOdd}
                >
                  <td className="px-4 py-4 align-top">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(lead._id)}
                      onChange={() => toggleOne(lead._id)}
                      aria-label={`Select ${lead.name}`}
                      className="h-4 w-4 accent-[hsl(var(--gold))]"
                    />
                  </td>
                  <td className="px-4 py-4 align-top">
                    <p className={`font-body text-sm font-semibold ${themeClasses.title}`}>
                      {lead.name}
                    </p>
                    <p className={`mt-1 font-body text-sm ${themeClasses.muted}`}>
                      {lead.email}
                    </p>
                    <p className={`mt-1 font-body text-sm ${themeClasses.muted}`}>
                      {lead.phone}
                    </p>
                    <p className={`mt-2 font-body text-[0.62rem] uppercase tracking-[0.18em] ${themeClasses.muted}`}>
                      {lead.source || (leadType === "investor" ? "website-investor" : "website-contact")}
                    </p>
                  </td>
                  <td className="px-4 py-4 align-top">
                    {leadType === "investor" ? (
                      <>
                        <p className={`font-body text-sm ${themeClasses.title}`}>
                          {lead.interest || "Unspecified"}
                        </p>
                        <p className={`mt-2 font-body text-sm ${themeClasses.muted}`}>
                          Budget: {lead.budget || "Not shared"}
                        </p>
                      </>
                    ) : (
                      <p className={`font-body text-sm ${themeClasses.title}`}>
                        General enquiry
                      </p>
                    )}
                    {lead.message ? (
                      <p className={`mt-3 line-clamp-3 font-body text-sm leading-6 ${theme === "midnight" ? "text-slate-300" : "text-foreground/78"}`}>
                        {lead.message}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-4 align-top">
                    <StatusBadge status={lead.status} />
                  </td>
                  <td className={`px-4 py-4 align-top font-body text-sm ${themeClasses.muted}`}>
                    {formatDate(lead.createdAt)}
                  </td>
                  <td className="px-4 py-4 align-top">
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          runLeadAction("PATCH", {
                            leadType,
                            ids: [lead._id],
                            action: "contacted",
                          }).then(() => router.refresh()).catch((actionError) => {
                            setError(
                              actionError instanceof Error
                                ? actionError.message
                                : "Unable to update lead.",
                            );
                          })
                        }
                        className="inline-flex items-center justify-center rounded-full border border-emerald-200 bg-white px-3 py-2 font-body text-[0.58rem] uppercase tracking-[0.2em] text-emerald-700 transition"
                      >
                        Contacted
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete([lead._id])}
                        className="inline-flex items-center justify-center rounded-full border border-red-200 bg-white px-3 py-2 font-body text-[0.58rem] uppercase tracking-[0.2em] text-red-600 transition"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!leads.length ? (
                <tr>
                  <td
                    colSpan={6}
                    className={`px-4 py-10 text-center font-body text-sm ${themeClasses.muted}`}
                  >
                    No leads found.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      {pageCount > 1 ? (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {Array.from({ length: pageCount }, (_, index) => index + 1).map((page) => (
            <Link
              key={page}
              href={`/admin?${pageKey}=${page}&${otherPageKey}=${otherPage}`}
              className={`inline-flex h-10 min-w-10 items-center justify-center rounded-full px-4 font-body text-xs uppercase tracking-[0.2em] transition ${
                page === currentPage
                  ? "bg-gold text-accent-foreground"
                  : theme === "midnight"
                    ? "border border-slate-700 bg-slate-900/80 text-slate-200 hover:border-gold hover:text-gold"
                    : "border border-border bg-white/75 text-foreground hover:border-gold hover:text-gold"
              }`}
            >
              {page}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
