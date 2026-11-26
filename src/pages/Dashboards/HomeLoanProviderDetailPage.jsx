import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Building2, X } from "lucide-react";
import { toast } from "sonner";
import {
  approveAdminServiceProviderDocument,
  getAdminServiceProvider,
  openAdminServiceProviderDocument,
} from "../../features/user/userService";
import { useAuthUserProfile } from "../../hooks/useAuthUser";

import { PROVIDER_DOCUMENT_APPROVAL_PERMISSIONS, SERVICE_PROVIDER_WORKSPACES } from "../../features/adminWorkspace/adminWorkspaceConfig";

const documentLabels = {
  pan: "PAN",
  gst: "GST",
  business_registration: "Business registration",
};

const fileHref = (value) => /^https?:\/\//i.test(value || "") ? value : "";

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

const rate = (value) => {
  if (value == null || value === "") return "—";
  return `${value}%`;
};

const websiteHref = (value) => {
  const text = String(value || "").trim();
  if (!text) return "";
  return /^https?:\/\//i.test(text) ? text : `https://${text}`;
};

const statusClass = (status) => {
  if (status === "submitted" || status === "approved") return "bg-emerald-50 text-emerald-800";
  if (status === "under_review") return "bg-amber-50 text-amber-800";
  if (status === "rejected") return "bg-rose-50 text-rose-700";
  return "bg-slate-100 text-slate-600";
};

const statusLabel = (status) => {
  if (status === "submitted") return "Registered";
  if (status === "under_review") return "In review";
  if (status === "approved") return "Approved";
  if (status === "rejected") return "Rejected";
  if (status === "draft") return "Draft";
  return String(status || "draft").replace(/_/g, " ");
};

function Field({ label, value, href }) {
  const text = show(value);
  return (
    <div className="min-w-0">
      <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="mt-0.5 break-words text-sm font-semibold text-slate-900">
        {href && text !== "—" ? (
          <a href={href} className="text-emerald-800 underline-offset-2 hover:underline" target="_blank" rel="noreferrer">
            {text}
          </a>
        ) : (
          text
        )}
      </dd>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <h2 className="text-sm font-bold text-slate-900">{title}</h2>
      <dl className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</dl>
    </section>
  );
}

function VerificationDocument({ file, canApprove, busy, onApprove, onOpen }) {
  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);
  const canOpen = Boolean(file.version);
  const label = documentLabels[file.kind];

  async function openDocument() {
    const tab = window.open("", "_blank");
    if (!tab) {
      toast.error("Allow pop-ups for the dashboard and try again.");
      return;
    }
    tab.opener = null;
    setOpening(true);
    try {
      const url = fileHref(await onOpen(file));
      if (!url) throw new Error("Document preview is unavailable.");
      if (!tab.closed) {
        tab.location.replace(url);
        setOpened(true);
      }
    } catch (error) {
      tab.close();
      toast.error(error?.response?.data?.message || "Unable to open this document.");
    } finally {
      setOpening(false);
    }
  }

  return (
    <div className="min-w-0">
      <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="mt-0.5 space-y-2">
        {canOpen ? (
          <button
            type="button"
            onClick={openDocument}
            disabled={opening}
            className="block break-words text-left text-sm font-semibold text-emerald-800 hover:underline disabled:opacity-50"
          >
            {opening ? "Opening…" : file.name || "Open document"}
          </button>
        ) : (
          <p className="text-sm text-slate-600">{file.uploaded ? "File unavailable" : "Pending upload"}</p>
        )}
        {file.approvedAt ? (
          <p className="text-xs text-emerald-800">
            <span className="rounded-md bg-emerald-50 px-2 py-1 font-semibold">Approved</span>
            <span className="ml-2">{whenLabel(file.approvedAt)}</span>
          </p>
        ) : canOpen && canApprove ? (
          <div className="space-y-1">
            <button
              type="button"
              aria-label={`Approve ${label}`}
              disabled={!opened || busy}
              onClick={() => onApprove(file)}
              className="rounded-lg border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? "Approving…" : "Approve"}
            </button>
            {!opened && <p className="text-xs text-slate-500">Open the document to review it first.</p>}
          </div>
        ) : file.uploaded && <p className="text-xs text-slate-500">Pending review</p>}
      </dd>
    </div>
  );
}

function LogoViewer({ src, name, onClose }) {
  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Bank logo"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
          <p className="min-w-0 truncate text-sm font-semibold text-slate-900">{name} logo</p>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close logo"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex min-h-[240px] items-center justify-center bg-slate-100 p-6">
          <img src={src} alt={`${name} logo`} className="max-h-[70vh] max-w-full object-contain" />
        </div>
      </div>
    </div>
  );
}

export default function HomeLoanProviderDetailPage({ service }) {
  const { id = "" } = useParams();
  const { name, path } = SERVICE_PROVIDER_WORKSPACES[service];
  const isHomeLoan = service === "home_loan";
  const queryClient = useQueryClient();
  const { user, roleName, permissions } = useAuthUserProfile();
  const role = String(roleName || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  const canApprove = !user?.readOnly && !user?.impersonation && (
    role === "admin" || role === "super_admin" || permissions.includes("*") ||
    PROVIDER_DOCUMENT_APPROVAL_PERMISSIONS.some((permission) => permissions.includes(permission))
  );
  const [logoOpen, setLogoOpen] = useState(false);

  const queryKey = ["service-provider", service, id];
  const query = useQuery({
    queryKey,
    enabled: Boolean(id),
    queryFn: async () => {
      const res = await getAdminServiceProvider(id, service);
      return res.data?.provider;
    },
    staleTime: 15_000,
  });

  const approval = useMutation({
    mutationFn: ({ kind, version }) => approveAdminServiceProviderDocument(id, service, kind, version),
    onSuccess: async ({ data }, { kind, version }) => {
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData(queryKey, (provider) => provider && ({
        ...provider,
        status: data?.applicationStatus || provider.status,
        verificationDocuments: provider.verificationDocuments?.map((file) =>
          file.kind === kind && file.version === version && data?.approvedAt
            ? { ...file, approvedAt: data.approvedAt }
            : file
        ),
      }));
      toast.success("Document approved");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey }),
        queryClient.invalidateQueries({ queryKey: ["service-providers", service] }),
      ]);
    },
    onError: async (error) => {
      toast.error(error?.response?.data?.message || "Unable to approve this document");
      if (error?.response?.status === 409) await queryClient.invalidateQueries({ queryKey });
    },
  });

  async function openDocument({ kind, version }) {
    try {
      const response = await openAdminServiceProviderDocument(id, service, kind, version);
      return response.data?.url;
    } catch (error) {
      if (error?.response?.status === 409) await queryClient.invalidateQueries({ queryKey });
      throw error;
    }
  }

  const provider = query.data;
  const providerName = isHomeLoan ? provider?.fullName : provider?.companyName;
  const documents = provider?.verificationDocuments || [];

  return (
    <div className="mx-auto w-full max-w-[900px] space-y-4">
      <Link
        to={path}
        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> {name} providers
      </Link>

      {query.isLoading ? (
        <div className="space-y-3" aria-hidden>
          <div className="h-28 animate-pulse rounded-xl bg-white" />
          <div className="h-36 animate-pulse rounded-xl bg-emerald-50/70" />
          <div className="h-36 animate-pulse rounded-xl bg-emerald-50/70" />
        </div>
      ) : query.isError || !provider ? (
        <section className="rounded-xl border border-slate-200 bg-white px-4 py-14 text-center">
          <p className="text-sm font-semibold text-rose-600">Could not open this provider</p>
          <button
            type="button"
            onClick={() => query.refetch()}
            className="mt-3 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
          >
            Retry
          </button>
        </section>
      ) : (
        <>
          <header className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex items-start gap-3">
              {provider.logoUrl ? (
                <button
                  type="button"
                  onClick={() => setLogoOpen(true)}
                  className="shrink-0 rounded-2xl border border-slate-100 bg-slate-50 p-1"
                  aria-label="View provider logo"
                >
                  <img
                    src={provider.logoUrl}
                    alt={`${provider.bankName || providerName} logo`}
                    className="h-11 w-11 rounded-xl object-contain"
                  />
                </button>
              ) : (
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <Building2 className="h-5 w-5" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate text-xl font-bold text-slate-900">{show(providerName)}</h1>
                  <span className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${statusClass(provider.status)}`}>
                    {statusLabel(provider.status)}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-600">{show(provider.phone)}</p>
                <p className="mt-0.5 break-all text-sm text-slate-600">{show(provider.email)}</p>
              </div>
            </div>
          </header>

          <Section title="Provider">
            <Field label="Phone" value={provider.phone} href={provider.phone ? `tel:${provider.phone}` : ""} />
            <Field label="Email" value={provider.email} href={provider.email ? `mailto:${provider.email}` : ""} />
            <Field label="Address" value={provider.address} />
            <Field label="City" value={provider.city} />
            <Field label="State" value={provider.state} />
            <Field label="PIN" value={provider.pincode} />
            <Field label="Registered" value={whenLabel(provider.registeredAt)} />
            <Field label="Updated" value={whenLabel(provider.updatedAt)} />
          </Section>

          {isHomeLoan ? <>
          <Section title="Bank">
            {provider.logoUrl ? (
              <div className="sm:col-span-2 lg:col-span-3">
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Logo</dt>
                <dd className="mt-1">
                  <button
                    type="button"
                    onClick={() => setLogoOpen(true)}
                    className="inline-flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left hover:border-emerald-300"
                  >
                    <img
                      src={provider.logoUrl}
                      alt={`${provider.bankName || provider.fullName} logo`}
                      className="h-16 w-16 rounded-lg bg-white object-contain"
                    />
                    <span className="text-xs font-semibold text-emerald-800">View logo</span>
                  </button>
                </dd>
              </div>
            ) : null}
            <Field label="Bank name" value={provider.bankName} />
            <Field label="Bank type" value={provider.bankType} />
            <Field label="Website" value={provider.website} href={websiteHref(provider.website)} />
            <Field label="Address" value={provider.bankAddress} />
            <Field label="City" value={provider.bankCity} />
            <Field label="State" value={provider.bankState} />
            <Field label="PIN" value={provider.bankPincode} />
          </Section>

          <Section title="Representative">
            <Field label="Name" value={provider.representativeName} />
            <Field label="Designation" value={provider.representativeDesignation} />
            <Field
              label="Official email"
              value={provider.representativeEmail}
              href={provider.representativeEmail ? `mailto:${provider.representativeEmail}` : ""}
            />
            <Field
              label="Official mobile"
              value={provider.representativePhone}
              href={provider.representativePhone ? `tel:${provider.representativePhone}` : ""}
            />
          </Section>

          <Section title="Loan product">
            <Field label="Minimum amount" value={rupee(provider.minAmount)} />
            <Field label="Maximum amount" value={rupee(provider.maxAmount)} />
            <Field label="Minimum interest" value={rate(provider.minInterestRate)} />
            <Field label="Maximum interest" value={rate(provider.maxInterestRate)} />
            <Field label="Tenure" value={provider.tenure} />
            <Field label="Processing fee" value={provider.processingFee} />
          </Section>
          </> : <>
            <Section title="Business details">
              <Field label="Year of establishment" value={provider.yearEstablished} />
              <Field label="Service locations" value={provider.serviceLocation} />
            </Section>
            <Section title="Project portfolio">
              {provider.portfolio?.length ? provider.portfolio.map((file, index) => (
                <Field key={`${file.url}-${index}`} label={`Project ${index + 1}`} value={file.name || "View project image"} href={fileHref(file.url)} />
              )) : <Field label="Images" value="No portfolio images uploaded" />}
            </Section>
          </>}
          {(!isHomeLoan || documents.some((file) => file.uploaded)) && (
            <Section title="Verification documents">
              {documents.map((file) => (
                <VerificationDocument
                  key={`${id}:${file.kind}:${file.version}`}
                  file={file}
                  canApprove={canApprove}
                  busy={approval.isPending && approval.variables?.kind === file.kind}
                  onApprove={approval.mutate}
                  onOpen={openDocument}
                />
              ))}
            </Section>
          )}
          {logoOpen && provider.logoUrl ? (
            <LogoViewer
              src={provider.logoUrl}
              name={provider.bankName || providerName || "Provider"}
              onClose={() => setLogoOpen(false)}
            />
          ) : null}
        </>
      )}
    </div>
  );
}
