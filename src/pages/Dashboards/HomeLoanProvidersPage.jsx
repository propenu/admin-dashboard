import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Loader2,
  MoreVertical,
  Power,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { SERVICE_PROVIDER_WORKSPACES } from "../../features/adminWorkspace/adminWorkspaceConfig";
import * as XLSX from "xlsx";
import {
  deleteAdminServiceProvider,
  listAdminServiceProviders,
  listDeletedServiceProviders,
  purgeAllDeletedServiceProviders,
  purgeDeletedServiceProvider,
  updateAdminServiceProviderStatus,
} from "../../features/user/userService";
import { useAuthUserProfile } from "../../hooks/useAuthUser";
import SafeUserDeleteModal from "../users/users/components/SafeUserDeleteModal";

const MENU_WIDTH = 176;

const PAGE_SIZE = 20;

const STATUSES = [
  { id: "all", label: "All" },
  { id: "submitted", label: "Registered" },
  { id: "draft", label: "Draft" },
  { id: "under_review", label: "In review" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
];

const whenLabel = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const show = (value) => {
  if (value == null || value === "") return "—";
  return String(value);
};

const rupee = (value) => {
  if (value == null || value === "") return "—";
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

const rateRange = (min, max) => {
  const left = min == null || min === "" ? "" : `${min}%`;
  const right = max == null || max === "" ? "" : `${max}%`;
  if (left && right) return `${left} – ${right}`;
  return left || right || "—";
};

const statusClass = (status) => {
  if (status === "submitted" || status === "approved") return "bg-emerald-50 text-emerald-800";
  if (status === "under_review") return "bg-amber-50 text-amber-800";
  if (status === "rejected") return "bg-rose-50 text-rose-700";
  return "bg-slate-100 text-slate-600";
};

const statusLabel = (status) => {
  const match = STATUSES.find((item) => item.id === status);
  return match ? match.label : String(status || "draft").replace(/_/g, " ");
};

const pageWindow = (current, pages) => {
  const width = 5;
  const end = Math.min(pages, Math.max(current + 2, width));
  const start = Math.max(1, end - width + 1);
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
};

function SkeletonTable() {
  return (
    <div className="space-y-px p-2" aria-hidden>
      <div className="h-8 animate-pulse rounded-lg bg-slate-100" />
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="h-11 animate-pulse rounded-lg bg-emerald-50/70" />
      ))}
    </div>
  );
}

function ProviderRowActions({
  row,
  busy = false,
  onView,
  onActivate,
  onDeactivate,
  onRequestDelete,
}) {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const inactive = row?.isActive === false;

  useLayoutEffect(() => {
    if (!open) {
      setMenuStyle(null);
      return undefined;
    }

    const place = () => {
      const btn = triggerRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const gap = 4;
      const estimatedHeight = 168;
      const spaceBelow = window.innerHeight - rect.bottom - gap;
      const spaceAbove = rect.top - gap;
      const openUp = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
      const left = Math.min(
        Math.max(8, rect.right - MENU_WIDTH),
        window.innerWidth - MENU_WIDTH - 8,
      );

      setMenuStyle({
        position: "fixed",
        left,
        width: MENU_WIDTH,
        zIndex: 9999,
        ...(openUp
          ? { bottom: window.innerHeight - rect.top + gap }
          : { top: rect.bottom + gap }),
      });
    };

    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (event) => {
      const target = event.target;
      if (triggerRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const menu =
    open && menuStyle
      ? createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={menuStyle}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg shadow-slate-900/15"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              role="menuitem"
              className="block w-full px-3 py-2 text-left text-sm text-slate-800 hover:bg-emerald-50"
              onClick={(event) => {
                event.stopPropagation();
                setOpen(false);
                onView?.(row);
              }}
            >
              View provider
            </button>
            <div className="my-1 border-t border-slate-100" />
            {inactive ? (
              <button
                type="button"
                role="menuitem"
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-medium text-emerald-700 hover:bg-emerald-50"
                onClick={(event) => {
                  event.stopPropagation();
                  setOpen(false);
                  onActivate?.(row);
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Activate account
              </button>
            ) : (
              <button
                type="button"
                role="menuitem"
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-medium text-amber-700 hover:bg-amber-50"
                onClick={(event) => {
                  event.stopPropagation();
                  setOpen(false);
                  onDeactivate?.(row);
                }}
              >
                <Power className="h-3.5 w-3.5" />
                Deactivate account
              </button>
            )}
            <button
              type="button"
              role="menuitem"
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
              onClick={(event) => {
                event.stopPropagation();
                setOpen(false);
                onRequestDelete?.(row);
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete…
            </button>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className="relative inline-flex">
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Actions for ${row?.fullName || "provider"}`}
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={busy}
        onClick={(event) => {
          event.stopPropagation();
          setOpen((value) => !value);
        }}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50"
      >
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MoreVertical className="h-4 w-4" />}
      </button>
      {menu}
    </div>
  );
}

function DeletedProvidersPanel({
  isHomeLoan,
  rows = [],
  loading = false,
  error = "",
  page = 1,
  pages = 1,
  total = 0,
  purgingId = "",
  purgingAll = false,
  onRetry,
  onPrev,
  onNext,
  onPurgeOne,
  onRequestPurgeAll,
}) {
  const busy = Boolean(purgingId) || purgingAll;

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-3 py-2.5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">
            Deleted providers
          </p>
          <p className="text-xs text-slate-500">
            {Number(total || 0).toLocaleString("en-IN")} records
          </p>
        </div>
        {total > 0 ? (
          <button
            type="button"
            disabled={busy}
            onClick={onRequestPurgeAll}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-red-600 px-2.5 text-[11px] font-bold text-white hover:bg-red-700 disabled:opacity-50"
          >
            {purgingAll ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
            Delete all
          </button>
        ) : null}
      </div>

      {loading && !rows.length ? (
        <div className="flex items-center justify-center gap-2 px-4 py-14 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
          Loading deleted providers…
        </div>
      ) : error && !rows.length ? (
        <div className="px-4 py-12 text-center text-sm text-rose-600">
          {error}{" "}
          <button type="button" onClick={onRetry} className="font-semibold underline">
            Retry
          </button>
        </div>
      ) : !rows.length ? (
        <p className="px-4 py-14 text-center text-sm text-slate-400">No deleted providers found</p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-3 py-2">No.</th>
                  <th className="px-3 py-2">Provider</th>
                  {isHomeLoan && <th className="px-3 py-2">Bank</th>}
                  <th className="px-3 py-2">Contact</th>
                  <th className="px-3 py-2">Deleted at</th>
                  <th className="px-3 py-2">Reason</th>
                  <th className="px-3 py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => {
                  const rowBusy = purgingId === String(row._id);
                  return (
                    <tr key={row._id || index} className="border-t border-slate-100">
                      <td className="px-3 py-2.5 text-xs font-semibold text-slate-400">
                        {(page - 1) * 20 + index + 1}
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="font-semibold text-slate-900">{row.name || "—"}</p>
                      </td>
                      {isHomeLoan && <td className="px-3 py-2.5 text-xs text-slate-600">{row.bankName || "—"}</td>}
                      <td className="px-3 py-2.5 text-xs text-slate-600">
                        <p>{row.phone || "—"}</p>
                        <p className="text-slate-400">{row.email || ""}</p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-xs text-slate-600">
                        {whenLabel(row.deletedAt)}
                      </td>
                      <td className="px-3 py-2.5 text-xs text-slate-500">
                        {row.deletionReason || "—"}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onPurgeOne?.(row)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-red-200 px-2.5 text-[11px] font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          {rowBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                          Delete permanently
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <footer className="flex items-center justify-between border-t border-slate-100 px-3 py-2.5 text-xs text-slate-500">
            <span>
              Page {page} of {pages} · {total} deleted
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1 || busy}
                onClick={onPrev}
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold disabled:opacity-40"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={page >= pages || busy}
                onClick={onNext}
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </footer>
        </>
      )}
    </section>
  );
}

export default function HomeLoanProvidersPage({ service }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { name, path } = SERVICE_PROVIDER_WORKSPACES[service];
  const isHomeLoan = service === "home_loan";
  const { roleName } = useAuthUserProfile();
  const actorRole = String(roleName || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_");
  const isSuperAdmin = actorRole === "super_admin";

  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [exportPages, setExportPages] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const [statusBusyId, setStatusBusyId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showDeleted, setShowDeleted] = useState(false);
  const [deletedPage, setDeletedPage] = useState(1);
  const [purgingId, setPurgingId] = useState("");
  const [purgingAll, setPurgingAll] = useState(false);
  const [purgeAllOpen, setPurgeAllOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!isSuperAdmin && showDeleted) setShowDeleted(false);
  }, [isSuperAdmin, showDeleted]);

  const query = useQuery({
    queryKey: ["service-providers", service, status, debouncedSearch, page],
    enabled: !showDeleted,
    queryFn: async () => {
      const res = await listAdminServiceProviders({
        service,
        status,
        q: debouncedSearch,
        page,
        limit: PAGE_SIZE,
      });
      return res.data;
    },
    placeholderData: (previous) => previous,
    staleTime: 15_000,
  });

  const deletedQuery = useQuery({
    queryKey: ["service-providers-deleted", service, deletedPage],
    enabled: isSuperAdmin && showDeleted,
    queryFn: async () => {
      const res = await listDeletedServiceProviders({
        service,
        page: deletedPage,
        limit: 20,
      });
      const body = res?.data ?? res;
      return {
        rows: Array.isArray(body?.data) ? body.data : [],
        total: Number(body?.meta?.total || 0),
        page: Math.max(1, Number(body?.meta?.page) || deletedPage),
        pages: Math.max(1, Number(body?.meta?.pages) || 1),
      };
    },
    placeholderData: (previous) => previous,
    staleTime: 30_000,
  });

  const rows = query.data?.data || [];
  const meta = query.data?.meta || {
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    pages: 1,
    counts: {},
  };
  const counts = meta.counts || {};
  const firstLoad = query.isLoading && !query.data;
  const pages = Math.max(1, Number(meta.pages) || 1);
  const currentPage = Math.min(page, pages);

  useEffect(() => {
    setExportPages((current) => Math.min(Math.max(1, current), pages));
  }, [pages, status, debouncedSearch]);

  const changeProviderActive = useCallback(
    async (row, isActive) => {
      if (!isSuperAdmin || !row?.id) return;
      setStatusBusyId(String(row.id));
      try {
        const res = await updateAdminServiceProviderStatus(row.id, isActive);
        toast.success(
          res?.data?.message || (isActive ? "Provider activated" : "Provider deactivated"),
        );
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ["service-providers"] }),
          queryClient.invalidateQueries({ queryKey: ["service-provider"] }),
        ]);
      } catch (error) {
        toast.error(error?.response?.data?.message || "Unable to update provider status");
      } finally {
        setStatusBusyId("");
      }
    },
    [isSuperAdmin, queryClient],
  );

  const confirmDeleteProvider = useCallback(async () => {
    if (!isSuperAdmin || !deleteTarget?.id) return;
    setDeleteLoading(true);
    try {
      const res = await deleteAdminServiceProvider(
        deleteTarget.id,
        `Deleted by Super Admin from ${name} providers`,
        service,
      );
      toast.success(res?.data?.message || "Provider permanently deleted");
      setDeleteTarget(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["service-providers", service] }),
        queryClient.invalidateQueries({ queryKey: ["service-provider", service, deleteTarget.id] }),
        queryClient.invalidateQueries({ queryKey: ["service-providers-deleted", service] }),
      ]);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Provider deletion failed");
    } finally {
      setDeleteLoading(false);
    }
  }, [deleteTarget, isSuperAdmin, name, queryClient, service]);

  const purgeOneDeleted = useCallback(
    async (row) => {
      if (!isSuperAdmin || !row?._id) return;
      const label = row.name || "this record";
      const ok = window.confirm(
        `Permanently remove deleted provider “${label}”? This cannot be undone.`,
      );
      if (!ok) return;
      setPurgingId(String(row._id));
      try {
        const res = await purgeDeletedServiceProvider(row._id, service);
        toast.success(res?.data?.message || "Deleted record permanently removed");
        const nextTotal = Math.max(0, Number(deletedQuery.data?.total || 1) - 1);
        const nextPages = Math.max(1, Math.ceil(nextTotal / 20));
        if (deletedPage > nextPages) setDeletedPage(nextPages);
        await deletedQuery.refetch();
      } catch (error) {
        toast.error(error?.response?.data?.message || "Failed to remove deleted record");
      } finally {
        setPurgingId("");
      }
    },
    [deletedPage, deletedQuery, isSuperAdmin, service],
  );

  const confirmPurgeAllDeleted = useCallback(async () => {
    if (!isSuperAdmin) return;
    setPurgingAll(true);
    try {
      const res = await purgeAllDeletedServiceProviders(service);
      toast.success(res?.data?.message || "All deleted provider records removed");
      setPurgeAllOpen(false);
      setDeletedPage(1);
      await deletedQuery.refetch();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to remove all deleted records");
    } finally {
      setPurgingAll(false);
    }
  }, [deletedQuery, isSuperAdmin, service]);

  const downloadExcel = async () => {
    const pagesToFetch = Math.min(Math.max(1, Number(exportPages) || 1), pages);
    setExporting(true);
    setExportError("");
    try {
      const collected = [];
      for (let nextPage = 1; nextPage <= pagesToFetch; nextPage += 1) {
        const res = await listAdminServiceProviders({
          service,
          status,
          q: debouncedSearch,
          page: nextPage,
          limit: PAGE_SIZE,
        });
        const batch = res.data?.data || [];
        collected.push(...batch);
        const batchPages = Number(res.data?.meta?.pages) || pagesToFetch;
        if (!batch.length || nextPage >= batchPages) break;
      }

      if (!collected.length) {
        setExportError("No rows to export for the selected pages.");
        return;
      }

      const sheetRows = collected.map((row, index) => ({
        SNo: index + 1,
        Name: (isHomeLoan ? row.fullName : row.companyName) || "",
        Phone: row.phone || "",
        Email: row.email || "",
        ...(isHomeLoan ? {
          Bank: row.bankName || "",
          BankType: row.bankType || "",
          MinAmount: row.minAmount ?? "",
          MaxAmount: row.maxAmount ?? "",
          MinInterestRate: row.minInterestRate ?? "",
          MaxInterestRate: row.maxInterestRate ?? "",
        } : {
          YearEstablished: row.yearEstablished || "",
          ServiceLocations: row.serviceLocation || "",
        }),
        City: row.city || "",
        State: row.state || "",
        Registered: whenLabel(row.registeredAt),
        Status: statusLabel(row.status),
        Active: row.isActive === false ? "Deactivated" : "Active",
      }));

      const sheet = XLSX.utils.json_to_sheet(sheetRows);
      sheet["!cols"] = Object.keys(sheetRows[0] || {}).map((key) => ({
        wch: Math.min(36, Math.max(12, key.length + 4)),
      }));
      const book = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(book, sheet, "Providers");
      const stamp = new Date().toISOString().slice(0, 10);
      const statusTag = status === "all" ? "all" : status.replace(/_/g, "-");
      XLSX.writeFile(
        book,
        `${service.replace(/_/g, "-")}-providers-${statusTag}-p1-${pagesToFetch}-${stamp}.xlsx`,
      );
    } catch (error) {
      setExportError(
        error?.response?.data?.message ||
          error?.message ||
          "Excel download failed. Try again.",
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1180px] space-y-3">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <Building2 className="h-4 w-4" />
          </span>
          <div>
            <h1 className="text-lg font-bold text-slate-900">{name} providers</h1>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isSuperAdmin ? (
            <button
              type="button"
              onClick={() => {
                setShowDeleted((value) => {
                  const next = !value;
                  if (next) setDeletedPage(1);
                  return next;
                });
              }}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold ${
                showDeleted
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Trash2 className="h-3.5 w-3.5" />
              {showDeleted ? "Show active list" : "Deleted providers"}
            </button>
          ) : null}
          {!showDeleted ? (
            <>
              <label className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] text-slate-600">
                <span className="font-semibold text-slate-500">Pages</span>
                <input
                  type="number"
                  min={1}
                  max={pages}
                  value={exportPages}
                  disabled={exporting || meta.total <= 0}
                  onChange={(event) => {
                    const next = Number(event.target.value);
                    if (!Number.isFinite(next)) {
                      setExportPages(1);
                      return;
                    }
                    setExportPages(Math.min(Math.max(1, next), pages));
                  }}
                  className="h-7 w-14 rounded-md border border-slate-200 px-1.5 text-center text-xs font-semibold outline-none focus:border-emerald-500 disabled:opacity-50"
                />
                <span className="tabular-nums text-slate-400">/ {pages}</span>
              </label>
              <button
                type="button"
                disabled={exporting || meta.total <= 0}
                onClick={downloadExcel}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {exporting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                )}
                {exporting ? "Downloading…" : "Download Excel"}
              </button>
            </>
          ) : null}
        </div>
      </header>
      {exportError && !showDeleted ? (
        <p className="text-xs font-medium text-rose-600">{exportError}</p>
      ) : null}

      {showDeleted && isSuperAdmin ? (
        <DeletedProvidersPanel
          isHomeLoan={isHomeLoan}
          rows={deletedQuery.data?.rows || []}
          loading={deletedQuery.isLoading || deletedQuery.isFetching}
          error={
            deletedQuery.isError
              ? deletedQuery.error?.response?.data?.message ||
                deletedQuery.error?.message ||
                "Failed to load deleted providers"
              : ""
          }
          page={Math.min(Math.max(1, deletedPage), deletedQuery.data?.pages || 1)}
          pages={deletedQuery.data?.pages || 1}
          total={deletedQuery.data?.total || 0}
          purgingId={purgingId}
          purgingAll={purgingAll}
          onRetry={() => deletedQuery.refetch()}
          onPrev={() => setDeletedPage((current) => Math.max(1, current - 1))}
          onNext={() =>
            setDeletedPage((current) =>
              Math.min(deletedQuery.data?.pages || 1, current + 1),
            )
          }
          onPurgeOne={purgeOneDeleted}
          onRequestPurgeAll={() => setPurgeAllOpen(true)}
        />
      ) : (
        <>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {STATUSES.map((item) => {
                const active = status === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setStatus(item.id);
                      setPage(1);
                    }}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                      active
                        ? "bg-[#0f3d2e] text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {item.label}
                    <span className="ml-1 tabular-nums opacity-70">{counts[item.id] ?? 0}</span>
                  </button>
                );
              })}
            </div>
            <label className="relative block w-full max-w-[240px] shrink-0">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder={isHomeLoan ? "Search name, phone, bank" : "Search company, phone, location"}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-xs outline-none focus:border-emerald-500"
              />
            </label>
          </div>

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div
              className={`h-0.5 ${
                query.isFetching && !firstLoad ? "animate-pulse bg-emerald-500" : "bg-transparent"
              }`}
            />
            {firstLoad ? (
              <SkeletonTable />
            ) : query.isError ? (
              <div className="space-y-2 px-4 py-14 text-center">
                <p className="text-sm font-semibold text-rose-600">Could not load service providers</p>
                <button
                  type="button"
                  onClick={() => query.refetch()}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  Retry
                </button>
              </div>
            ) : rows.length === 0 ? (
              <p className="px-4 py-14 text-center text-sm text-slate-500">
                No {name} providers found.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[920px] border-separate border-spacing-0 text-left">
                  <thead className="sticky top-0 z-10 bg-slate-50 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-3 py-2">Provider</th>
                      <th className="px-3 py-2">{isHomeLoan ? "Bank" : "Service locations"}</th>
                      <th className="px-3 py-2">{isHomeLoan ? "Loan" : "Year established"}</th>
                      <th className="px-3 py-2">City</th>
                      <th className="px-3 py-2">Registered</th>
                      <th className="px-3 py-2">Status</th>
                      {isSuperAdmin ? <th className="px-3 py-2 text-right">Actions</th> : null}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr
                        key={row.id}
                        onClick={() => navigate(`${path}/${row.id}`)}
                        className="cursor-pointer hover:bg-emerald-50/40"
                      >
                        <td className="border-t border-slate-100 px-3 py-2.5">
                          <p className="text-sm font-semibold text-slate-900">{show(isHomeLoan ? row.fullName : row.companyName)}</p>
                          <p className="text-[11px] text-slate-500">{show(row.phone)}</p>
                          {row.isActive === false ? (
                            <span className="mt-1 inline-flex rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-700">
                              Deactivated
                            </span>
                          ) : null}
                        </td>
                        <td className="border-t border-slate-100 px-3 py-2.5">
                          <p className="text-xs font-semibold text-slate-800">{show(isHomeLoan ? row.bankName : row.serviceLocation)}</p>
                          {isHomeLoan && <p className="text-[11px] text-slate-500">{show(row.bankType)}</p>}
                        </td>
                        <td className="border-t border-slate-100 px-3 py-2.5">
                          <p className="text-xs font-semibold text-slate-800">
                            {isHomeLoan ? `${rupee(row.minAmount)} – ${rupee(row.maxAmount)}` : show(row.yearEstablished)}
                          </p>
                          {isHomeLoan && <p className="text-[11px] text-slate-500">
                            {rateRange(row.minInterestRate, row.maxInterestRate)}
                          </p>}
                        </td>
                        <td className="border-t border-slate-100 px-3 py-2.5">
                          <p className="text-xs font-semibold text-slate-800">{show(row.city)}</p>
                          <p className="text-[11px] text-slate-500">{show(row.state)}</p>
                        </td>
                        <td className="whitespace-nowrap border-t border-slate-100 px-3 py-2.5 text-xs text-slate-600">
                          {whenLabel(row.registeredAt)}
                        </td>
                        <td className="border-t border-slate-100 px-3 py-2.5">
                          <span
                            className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${statusClass(row.status)}`}
                          >
                            {statusLabel(row.status)}
                          </span>
                        </td>
                        {isSuperAdmin ? (
                          <td className="border-t border-slate-100 px-3 py-2.5 text-right">
                            <ProviderRowActions
                              row={row}
                              busy={statusBusyId === String(row.id)}
                              onView={(provider) =>
                                navigate(`${path}/${provider.id}`)
                              }
                              onActivate={(provider) => changeProviderActive(provider, true)}
                              onDeactivate={(provider) => changeProviderActive(provider, false)}
                              onRequestDelete={setDeleteTarget}
                            />
                          </td>
                        ) : null}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {!firstLoad && meta.total > 0 ? (
              <footer className="flex items-center justify-between gap-3 border-t border-slate-100 px-3 py-2.5 text-xs text-slate-500">
                <span className="min-w-0 truncate">
                  {meta.total} providers · page {currentPage} of {pages}
                  {query.isFetching ? " · Updating" : ""}
                </span>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold text-slate-700 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Prev
                  </button>
                  {pageWindow(currentPage, pages).map((number) => (
                    <button
                      key={number}
                      type="button"
                      onClick={() => setPage(number)}
                      className={`h-7 min-w-7 rounded-lg px-2 font-semibold tabular-nums ${
                        number === currentPage
                          ? "bg-[#0f3d2e] text-white"
                          : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {number}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={currentPage >= pages}
                    onClick={() => setPage((current) => current + 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold text-slate-700 disabled:opacity-40"
                  >
                    Next <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </footer>
            ) : null}
          </section>
        </>
      )}

      <SafeUserDeleteModal
        open={Boolean(deleteTarget)}
        user={
          deleteTarget
            ? {
                _id: deleteTarget.id,
                name: `${(isHomeLoan ? deleteTarget.fullName : deleteTarget.companyName) || "Provider"} from ${name}`,
                email: deleteTarget.email,
              }
            : null
        }
        loading={deleteLoading}
        onClose={() => {
          if (!deleteLoading) setDeleteTarget(null);
        }}
        onConfirm={confirmDeleteProvider}
      />

      <SafeUserDeleteModal
        open={purgeAllOpen}
        user={{
          _id: "purge-all-deleted-providers",
          name: `${deletedQuery.data?.total || 0} deleted ${name} provider records`,
        }}
        loading={purgingAll}
        onClose={() => {
          if (!purgingAll) setPurgeAllOpen(false);
        }}
        onConfirm={confirmPurgeAllDeleted}
      />
    </div>
  );
}
