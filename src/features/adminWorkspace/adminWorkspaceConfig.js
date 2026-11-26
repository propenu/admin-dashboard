import { HeartHandshake, UsersRound, FileText, Building2 } from "lucide-react";

export const SERVICE_PROVIDER_WORKSPACES = {
  home_loan: { name: "Home Loan", path: "/home-loans/providers" },
  construction: { name: "Construction", path: "/services/construction/providers" },
  interior: { name: "Interior Design", path: "/services/interior/providers" },
};

export const PROVIDER_VIEW_PERMISSIONS = ["user:view", "dashboard:view", "team:view"];
export const PROVIDER_DOCUMENT_APPROVAL_PERMISSIONS = ["kyc:approve", "kyc:verify"];
export const PROVIDER_VIEW_ROLES = [
  "customer_care",
  "customer_care_executive",
  "customer_care_executives",
  "customer_support_head",
  "customer_support_team_lead",
];

/** Product workspaces shown in the top nav (bank-style tabs). */
export const ADMIN_WORKSPACES = [
  {
    id: "main",
    label: "Properties",
    shortLabel: "Props",
    homePath: "/",
    pathPrefixes: [],
  },
  {
    id: "home_loans",
    label: "Home Loans",
    shortLabel: "Loans",
    homePath: SERVICE_PROVIDER_WORKSPACES.home_loan.path,
    pathPrefixes: ["/home-loans"],
  },
  {
    id: "construction",
    label: "Construction",
    shortLabel: "Build",
    homePath: SERVICE_PROVIDER_WORKSPACES.construction.path,
    pathPrefixes: ["/services/construction"],
  },
  {
    id: "interior",
    label: "Interior Design",
    shortLabel: "Interior",
    homePath: SERVICE_PROVIDER_WORKSPACES.interior.path,
    pathPrefixes: ["/services/interior"],
  },
  {
    id: "home_care",
    label: "Home Care",
    shortLabel: "Care",
    homePath: "/services/home-care",
    pathPrefixes: ["/services/home-care"],
    comingSoon: true,
  },
];

export const WORKSPACE_STORAGE_KEY = "propenu:admin-workspace";

/**
 * Routes that belong to every workspace (profile chip, etc.).
 * /dashboard/users keeps the Home Loans tab active when opening an existing applicant profile.
 */
export const SHARED_WORKSPACE_PATHS = [
  "/profile",
  "/settings",
  "/signin",
  "/signup",
  "/dashboard/users",
];

const cleanPath = (path = "") => String(path).split("?")[0];

export const getWorkspaceById = (id) =>
  ADMIN_WORKSPACES.find((item) => item.id === id) || ADMIN_WORKSPACES[0];

export const pathMatchesPrefixes = (path, prefixes = []) => {
  const pathname = cleanPath(path);
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
};

export const isSharedWorkspacePath = (pathname) => {
  const path = cleanPath(pathname);
  return SHARED_WORKSPACE_PATHS.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
};

/** Resolve workspace from URL. Shared pages return null (keep last selection). */
export const resolveWorkspaceFromPath = (pathname) => {
  const path = cleanPath(pathname);
  if (isSharedWorkspacePath(path)) return null;

  for (const workspace of ADMIN_WORKSPACES) {
    if (workspace.id === "main") continue;
    if (pathMatchesPrefixes(path, workspace.pathPrefixes)) return workspace.id;
  }
  return "main";
};

export const isServiceOnlyPath = (path) => {
  const pathname = cleanPath(path);
  return ADMIN_WORKSPACES.some(
    (workspace) =>
      workspace.id !== "main" && pathMatchesPrefixes(pathname, workspace.pathPrefixes),
  );
};

/** Strip service-only leaves from Main Admin sidebar (keeps all existing menus). */
export const filterMainWorkspaceMenu = (items = []) =>
  items
    .map((item) => {
      if (Array.isArray(item.children) && item.children.length) {
        const children = filterMainWorkspaceMenu(item.children);
        if (!children.length && !item.path && !item.action) return null;
        return { ...item, children };
      }
      if (item.path && isServiceOnlyPath(item.path)) return null;
      return item;
    })
    .filter(Boolean);

const serviceLeaf = (path, label, Icon) => ({
  path,
  label,
  icon: Icon,
});

/** Dedicated sidebars for service workspaces — does not rewrite Main menus. */
export const getServiceWorkspaceMenu = (workspaceId) => {
  if (workspaceId === "home_loans") {
    // Loan-scoped routes only — keeps the top tab on Home Loans.
    return [
      serviceLeaf(SERVICE_PROVIDER_WORKSPACES.home_loan.path, "Service Providers", Building2),
      serviceLeaf("/home-loans", "Applications", FileText),
      serviceLeaf("/home-loans/users", "Home Loan Users", UsersRound),
    ];
  }
  if (workspaceId === "construction" || workspaceId === "interior") {
    return [serviceLeaf(SERVICE_PROVIDER_WORKSPACES[workspaceId].path, "Service Providers", Building2)];
  }
  if (workspaceId === "home_care") {
    return [serviceLeaf("/services/home-care", "Dashboard", HeartHandshake)];
  }
  return [];
};

export const buildWorkspaceMenu = (rawMenuItems, workspaceId) => {
  if (!workspaceId || workspaceId === "main") {
    return filterMainWorkspaceMenu(rawMenuItems);
  }
  return getServiceWorkspaceMenu(workspaceId);
};

/**
 * Who sees which tabs.
 * - Main: everyone
 * - Provider workspaces: same access as their provider list routes
 * - Home Care: super_admin / admin only
 */
export const getVisibleWorkspaces = (user) => {
  const role = String(user?.roleName || user?.role || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  const permissions = new Set(
    (Array.isArray(user?.permissions) ? user.permissions : []).map((p) =>
      String(p).trim().toLowerCase(),
    ),
  );
  const isElevated = role === "super_admin" || role === "admin";
  const canViewProviders =
    isElevated ||
    permissions.has("*") ||
    PROVIDER_VIEW_PERMISSIONS.some((permission) => permissions.has(permission)) ||
    PROVIDER_VIEW_ROLES.includes(role);

  return ADMIN_WORKSPACES.filter((workspace) => {
    if (workspace.id === "main") return true;
    if (["home_loans", "interior", "construction"].includes(workspace.id)) return canViewProviders;
    if (workspace.comingSoon) return isElevated;
    return false;
  });
};
