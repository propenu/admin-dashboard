// src/components/common/Sidebar.jsx  (also works as Siderbar.jsx)  
import { useState, useEffect, useLayoutEffect, useRef, useCallback, lazy, Suspense } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthUserProfile, USER_DETAILS_QUERY_KEY } from "../../hooks/useAuthUser";

import DashboardIcon           from "../../assets/dashboard/dashboard.svg";
import PropertiesIcon          from "../../assets/dashboard/Properties.svg";
import PropertyProgressIcon    from "../../assets/dashboard/property_progress.svg";
import FeaturedProjetsIcon     from "../../assets/dashboard/prime_projects.svg";
import HighlightedProjectsIcon from "../../assets/dashboard/top_selling.svg";
import UserIcon                from "../../assets/dashboard/user.svg";
import AllUsersIcon            from "../../assets/dashboard/all_user.svg";
import TeamManagementIcon      from "../../assets/dashboard/team_management.svg";
import SalesManagerIcon        from "../../assets/dashboard/sales_manager.svg";
import SalesAgentIcon          from "../../assets/dashboard/sales_agent.svg";
import BuilderIcon             from "../../assets/dashboard/builder.svg";
import AgentIcon               from "../../assets/dashboard/agent.svg";
import AccountsIcon            from "../../assets/dashboard/accounts.svg";
import CreateCredentialsIcon   from "../../assets/dashboard/create_credentials.svg";
import SubcriptinIcon          from "../../assets/dashboard/subscription.svg";
import PostPropertyIcon        from "../../assets/dashboard/post_property.svg";
import PropertyViewIcon        from "../../assets/dashboard/property_view.svg";
import OwnerIcon               from "../../assets/dashboard/owner.svg";
import PostProprtSellerIcon    from "../../assets/dashboard/users_Buyers.svg";
import LocationsIcon           from "../../assets/dashboard/location.svg";
import AccountsSummaryIcon     from "../../assets/dashboard/account.svg";
import PaymentsListIcon        from "../../assets/dashboard/payment_list.svg";
import ActiveSubcriptionsIcon  from "../../assets/dashboard/active_subscription.svg";
import SubcriptionHistoryIcon  from "../../assets/dashboard/subscription_history.svg";
import RevenueByPlanIcon       from "../../assets/dashboard/revenue_by_plan.svg";
import mailnotifications       from "../../assets/mailnotifications.svg";
import normal                  from "../../assets/normal.svg";
import prime                   from "../../assets/prime.svg";
import postpropertyownerrent   from "../../assets/postpropertyownerrent.svg";
import propertyviewrent        from "../../assets/propertyviewrent.svg";
import pushnotification        from "../../assets/pushnotification.svg";
import sponsored               from "../../assets/sponsored.svg";
import whatsappnotifications   from "../../assets/whatsappnotifications.svg";
import aumattionnotifications  from "../../assets/automationsnotifications.svg";
import {
  UserCircle,
  ChevronDown,
  ChevronRight,
  Ticket,
  Newspaper,
  Bell,
  Landmark,
  Briefcase,
  CalendarDays,
  Shield,
  ClipboardList,
  FileText,
  KeyRound,
  UsersRound,
  Activity,
  PanelTop,
  LayoutGrid,
  Hammer,
  Paintbrush,
  HeartHandshake,
  FolderOpen,
} from "lucide-react";
import {
  accountTodayHref,
  followUpTodayHref,
  inventoryOnboardingCount,
  inventoryTodayHref,
  requestSidebarPathAck,
  SIDEBAR_ACCOUNT_PATHS,
} from "../../utils/sidebarActivity";
import { useAdminWorkspace } from "../../features/adminWorkspace/AdminWorkspaceContext";
import {
  buildWorkspaceMenu,
  getServiceWorkspaceMenu,
  getWorkspaceById,
} from "../../features/adminWorkspace/adminWorkspaceConfig";
import {
  filterMainDeskMenu,
  getInventorySidebarItems,
  isInventoryLinkActive,
} from "../../features/inventoryKind/inventoryKindConfig";
import { isOperationsPath } from "../../features/operations/operationsNavConfig";

const CreateUserModal = lazy(() => import("./CreateUserModal"));
const AssignReportsTo = lazy(() => import("./AssignReportsTo"));
const TransferCredentials = lazy(() => import("./TransferCredentials"));
/* ─────────────────────────────────────────────────────────────────────
   SIZE TOKENS  — change these one place to rescale entire sidebar
───────────────────────────────────────────────────────────────────── */
const S = {
  /* sidebar widths */
  expandedW:  "208px",   // was 240px
  collapsedW: "56px",    // was 68px

  /* icon sizes */
  iconBox:    "w-6 h-6", // wrapper  (was w-7 h-7)
  iconMd:     "w-[16px] h-[16px]", // normal icon (was 17px)
  iconSm:     "w-[12px] h-[12px]", // child icon  (was 14px)

  /* top-level leaf / parent row */
  rowPy:      "py-[4px]",   // was py-2
  rowPx:      "px-1.5",     // was px-2
  rowRadius:  "rounded-md", // was rounded-lg
  rowGap:     "gap-1.5",    // was gap-2 / gap-2.5
  rowText:    "text-[11.5px]", // was text-[13px]
  rowFont:    "font-semibold",

  /* child row (2nd level) */
  childPy:    "py-[4px]",   // was py-[7px]
  childPx:    "px-2",       // was px-2.5
  childRadius:"rounded-md",
  childText:  "text-[11px]",// was text-[12px]
  childFont:  "font-medium",
  childML:    "ml-6",       // was ml-7
  childW:     "w-[calc(100%-24px)]", // was calc(100%-28px)

  /* sub-child row (3rd level) */
  subPy:      "py-[4px]",
  subPx:      "px-2",
  subRadius:  "rounded-md",
  subText:    "text-[10.5px]",
  subFont:    "font-medium",
  subML:      "ml-5",       // was ml-7
  subW:       "w-[calc(100%-20px)]",

  /* guide tree lines */
  guideML:    "ml-3",       // was ml-3.5
  guideLeft:  "left-[12px]",// was left-[14px]
  horizLeft:  "left-[12px]",
  horizW:     "w-2.5",      // was w-3

  /* sub-children container */
  subGuideML:  "ml-5",
  subGuideLeft:"left-[12px]",

  /* chevron */
  chevronSize: 12,   // was 14 / 13

  /* footer */
  footerP:    "p-2.5", // was p-3
  avatarSize: "w-8 h-8", // was w-9 h-9
  avatarIcon: "w-4 h-4", // was w-5 h-5

  /* nav container — keep horizontal pad equal so icons stay in one column open/closed */
  navPy:  "py-2",
  navPx:  "px-2",
  space:  "space-y-[1px]",
};

const menuContainsPath = (items = [], path) =>
  items.some(
    (item) =>
      item &&
      (String(item.path || "").split("?")[0] === path ||
        (Array.isArray(item.children) && menuContainsPath(item.children, path))),
  );

const SERVICE_ICONS = {
  home_loans: Landmark,
  construction: Hammer,
  interior: Paintbrush,
  home_care: HeartHandshake,
};

const LEAF_HIERARCHY_ROLES = new Set([
  "customer_care",
  "customer_care_executive",
  "customer_care_executives",
  "relationship_manager",
  "relationship_managers",
  "sales_agent",
  "sales_executive",
  "sales_executives",
  "technical_support_team",
  "content_team",
  "creative_team",
  "performance_marketing",
  "social_media",
  "accounts",
  "accounts_finance",
  "legal_compliance",
  "hr_administration",
]);

const normalizeSidebarRoleName = (value = "") =>
  String(value)
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

const SIDEBAR_ROLE_ALIASES = {
  team_lead: "customer_support_team_lead",
  team_leads: "customer_support_team_lead",
  customer_support_team_leads: "customer_support_team_lead",
  customer_care_executives: "customer_care_executive",
  relationship_managers: "relationship_manager",
  sales_executives: "sales_executive",
  bd_head: "business_development_head",
  bdh: "business_development_head",
  business_dev_head: "business_development_head",
};

/** Roles that always get Field Meetings in the sidebar. */
const FIELD_MEETINGS_SIDEBAR_ROLES = new Set([
  "sales_executive",
  "sales_agent",
  "sales_manager",
  "business_development_manager",
  "regional_manager",
  "business_development_head",
  "operations_head",
]);

/* ─── Animated collapse ─────────────────────────────────────────────── */
const CollapsePanel = ({ open, children }) => {
  const ref = useRef(null);
  const [height, setHeight] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    if (open) {
      setHeight(ref.current.scrollHeight);
      const t = setTimeout(() => setHeight("auto"), 230);
      return () => clearTimeout(t);
    } else {
      setHeight(ref.current.scrollHeight);
      requestAnimationFrame(() => requestAnimationFrame(() => setHeight(0)));
    }
  }, [open]);
  return (
    <div
      ref={ref}
      style={{ height: open ? height : 0 }}
      className="overflow-hidden transition-[height] duration-[220ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
    >
      {children}
    </div>
  );
};

/* ─── Page name card (sidebar closed / icons-only only) ─────────────── */
const COLLAPSED_RAIL_PX = 56;

const SidebarLabelCard = ({ tip }) => {
  if (!tip?.label || typeof document === "undefined") return null;

  return createPortal(
    <div
      aria-hidden
      className="pointer-events-none fixed z-[10050] hidden select-none lg:block"
      style={{
        top: tip.top,
        left: tip.left,
        transform: "translateY(-50%)",
      }}
    >
      <div className="relative whitespace-nowrap rounded-md border border-emerald-200 bg-white px-2 py-0.5 text-[11px] font-semibold leading-tight tracking-wide text-emerald-700 shadow-[0_1px_4px_rgba(39,174,96,0.12)]">
        <span
          aria-hidden
          className="absolute top-1/2 -translate-y-1/2 border-[3px] border-transparent"
          style={{
            right: "100%",
            borderRightColor: "#ffffff",
            filter: "drop-shadow(-1px 0 0 #bbf7d0)",
          }}
        />
        {tip.label}
      </div>
    </div>,
    document.body,
  );
};

/** Deepest matching menu label for the current route. */
const findActiveMenuLabel = (items, isActiveRoute, hasActiveDescendant) => {
  if (!Array.isArray(items)) return null;
  for (const item of items) {
    if (item?.children?.length) {
      const nested = findActiveMenuLabel(
        item.children,
        isActiveRoute,
        hasActiveDescendant,
      );
      if (nested) return nested;
      if (hasActiveDescendant(item) && item.label) return item.label;
      continue;
    }
    if (item?.path && isActiveRoute(item.path) && item.label) return item.label;
  }
  return null;
};

/* ─── Nav icon wrapper (SVG url string or Lucide/React component) ────── */
// Icon color always follows the row state class (.sb-item / .sb-open / .sb-card / .sb-pick).
const NavIcon = ({ src, size = "md" }) => {
  const dim = size === "sm" ? S.iconSm : S.iconMd;
  // Vite SVG imports are strings; Lucide icons are forwardRef objects/functions.
  const isComponent = Boolean(src) && typeof src !== "string";

  if (isComponent) {
    const Icon = src;
    const px = size === "sm" ? 12 : 16;
    return (
      <span className={`inline-flex ${S.iconBox} shrink-0 items-center justify-center`}>
        <Icon
          className={dim}
          width={px}
          height={px}
          color="currentColor"
          stroke="currentColor"
          strokeWidth={2.1}
          aria-hidden
        />
      </span>
    );
  }

  return (
    <span className={`inline-flex ${S.iconBox} shrink-0 items-center justify-center`}>
      <img src={src} alt="" className={`sb-ico ${dim} object-contain`} draggable={false} />
    </span>
  );
};

/* ─── Tree connector (├ / └) ────────────────────────────────────────── */
// Drawn per row so the trunk always ends on the last item's branch,
// even when a middle or last item has its own sub-list open.
const TREE_BRANCH_Y = 17; // vertical center of a 34px child row
const TreeLines = ({ left, width, first, last }) => {
  const top = first ? -2 : -1;
  return (
    <>
      <span
        aria-hidden
        className={`sb-tree-v pointer-events-none absolute ${left}`}
        style={last ? { top, height: TREE_BRANCH_Y + 1 - top } : { top, bottom: 0 }}
      />
      <span
        aria-hidden
        className={`sb-tree-h pointer-events-none absolute ${left} ${width}`}
        style={{ top: TREE_BRANCH_Y }}
      />
    </>
  );
};

/* ─── Sub-children (3rd level) ──────────────────────────────────────── */
const SubChildren = ({ items, navigate, isActiveRoute }) => (
  <div className={`relative ${S.subGuideML} mt-0.5 pb-0.5 space-y-[1px]`}>
    {items.map((sub, idx) => {
      const active = isActiveRoute(sub.path);
      return (
        <div key={sub.path} className="relative">
          <TreeLines left={S.subGuideLeft} width="w-2.5" first={idx === 0} last={idx === items.length - 1} />
          <button
            onClick={() => navigate(sub.path)}
            className={`sb-item relative ${S.subML} ${S.subW} flex items-center gap-1.5 ${S.subPx} ${S.subPy} ${S.subRadius} ${S.subText} ${S.subFont} ${active ? "sb-pick" : ""}`}
          >
            <NavIcon src={sub.icon} size="sm" />
            <span className="truncate">{sub.label}</span>
          </button>
        </div>
      );
    })}
  </div>
);

/* ══════════════════════════════════════════════════════════════════════
   MAIN SIDEBAR
══════════════════════════════════════════════════════════════════════ */
export default function Sidebar({
  expanded,
  isMobileOpen,
  closeMobile,
  onHoverStart,
  onHoverEnd,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { user, isPending: userPending } = useAuthUserProfile();
  const { workspaceId, visibleWorkspaces, setWorkspace } = useAdminWorkspace();
  const [showCreateModal,         setShowCreateModal]         = useState(false);
  const [showAssignAgentModal,    setShowAssignAgentModal]    = useState(false);
  const [showTransferCredentials, setShowTransferCredentials] = useState(false);
  const [openMenus, setOpenMenus] = useState({ dashboard: true });

  useEffect(() => {
    const onTransfer = () => setShowTransferCredentials(true);
    const onAssign = () => setShowAssignAgentModal(true);
    window.addEventListener("propenu:open-transfer-credentials", onTransfer);
    window.addEventListener("propenu:open-assign-reports", onAssign);
    return () => {
      window.removeEventListener("propenu:open-transfer-credentials", onTransfer);
      window.removeEventListener("propenu:open-assign-reports", onAssign);
    };
  }, []);
  const [labelCard, setLabelCard] = useState(null);
  const asideRef = useRef(null);
  const activeIconRef = useRef(null);
  const [liveCounts, setLiveCounts] = useState(() => {
    try {
      const stored = JSON.parse(window.localStorage.getItem("propenu:sidebar-counts") || "{}");
      // Don't flash stale counts — wait until hook marks ready after user-scoped fetch
      return stored?.ready ? stored : {};
    }
    catch { return {}; }
  });

  const isActiveRoute = (path) => {
    if (!path) return false;
    // Sidebar Projects / Properties stay selected under any ?category / ?promotion filter.
    if (String(path).includes("?")) {
    // Sidebar Projects / Properties stay selected under any ?category / ?promotion filter.
    if (String(path).includes("?")) {
      const inventoryMatch = isInventoryLinkActive(path, location.pathname, location.search);
      if (inventoryMatch !== null) return inventoryMatch;
    }
    }
    const pathname = String(path).split("?")[0];
    if (location.pathname === pathname) return true;
    // /home-loans has sibling routes (/home-loans/users, /leads) — exact match only
    if (pathname === "/home-loans") return false;
    // Nested screens under the same sidebar entry (e.g. /projects/...)
    if (pathname !== "/" && location.pathname.startsWith(`${pathname}/`)) return true;
    return false;
  };
  // Service workspace entries (Services → Home Loans, …) are active for the whole workspace,
  // not just their home route (e.g. /home-loans/users keeps Home Loans selected).
  const isItemSelf = (item) => {
    if (item?.workspaceId) return !item.children && workspaceId === item.workspaceId;
    return Boolean(item?.path) && isActiveRoute(item.path);
  };
  const hasActiveDescendant = (item) => {
    if (!item?.children) return false;
    return item.children.some((c) => isItemSelf(c) || hasActiveDescendant(c));
  };
  const toggleMenu = (key) => setOpenMenus((p) => ({ ...p, [key]: !p[key] }));

  useEffect(() => {
    const refreshUser = () => {
      queryClient.invalidateQueries({ queryKey: USER_DETAILS_QUERY_KEY });
    };
    window.addEventListener("propenu:permissions-updated", refreshUser);
    return () => {
      window.removeEventListener("propenu:permissions-updated", refreshUser);
    };
  }, [queryClient]);

  useEffect(() => {
    const updateCounts = (event) => setLiveCounts(event.detail || {});
    window.addEventListener("propenu:sidebar-counts", updateCounts);
    return () => window.removeEventListener("propenu:sidebar-counts", updateCounts);
  }, []);

  useEffect(() => {
    if (!user) return;
    const autoOpen = {};
    const walk = (items) => items.forEach((item) => {
      if (hasActiveDescendant(item) && item.key) autoOpen[item.key] = true;
      if (item.children) walk(item.children);
    });
    walk(user.roleName === "super_admin" ? getMenuByRole("super_admin") : getPermissionMenu(user.permissions || []));
    walk(
      getInventorySidebarItems({
        projects: true,
        properties: true,
        leads: true,
        locations: true,
      }),
    );
    if (workspaceId && workspaceId !== "main") {
      autoOpen.services = true;
      autoOpen[`service-${workspaceId}`] = true;
    }
    setOpenMenus((p) => ({ ...p, ...autoOpen }));
  }, [location.pathname, location.search, user, workspaceId]);

  const closeMobileIfNeeded = () => {
    if (isMobileOpen) closeMobile?.();
  };

  const handleChildClick = (child) => {
    if (child.workspaceId) {
      const homePath = String(getWorkspaceById(child.workspaceId).homePath || "").split("?")[0];
      const onHome = workspaceId === child.workspaceId && location.pathname === homePath;
      if (child.children && onHome) {
        toggleMenu(child.key);
        return;
      }
      if (child.children) setOpenMenus((p) => ({ ...p, [child.key]: true }));
      setWorkspace(child.workspaceId);
      if (!child.children) closeMobileIfNeeded();
    } else if (child.action === "openCreateUserModal") {
      setShowCreateModal(true);
      closeMobileIfNeeded();
    } else if (child.action === "openTranforCredentialsModal") {
      setShowTransferCredentials(true);
      closeMobileIfNeeded();
    } else if (child.action === "openAssignAgentModal") {
      setShowAssignAgentModal(true);
      closeMobileIfNeeded();
    } else if (child.children) {
      toggleMenu(child.key);
    } else {
      navigateMenuPath(child.path);
    }
  };

  const getPermissionMenu = (permissions = []) => {
    const allowed = new Set(
      (Array.isArray(permissions) ? permissions : [])
        .map((permission) => String(permission).trim().toLowerCase()),
    );
    const rawRoleName = normalizeSidebarRoleName(user?.roleName || user?.roleLabel || user?.role || "");
    const currentRoleName = SIDEBAR_ROLE_ALIASES[rawRoleName] || rawRoleName;
    const isLeafHierarchyRole = LEAF_HIERARCHY_ROLES.has(currentRoleName);
    const isCustomerSupportHead = currentRoleName === "customer_support_head";
    const isSalesExecutive =
      currentRoleName === "sales_executive" || currentRoleName === "sales_agent";
    const isFieldMeetingsRole = FIELD_MEETINGS_SIDEBAR_ROLES.has(currentRoleName);
    const canView = (module) => allowed.has(`${module}:view`);
    const propertyAccess = canView("residential") || canView("commercial") || canView("land") || canView("agricultural");
    const canOpenTeamDirectory =
      !isLeafHierarchyRole && (canView("team") || canView("user"));
    const canOpenTeamManagement = !isLeafHierarchyRole && canView("team");

    // CSH: Operations = Team Directory + Team Management + transfer/assign tools
    // (no Sales Managers / Sales Executives / RM list pages).
    const operationsChildren = isCustomerSupportHead
      ? [
          canOpenTeamDirectory && {
            path: "/propenu-team-members",
            label: "Team Directory",
            icon: AllUsersIcon,
          },
          canOpenTeamManagement && {
            path: "/dashboard/team-management",
            label: "Team Management",
            icon: TeamManagementIcon,
          },
          allowed.has("user:update") && {
            label: "Transfer Credentials",
            icon: CreateCredentialsIcon,
            key: "transfer-credentials",
            action: "openTranforCredentialsModal",
          },
          allowed.has("team:assign_manager") && {
            label: "Assign Reports To",
            icon: AgentIcon,
            key: "assign-agent",
            action: "openAssignAgentModal",
          },
        ].filter(Boolean)
      : [
          !isLeafHierarchyRole &&
            allowed.has("user:update") && {
              label: "Transfer Credentials",
              icon: CreateCredentialsIcon,
              key: "transfer-credentials",
              action: "openTranforCredentialsModal",
            },
          !isLeafHierarchyRole &&
            allowed.has("team:assign_manager") && {
              label: "Assign Reports To",
              icon: AgentIcon,
              key: "assign-agent",
              action: "openAssignAgentModal",
            },
        ].filter(Boolean);
    const canUsersActivity =
      canView("lead") || canView("user") || canView("builder") || canView("agent");
    const userChildren = [
      canView("user") && { path: "/users", label: "All Users", icon: AllUsersIcon },
      canUsersActivity && {
        path: "/all-users-activity",
        label: "All Users Activity",
        icon: Activity,
      },
      canUsersActivity && {
        path: "/lead-capture",
        label: "User Journey",
        icon: SalesManagerIcon,
      },
    ].filter(Boolean);
    const accessControlChildren = [
      allowed.has("role:create") && { path: "/access-control/roles/new", label: "Create Role & Access", icon: Shield },
      allowed.has("user:create") && { path: "/access-control/credentials/new", label: "Create Credentials", icon: KeyRound },
      (allowed.has("role:view") || allowed.has("role:update_permissions")) && { path: "/access-control/users", label: "Role Permissions", icon: FileText },
    ].filter(Boolean);

    // Subscriptions module ON → full tree (same as Super Admin), not a single link.
    const showSubscriptionsTree = canView("subscription") || canView("plan");
    const subscriptionsChildren = showSubscriptionsTree
      ? [
          { path: "/builder-plans", label: "Builder Plans", icon: BuilderIcon },
          { path: "/agent-payments", label: "Agent", icon: AgentIcon },
          {
            label: "Post Property",
            key: "permission-post-property",
            icon: PostPropertyIcon,
            children: [
              {
                path: "/owner-sell-property",
                label: "Owner-Sell",
                icon: OwnerIcon,
              },
              {
                path: "/owner-rent-property",
                label: "Owner-Rent",
                icon: postpropertyownerrent,
              },
            ],
          },
          {
            label: "Property View",
            key: "permission-property-view",
            icon: PropertyViewIcon,
            children: [
              {
                path: "/owner-buy-view",
                label: "Owner-Buy",
                icon: PostProprtSellerIcon,
              },
              {
                path: "/owner-rent-view",
                label: "Owner-Rent",
                icon: propertyviewrent,
              },
            ],
          },
        ]
      : [];

    // Accounts: each child follows its own payment / subscription permission.
    const accountsChildren = [
      canView("payment") && {
        path: "/accounts-summary",
        label: "Accounts Summary",
        icon: AccountsSummaryIcon,
      },
      canView("payment") && {
        path: "/payments-list",
        label: "Payments List",
        icon: PaymentsListIcon,
      },
      canView("subscription") && {
        path: "/active-subscriptions",
        label: "Active Subscriptions",
        icon: ActiveSubcriptionsIcon,
      },
      allowed.has("subscription:view_history") && {
        path: "/subscription-history",
        label: "Subscription History",
        icon: SubcriptionHistoryIcon,
      },
      (canView("payment") || allowed.has("payment:view_reports")) && {
        path: "/Revenue-by-plan",
        label: "Revenue By Plan",
        icon: RevenueByPlanIcon,
      },
    ].filter(Boolean);

    const notificationChildren = [
      canView("notification") && {
        path: "/push-notifications",
        label: "Push Notifications",
        icon: pushnotification,
      },
      canView("whatsapp_campaign") && {
        path: "/whatsapp-notifications?section=inbox",
        label: "WhatsApp Notifications",
        icon: whatsappnotifications,
      },
      canView("email_campaign") && {
        path: "/email-notifications",
        label: "Email Notifications",
        icon: mailnotifications,
      },
    ].filter(Boolean);

    const contentChildren = [
      canView("blog") && { path: "/blogs", label: "Blogs", icon: Newspaper },
      canView("site_banner") && { path: "/site-banner", label: "Banner", icon: PanelTop },
      canView("data_library") && { path: "/data-library", label: "Data Library", icon: FolderOpen },
    ].filter(Boolean);

    return [
      canView("dashboard") && { path: "/", label: "Dashboard", icon: DashboardIcon },
      isSalesExecutive &&
        canView("dashboard") && {
          path: "/sales-executives/work/me",
          label: "My workspace",
          icon: Briefcase,
        },
      // Field-meeting roles always see this entry (no dedicated field_meetings permission yet).
      isFieldMeetingsRole && {
        path: "/field-meetings",
        label: "Field Meetings",
        icon: CalendarDays,
      },
      (canView("user") || canView("dashboard") || canView("team")) && {
        path: "/follow-up-tracking",
        label: "Client Progress Queue",
        icon: ClipboardList,
      },
      (canView("user") ||
        canView("dashboard") ||
        currentRoleName.includes("customer_care") ||
        currentRoleName.includes("support")) && {
        path: "/home-loans",
        label: "Home Loans",
        icon: Landmark,
      },
      allowed.has("dashboard:view_reports") && {
        path: "/operations/reports",
        label: "Reports",
        icon: RevenueByPlanIcon,
      },
      canView("project") && { path: "/projects", label: "Projects", icon: FeaturedProjetsIcon },
      propertyAccess && { path: "/properties", label: "Properties", icon: PropertiesIcon },
      canView("lead") && { path: "/leads", label: "Leads", icon: UsersRound },
      (canView("project") || propertyAccess) && {
        path: "/property-progress",
        label: "Property Progress",
        icon: PropertyProgressIcon,
      },
      canView("location") && { path: "/locations", label: "Locations", icon: LocationsIcon },
      canView("ticket") && { path: "/tickets", label: "Tickets", icon: Ticket },
      // Ops tools open from horizontal strip — sidebar only keeps one Operations entry.
      (operationsChildren.length || accessControlChildren.length) && {
        path:
          accessControlChildren.find((c) => c.path)?.path ||
          operationsChildren.find((c) => c.path)?.path ||
          "/propenu-team-members",
        label: "Operations",
        icon: Briefcase,
      },
      userChildren.length && {
        label: "Users",
        icon: UserIcon,
        key: "permission-users",
        children: userChildren,
      },
      subscriptionsChildren.length && {
        label: "Subscriptions",
        icon: SubcriptinIcon,
        key: "permission-subscriptions",
        children: subscriptionsChildren,
      },
      accountsChildren.length && {
        label: "Accounts",
        icon: AccountsIcon,
        key: "permission-accounts",
        children: accountsChildren,
      },
      notificationChildren.length && {
        label: "Notifications",
        icon: Bell,
        key: "permission-notifications",
        children: notificationChildren,
      },
      contentChildren.length && {
        label: "Content",
        icon: Newspaper,
        key: "permission-content",
        children: contentChildren,
      },
    ].filter(Boolean);
  };

  /* ── Menu definitions ─────────────────────────────────────────────── */
  const getMenuByRole = (role) =>
    ({
      super_admin: [
        {
          label: "Dashboard",
          icon: DashboardIcon,
          key: "dashboard",
          children: [
            { path: "/", label: "Overview", icon: DashboardIcon },
            { path: "/projects", label: "Projects", icon: FeaturedProjetsIcon },
            { path: "/properties", label: "Properties", icon: PropertiesIcon },
            { path: "/leads", label: "Lead Management", icon: UsersRound },
            {
              path: "/property-progress",
              label: "Property Progress",
              icon: PropertyProgressIcon,
            },
            { path: "/tickets", label: "Tickets", icon: Ticket },
            { path: "/locations", label: "Locations", icon: LocationsIcon },
          ],
        },
        { path: "/home-loans", label: "Home Loans", icon: Landmark },

        // Children live in the horizontal Operations strip (no sidebar scroll list).
        {
          path: "/access-control/roles/new",
          label: "Operations",
          icon: Briefcase,
        },

        {
          label: "Users",
          icon: UserIcon,
          key: "Users",
          children: [
            { path: "/users", label: "All Users", icon: AllUsersIcon },
            { path: "/all-users-activity", label: "All Users Activity", icon: Activity },
            { path: "/lead-capture", label: "User Journey", icon: SalesManagerIcon },
          ],
        },

        {
          label: "Subscriptions",
          icon: SubcriptinIcon,
          key: "subscriptions",
          children: [
            { path: "/builder-plans", label: "Builder Plans", icon: BuilderIcon },
            { path: "/agent-payments", label: "Agent", icon: AgentIcon },
            {
              label: "Post Property",
              key: "post-property",
              icon: PostPropertyIcon,
              children: [
                {
                  path: "/owner-sell-property",
                  label: "Owner-Sell",
                  icon: OwnerIcon,
                },
                {
                  path: "/owner-rent-property",
                  label: "Owner-Rent",
                  icon: postpropertyownerrent,
                },
              ],
            },
            {
              label: "Property View",
              key: "property-view",
              icon: PropertyViewIcon,
              children: [
                {
                  path: "/owner-buy-view",
                  label: "Owner-Buy",
                  icon: PostProprtSellerIcon,
                },
                {
                  path: "/owner-rent-view",
                  label: "Owner-Rent",
                  icon: propertyviewrent,
                },
              ],
            },
          ],
        },
        {
          label: "Accounts",
          icon: AccountsIcon,
          key: "accounts",
          children: [
            {
              path: "/accounts-summary",
              label: "Accounts Summary",
              icon: AccountsSummaryIcon,
            },
            {
              path: "/payments-list",
              label: "Payments List",
              icon: PaymentsListIcon,
            },
            {
              path: "/active-subscriptions",
              label: "Active Subscriptions",
              icon: ActiveSubcriptionsIcon,
            },
            {
              path: "/subscription-history",
              label: "Subscription History",
              icon: SubcriptionHistoryIcon,
            },
            {
              path: "/Revenue-by-plan",
              label: "Revenue By Plan",
              icon: RevenueByPlanIcon,
            },
          ],
        },
        {
          label: "Notifications",
          icon: Bell,
          key: "notifications",
          children: [
            {
              path: "/push-notifications",
              label: "Push Notifications",
              icon: pushnotification,
            },
            {
              path: "/whatsapp-notifications?section=inbox",
              label: "WhatsApp Notifications",
              icon: whatsappnotifications,
            },
            {
              path: "/email-notifications",
              label: "Email Notifications",
              icon: mailnotifications,
            },
            {
              path: "/automations",
              label: "Automations",
              icon: aumattionnotifications,
            },
          ],
        },
        {
          label: "Content",
          icon: Newspaper,
          key: "content",
          children: [
            {
              path: "/blogs",
              label: "Blogs",
              icon: Newspaper,
            },
            {
              path: "/site-banner",
              label: "Banner",
              icon: PanelTop,
            },
            {
              path: "/data-library",
              label: "Data Library",
              icon: FolderOpen,
            },
          ],
        },
      ],
      admin: [
        { path: "/", label: "Dashboard", icon: DashboardIcon },
        { path: "/access-control/credentials/new", label: "Create Credentials", icon: CreateCredentialsIcon },
        // {
        //   label: "Projects",
        //   icon: FeaturedProjetsIcon,
        //   key: "projects",
        //   children: [
        //     { path: "/normal", label: "Normal Projects", icon: normal },
        //     { path: "/prime", label: "Prime Projects", icon: prime },
        //     {
        //       path: "/featured",
        //       label: "Top Selling Projects",
        //       icon: HighlightedProjectsIcon,
        //     },
        //     {
        //       path: "/sponsored",
        //       label: "Sponsored Projects",
        //       icon: sponsored,
        //     },
        //   ],
        // },
        { path: "/projects", label: "Projects", icon: FeaturedProjetsIcon },
        { path: "/properties", label: "Properties", icon: PropertiesIcon },
        { path: "/leads", label: "Lead Management", icon: UsersRound },
        {
          path: "/property-progress",
          label: "Property Progress",
          icon: PropertyProgressIcon,
        },
        { path: "/tickets", label: "Tickets", icon: Ticket },

        {
          path: "/propenu-team-members",
          label: "Operations",
          icon: Briefcase,
        },

        {
          label: "Users",
          icon: UserIcon,
          key: "Users",
          children: [
            { path: "/users", label: "All Users", icon: AllUsersIcon },
            { path: "/all-users-activity", label: "All Users Activity", icon: Activity },
            { path: "/lead-capture", label: "User Journey", icon: SalesManagerIcon },
          ],
        },

        {
          label: "Subscriptions",
          icon: SubcriptinIcon,
          key: "subscriptions",
          children: [
            { path: "/builder-plans", label: "Builder Plans", icon: BuilderIcon },
            { path: "/agent-payments", label: "Agent", icon: AgentIcon },
            {
              label: "Post Property",
              key: "post-property",
              icon: PostPropertyIcon,
              children: [
                {
                  path: "/owner-sell-property",
                  label: "Owner-Sell",
                  icon: OwnerIcon,
                },
                {
                  path: "/owner-rent-property",
                  label: "Owner-Rent",
                  icon: postpropertyownerrent,
                },
              ],
            },
            {
              label: "Property View",
              key: "property-view",
              icon: PropertyViewIcon,
              children: [
                {
                  path: "/owner-buy-view",
                  label: "Owner-Buy",
                  icon: PostProprtSellerIcon,
                },
                {
                  path: "/owner-rent-view",
                  label: "Owner-Rent",
                  icon: propertyviewrent,
                },
              ],
            },
          ],
        },
        { path: "/locations", label: "Locations", icon: LocationsIcon },
        {
          label: "Accounts",
          icon: AccountsIcon,
          key: "accounts",
          children: [
            {
              path: "/accounts-summary",
              label: "Accounts Summary",
              icon: AccountsSummaryIcon,
            },
            {
              path: "/payments-list",
              label: "Payments List",
              icon: PaymentsListIcon,
            },
            {
              path: "/active-subscriptions",
              label: "Active Subscriptions",
              icon: ActiveSubcriptionsIcon,
            },
            {
              path: "/subscription-history",
              label: "Subscription History",
              icon: SubcriptionHistoryIcon,
            },
            {
              path: "/Revenue-by-plan",
              label: "Revenue By Plan",
              icon: RevenueByPlanIcon,
            },
          ],
        },
        {
          label: "Notifications",
          icon: Bell,
          key: "notifications",
          children: [
            {
              path: "/push-notifications",
              label: "Push Notifications",
              icon: pushnotification,
            },
            {
              path: "/whatsapp-notifications?section=inbox",
              label: "WhatsApp Notifications",
              icon: whatsappnotifications,
            },
            {
              path: "/email-notifications",
              label: "Email Notifications",
              icon: mailnotifications,
            },
            {
              path: "/automations",
              label: "Automations",
              icon: aumattionnotifications,
            },
          ],
        },
        {
          label: "Content",
          icon: Newspaper,
          key: "content",
          children: [
            {
              path: "/blogs",
              label: "Blogs",
              icon: Newspaper,
            },
            {
              path: "/site-banner",
              label: "Banner",
              icon: PanelTop,
            },
            {
              path: "/data-library",
              label: "Data Library",
              icon: FolderOpen,
            },
          ],
        },
      ],
      sales_manager: [
        { path: "/", label: "Dashboard", icon: DashboardIcon },
        { path: "/projects", label: "Projects", icon: FeaturedProjetsIcon },
        // {
        //   label: "Projects",
        //   icon: FeaturedProjetsIcon,
        //   key: "projects",
        //   children: [
        //     { path: "/normal", label: "Normal Projects", icon: normal },
        //     {
        //       path: "/featured",
        //       label: "Featured Projects",
        //       icon: HighlightedProjectsIcon,
        //     },
        //     { path: "/prime", label: "Prime Projects", icon: prime },
        //     {
        //       path: "/sponsored",
        //       label: "Sponsored Projects",
        //       icon: sponsored,
        //     },
        //   ],
        // },
        { path: "/properties", label: "Properties", icon: PropertiesIcon },
        { path: "/tickets", label: "Tickets", icon: Ticket },
      ],
      sales_agent: [
        { path: "/", label: "Dashboard", icon: DashboardIcon },
        { path: "/projects", label: "Projects", icon: FeaturedProjetsIcon },
        // {
        //   label: "Projects",
        //   icon: FeaturedProjetsIcon,
        //   key: "projects",
        //   children: [
        //     { path: "/normal", label: "Normal Projects", icon: normal },
        //     { path: "/prime", label: "Prime Projects", icon: prime },
        //     {
        //       path: "/featured",
        //       label: "Top Selling Projects",
        //       icon: HighlightedProjectsIcon,
        //     },
        //     {
        //       path: "/sponsored",
        //       label: "Sponsored Projects",
        //       icon: sponsored,
        //     },
        //   ],
        // },
        { path: "/properties", label: "Properties", icon: PropertiesIcon },
        {
          path: "/property-progress",
          label: "Property Progress",
          icon: PropertyProgressIcon,
        },
        { path: "/tickets", label: "Tickets", icon: Ticket },
      ],
      customer_care: [
        { path: "/", label: "Dashboard", icon: DashboardIcon },
        { path: "/follow-up-tracking", label: "Client Progress Queue", icon: ClipboardList },
        { path: "/home-loans", label: "Home Loans", icon: Landmark },
        { path: "/projects", label: "Projects", icon: FeaturedProjetsIcon },
        { path: "/properties", label: "Properties", icon: PropertiesIcon },
        {
          path: "/property-progress",
          label: "Property Progress",
          icon: PropertyProgressIcon,
        },
        { path: "/tickets", label: "Tickets", icon: Ticket },
      ],
      customer_care_executive: [
        { path: "/", label: "Dashboard", icon: DashboardIcon },
        { path: "/follow-up-tracking", label: "Client Progress Queue", icon: ClipboardList },
        { path: "/home-loans", label: "Home Loans", icon: Landmark },
        { path: "/projects", label: "Projects", icon: FeaturedProjetsIcon },
        { path: "/properties", label: "Properties", icon: PropertiesIcon },
        {
          path: "/property-progress",
          label: "Property Progress",
          icon: PropertyProgressIcon,
        },
        { path: "/tickets", label: "Tickets", icon: Ticket },
      ],
      relationship_manager: [
        { path: "/projects", label: "Projects", icon: FeaturedProjetsIcon },
        { path: "/properties", label: "Properties", icon: PropertiesIcon },
        { path: "/tickets", label: "Tickets", icon: Ticket },
        {
          path: "/property-progress",
          label: "Property Progress",
          icon: PropertyProgressIcon,
        },
      ],
      regional_manager: [
        { path: "/", label: "Dashboard", icon: DashboardIcon },
        { path: "/field-meetings", label: "Field Meetings", icon: CalendarDays },
        { path: "/projects", label: "Projects", icon: FeaturedProjetsIcon },
        { path: "/properties", label: "Properties", icon: PropertiesIcon },
        { path: "/tickets", label: "Tickets", icon: Ticket },
        {
          path: "/sales-managers",
          label: "Operations",
          icon: Briefcase,
        },
      ],
      accounts: [
        { path: "/", label: "Dashboard", icon: DashboardIcon },
        { path: "/tickets", label: "Tickets", icon: Ticket },
        // {
        //   label: "Properties",
        //   icon: PropertiesIcon,
        //   key: "properties",
        //   children: [
        //     {
        //       path: "/residential",
        //       label: "Residential",
        //       icon: ResidentialIcon,
        //     },
        //     { path: "/commercial", label: "Commercial", icon: CommercialIcon },
        //     {
        //       path: "/agricultural",
        //       label: "Agricultural",
        //       icon: AgriculturalIcon,
        //     },
        //     { path: "/land", label: "Land", icon: LandIcon },
        //   ],
        // },
        {
          label: "Subscriptions",
          icon: SubcriptinIcon,
          key: "subscriptions",
          children: [
            { path: "/builder-plans", label: "Builder Plans", icon: BuilderIcon },
            { path: "/agent-payments", label: "Agent", icon: AgentIcon },
            {
              label: "Post Property",
              key: "post-property",
              icon: PostPropertyIcon,
              children: [
                {
                  path: "/owner-sell-property",
                  label: "Owner-Sell",
                  icon: PostPropertyIcon,
                },
                {
                  path: "/owner-rent-property",
                  label: "Owner-Rent",
                  icon: postpropertyownerrent,
                },
              ],
            },
            {
              label: "Property View",
              key: "property-view",
              icon: PropertyViewIcon,
              children: [
                {
                  path: "/owner-buy-view",
                  label: "Owner-Buy",
                  icon: PropertyViewIcon,
                },
                {
                  path: "/owner-rent-view",
                  label: "Owner-Rent",
                  icon: propertyviewrent,
                },
              ],
            },
          ],
        },
        {
          label: "Accounts",
          icon: AccountsIcon,
          key: "accounts",
          children: [
            {
              path: "/accounts-summary",
              label: "Accounts Summary",
              icon: AccountsSummaryIcon,
            },
            {
              path: "/payments-list",
              label: "Payments List",
              icon: PaymentsListIcon,
            },
            {
              path: "/active-subscriptions",
              label: "Active Subscriptions",
              icon: ActiveSubcriptionsIcon,
            },
            {
              path: "/subscription-history",
              label: "Subscription History",
              icon: SubcriptionHistoryIcon,
            },
            {
              path: "/Revenue-by-plan",
              label: "Revenue By Plan",
              icon: RevenueByPlanIcon,
            },
          ],
        },
      ],
      business_development_head: [
        { path: "/", label: "Dashboard", icon: DashboardIcon },
        { path: "/field-meetings", label: "Field Meetings", icon: CalendarDays },
        { path: "/follow-up-tracking", label: "Client Progress Queue", icon: ClipboardList },
        { path: "/operations/reports", label: "Reports", icon: RevenueByPlanIcon },
        { path: "/projects", label: "Projects", icon: FeaturedProjetsIcon },
        { path: "/properties", label: "Properties", icon: PropertiesIcon },
        {
          path: "/propenu-team-members",
          label: "Operations",
          icon: Briefcase,
        },
        { path: "/tickets", label: "Tickets", icon: Ticket },
        { path: "/leads", label: "Leads", icon: Activity },
        { path: "/locations", label: "Locations", icon: LocationsIcon },
      ],
      digital_marketing: [
        { path: "/", label: "Dashboard", icon: DashboardIcon },
        { path: "/projects", label: "Projects", icon: FeaturedProjetsIcon },
        { path: "/properties", label: "Properties", icon: PropertiesIcon },
        { path: "/tickets", label: "Tickets", icon: Ticket },
        {
          label: "Content",
          icon: Newspaper,
          key: "content",
          children: [
            {
              path: "/blogs",
              label: "Blogs",
              icon: Newspaper,
            },
            {
              path: "/site-banner",
              label: "Banner",
              icon: PanelTop,
            },
            {
              path: "/data-library",
              label: "Data Library",
              icon: FolderOpen,
            },
          ],
        },
      ],
    })[role] || getPermissionMenu(user?.permissions || []);

  // Super Admin keeps the full fixed menu. Every other dashboard role uses
  // the live role permission set so sidebar items match User Permissions.
  const sidebarRoleKey = (() => {
    const raw = normalizeSidebarRoleName(
      user?.roleName || user?.roleLabel || user?.role || "",
    );
    return SIDEBAR_ROLE_ALIASES[raw] || raw;
  })();
  // Build the existing role/permission menu first, then scope it by top-nav workspace.
  // This keeps all ready-to-push Main Admin menus intact — we only filter/swap at the end.
  const rawMenuItems = user
    ? user.roleName === "super_admin" || sidebarRoleKey === "super_admin"
      ? getMenuByRole("super_admin")
      : getPermissionMenu(user.permissions || [])
    : [];
  // One sidebar everywhere: Projects / Properties and service pages are groups inside it.
  const workspaceMenuItems = filterMainDeskMenu(buildWorkspaceMenu(rawMenuItems, "main"));
  const rawMenuHasPath = (path) => menuContainsPath(rawMenuItems, path);
  const inventoryItems = getInventorySidebarItems({
    projects: rawMenuHasPath("/projects"),
    properties: rawMenuHasPath("/properties"),
    leads: rawMenuHasPath("/leads"),
    locations: rawMenuHasPath("/locations"),
  });
  // Services group — same visibility rules as the top-nav product tabs.
  // Multi-page services (Home Loans) nest their pages; single-page ones are plain leaves.
  const serviceChildren = (visibleWorkspaces || [])
    .filter((ws) => ws.id !== "main")
    .map((ws) => {
      const pages = getServiceWorkspaceMenu(ws.id);
      return {
        key: `service-${ws.id}`,
        workspaceId: ws.id,
        path: ws.homePath,
        label: ws.label,
        icon: SERVICE_ICONS[ws.id] || LayoutGrid,
        ...(pages.length > 1 ? { children: pages } : {}),
      };
    });
  // Dashboard → Projects → Properties → Lead Management → Locations → Services → rest.
  const menuItems = (() => {
    const inserted = [
      ...inventoryItems,
      ...(serviceChildren.length
        ? [{ key: "services", label: "Services", icon: LayoutGrid, children: serviceChildren }]
        : []),
    ];
    const dashboardIndex = workspaceMenuItems.findIndex(
      (item) => item.key === "dashboard" || item.label === "Dashboard",
    );
    const insertAt = dashboardIndex + 1;
    return [
      ...workspaceMenuItems.slice(0, insertAt),
      ...inserted,
      ...workspaceMenuItems.slice(insertAt),
    ];
  })();
  const showText  = expanded || isMobileOpen;
  const sidebarClosed = !showText;
  const activePageLabel = findActiveMenuLabel(
    menuItems,
    isActiveRoute,
    hasActiveDescendant,
  );

  const bindActiveIconRef = useCallback(
    (isActive) => (node) => {
      if (isActive && sidebarClosed) {
        activeIconRef.current = node;
      } else if (activeIconRef.current === node) {
        activeIconRef.current = null;
      }
    },
    [sidebarClosed],
  );

  // Sidebar CLOSED (desktop icons-only) → show page-name card beside active icon.
  // Sidebar OPEN or mobile (< lg) → hide card (avoids floating "Dashboard" over content).
  useLayoutEffect(() => {
    if (!sidebarClosed || !activePageLabel) {
      setLabelCard(null);
      return undefined;
    }

    const placeCard = () => {
      if (!sidebarClosed || window.matchMedia("(max-width: 1023px)").matches) {
        setLabelCard(null);
        return;
      }
      const iconEl = activeIconRef.current;
      const asideEl = asideRef.current;
      if (!iconEl || !asideEl) {
        setLabelCard(null);
        return;
      }
      const iconRect = iconEl.getBoundingClientRect();
      const asideRect = asideEl.getBoundingClientRect();
      if (iconRect.bottom < asideRect.top || iconRect.top > asideRect.bottom) {
        setLabelCard(null);
        return;
      }
      // Always use collapsed rail width — mid-animation getBoundingClientRect
      // can be wide and push the card far into the page.
      const railRight = Math.round(asideRect.left + COLLAPSED_RAIL_PX);
      setLabelCard({
        label: activePageLabel,
        top: iconRect.top + iconRect.height / 2,
        // Caret (~3px) + 1px → tip touches the closed sidebar edge
        left: railRight + 2,
      });
    };

    placeCard();
    const nav = asideRef.current?.querySelector("nav.sb-scroll") || null;
    window.addEventListener("resize", placeCard);
    window.addEventListener("scroll", placeCard, true);
    nav?.addEventListener("scroll", placeCard, { passive: true });
    const t1 = window.setTimeout(placeCard, 0);
    const t2 = window.setTimeout(placeCard, 80);
    const t3 = window.setTimeout(placeCard, 220);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.removeEventListener("resize", placeCard);
      window.removeEventListener("scroll", placeCard, true);
      nav?.removeEventListener("scroll", placeCard);
    };
  }, [
    sidebarClosed,
    activePageLabel,
    location.pathname,
    menuItems.length,
    expanded,
    isMobileOpen,
  ]);

  const pathBadge = (path) => {
    if (!path || !liveCounts?.ready) return null;
    // Ignore counts published for a different logged-in user
    if (
      liveCounts.userKey &&
      user &&
      liveCounts.userKey !== String(user._id || user.id || user.userId || user.email || "anon")
    ) {
      return null;
    }

    const detail = liveCounts?.byPath?.[path];
    if (detail) {
      const primary = Number(detail.primary || 0);
      const login = Number(detail.login || 0);
      const isAccountPath = SIDEBAR_ACCOUNT_PATHS.has(path);
      const isInventoryPath = path === "/projects" || path === "/properties";
      const isPropertiesPath = path === "/properties";
      const isFollowUpPath = path === "/follow-up-tracking";
      const pending = Number(detail.pending || 0);
      const onboarding = inventoryOnboardingCount(
        detail,
        isPropertiesPath ? { kind: "properties" } : {},
      );
      // Account menus: only successfully created accounts today.
      // Properties: pending approvals only (drafts never notify).
      // Client Progress Queue: use unread primary only (already onboarding + pending delta).
      // Projects: total today, with onboarding as secondary.
      const showPrimary = isAccountPath
        ? primary
        : isFollowUpPath
          ? primary
          : isPropertiesPath
            ? pending
            : Math.max(primary, onboarding, Number(detail.inactive || 0));
      if (showPrimary <= 0 && !isAccountPath && login <= 0) return null;
      if (showPrimary <= 0) return null;
      const parts = [];
      if (isFollowUpPath) {
        if (onboarding) parts.push(`Users:${onboarding}`);
        if (pending) parts.push(`Properties:${pending}`);
      } else {
        if (detail.active) parts.push(`Active:${detail.active}`);
        if (pending) parts.push(`Pending:${pending}`);
        if (isPropertiesPath) {
          // no draft/onboarding in properties tooltip
        } else if (isInventoryPath && onboarding) parts.push(`Onboard:${onboarding}`);
        else if (isAccountPath && onboarding) parts.push(`Onboard:${onboarding}`);
        else if (!isInventoryPath && detail.inactive) parts.push(`Inactive:${detail.inactive}`);
        if (login) parts.push(`Login:${login}`);
      }
      return {
        primary: showPrimary,
        secondary: isPropertiesPath
          ? undefined
          : isFollowUpPath
            ? pending || undefined
            : isInventoryPath
              ? onboarding || undefined
              : isAccountPath
                ? undefined
                : onboarding || login || undefined,
        title: parts.length
          ? parts.join(" · ")
          : isAccountPath
            ? "Accounts created today"
            : isFollowUpPath
              ? "Client progress queue"
              : isPropertiesPath
                ? "Pending approvals today"
                : isInventoryPath
                  ? onboarding
                    ? "Today · onboarding"
                    : "New today"
                  : "New today",
        onboarding: isPropertiesPath ? pending : onboarding,
        inactive: Number(detail.inactive || 0),
        pending,
        active: Number(detail.active || 0),
      };
    }

    // Legacy flat keys fallback
    if (path === "/projects" && Number(liveCounts.projectsToday || 0) > 0) {
      return {
        primary: liveCounts.projectsToday || 0,
        secondary: liveCounts.activeProjects || 0,
        title: "today / active",
      };
    }
    if (path === "/properties" && Number(liveCounts.propertiesToday || 0) > 0) {
      return { primary: liveCounts.propertiesToday || 0, title: "posted today" };
    }
    if (path === "/tickets" && Number(liveCounts.ticketsToday || 0) > 0) {
      return { primary: liveCounts.ticketsToday || 0, title: "today" };
    }
    if (path === "/leads" && Number(liveCounts.leadsToday || 0) > 0) {
      return { primary: liveCounts.leadsToday || 0, title: "new leads today" };
    }
    return null;
  };

  const navigateMenuPath = (path) => {
    if (!path) return;
    const badge = pathBadge(path);
    const isInventory = path === "/properties" || path === "/projects";
    const isAccount = SIDEBAR_ACCOUNT_PATHS.has(path);
    const isFollowUp = path === "/follow-up-tracking";
    const hasToday =
      (isInventory || isAccount || isFollowUp) && Number(badge?.primary || 0) > 0;
    // Clear badge on click (even if already on same route with different query)
    requestSidebarPathAck(path);
    closeMobileIfNeeded();
    if (hasToday && isAccount) {
      navigate(accountTodayHref(path));
      return;
    }
    if (hasToday && isFollowUp) {
      navigate(followUpTodayHref(path));
      return;
    }
    navigate(
      hasToday && isInventory
        ? inventoryTodayHref(path, {
            onboarding: badge?.onboarding || badge?.secondary,
            inactive: badge?.inactive,
            pending: badge?.pending,
            active: badge?.active,
            primary: badge?.primary,
          })
        : path,
    );
  };

  const navigateAndCloseMobile = (path) => {
    if (!path) return;
    closeMobileIfNeeded();
    navigate(path);
  };

  const sidebarBadge = (item) => {
    if (!item || !liveCounts?.ready) return null;
    if (item.path) return pathBadge(item.path);
    // Parent groups (e.g. Users) — sum children badges
    if (item.children?.length) {
      let total = 0;
      const titles = [];
      const isUsersGroup = item.key === "Users" || item.key === "permission-users";
      item.children.forEach((child) => {
        // Avoid double-counting: All Users is already owners+builders+staff+agents
        if (isUsersGroup && child.path === "/users") return;
        const b = pathBadge(child.path);
        if (!b) return;
        total += Number(b.primary || 0);
        if (b.title) titles.push(`${child.label}: ${b.primary}`);
      });
      if (total <= 0 && Number(liveCounts.usersGroupToday || 0) > 0 && isUsersGroup) {
        total = Number(liveCounts.usersGroupToday || 0);
      }
      if (total <= 0) return null;
      return {
        primary: total,
        title: titles.join(" · ") || (isUsersGroup ? "Accounts created today" : "New today"),
      };
    }
    return null;
  };

  const BadgePill = ({ badge, active = false, compact = false }) => {
    if (!badge || Number(badge.primary) <= 0) return null;
    if (compact) {
      return (
        <span className="absolute right-0.5 top-0.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-50" />
          <span className="relative grid h-3.5 min-w-3.5 place-items-center rounded-full bg-white px-0.5 text-[7px] font-black text-[#1e8f4d] shadow-sm ring-1 ring-[#27AE60]">
            {badge.primary > 99 ? "99+" : badge.primary}
          </span>
        </span>
      );
    }
    return (
      <span
        title={badge.title}
        className={`ml-auto flex min-w-5 shrink-0 items-center justify-center gap-1 rounded-full border px-1.5 py-0.5 text-[8px] font-black tabular-nums ${
          active
            ? "border-transparent bg-[#27AE60] text-white"
            : "border-transparent bg-white text-[#1e8f4d]"
        }`}
      >
        <b>{badge.primary}</b>
        {badge.secondary !== undefined && Number(badge.secondary) > 0 && (
          <em className="not-italic opacity-65">/ {badge.secondary}</em>
        )}
      </span>
    );
  };

  return (
    <>
      <style>{`
        @supports not selector(::-webkit-scrollbar) {
          .sb-scroll { scrollbar-width: thin; scrollbar-color: rgba(255,255,255,0.75) rgba(15,61,46,0.18); }
        }
        .sb-tree-v {
          width: 1px;
          background-image: linear-gradient(to bottom, rgba(255,255,255,0.75) 50%, transparent 50%);
          background-size: 1px 4px;
        }
        .sb-tree-h {
          height: 1px;
          background-image: linear-gradient(to right, rgba(255,255,255,0.75) 50%, transparent 50%);
          background-size: 4px 1px;
        }
        .sb-scroll::-webkit-scrollbar       { width: 6px; }
        .sb-scroll::-webkit-scrollbar-track { background: rgba(15,61,46,0.18); border-radius: 10px; }
        .sb-scroll::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.75);
          border-radius: 10px;
          box-shadow: 0 0 0 1px rgba(15,61,46,0.15);
        }
        .sb-scroll::-webkit-scrollbar-thumb:hover { background: #ffffff; }

        /*
         * Primary green (#27AE60) sidebar — one state system for every level:
         *   idle    → white text + icon
         *   hover   → faint white tint
         *   open    → expanded group, faint white tint
         *   card    → group/child that CONTAINS the current page (white tint + border)
         *   pick    → the current page itself (white pill, primary green text)
         */
        .sb-aside {
          background:
            radial-gradient(120% 55% at 0% 100%, rgba(255,255,255,0.10), transparent 60%),
            linear-gradient(180deg, #27AE60 0%, #22a457 55%, #1e9a4f 100%);
        }
        .sb-item {
          color: rgba(255,255,255,0.92);
          background: transparent;
          border: 1px solid transparent;
          transition: background-color .15s ease, color .15s ease, border-color .15s ease;
        }
        .sb-item:hover {
          background: rgba(255,255,255,0.12);
          color: #ffffff;
        }
        .sb-item.sb-open {
          color: #ffffff;
          background: rgba(255,255,255,0.10);
        }
        .sb-item.sb-open:hover {
          background: rgba(255,255,255,0.15);
        }
        .sb-item.sb-card,
        .sb-item.sb-card:hover {
          color: #ffffff;
          background: rgba(255,255,255,0.16);
          border-color: rgba(255,255,255,0.28);
        }
        .sb-item.sb-pick,
        .sb-item.sb-pick:hover {
          color: #1e8f4d;
          background: #ffffff;
          border-color: #ffffff;
          box-shadow: 0 6px 16px rgba(15,61,46,0.22);
        }
        .sb-ico {
          filter: brightness(0) invert(1);
          opacity: 0.92;
          transition: filter .15s ease, opacity .15s ease;
        }
        .sb-item:hover .sb-ico,
        .sb-item.sb-open .sb-ico,
        .sb-item.sb-card .sb-ico {
          opacity: 1;
        }
        .sb-item.sb-pick .sb-ico {
          opacity: 1;
          filter: brightness(0) invert(47%) sepia(72%) saturate(500%) hue-rotate(104deg) brightness(92%) contrast(90%);
        }
      `}</style>

      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          style={{ background: "rgba(0,0,0,0.3)", backdropFilter: "blur(3px)" }}
          onClick={closeMobile}
        />
      )}

      {/* ═══════════════════════════════════════
          ASIDE — compact sizing
          collapsed:  56px wide, icon only
          expanded:  208px wide, icon + text
      ═══════════════════════════════════════ */}
      <aside
        ref={asideRef}
        onMouseEnter={onHoverStart}
        onMouseLeave={onHoverEnd}
        className={`
          sb-aside fixed left-0 z-50 flex flex-col
          transition-[width] duration-200 ease-[cubic-bezier(0.4,0,0.2,1)]
          lg:top-16 lg:h-[calc(100vh-4rem)]
          ${
            isOperationsPath(location.pathname)
              ? "top-14 h-[calc(100vh-3.5rem)]"
              : "top-32 h-[calc(100vh-8rem)]"
          }
          ${isMobileOpen ? "translate-x-0" : "lg:translate-x-0 -translate-x-full"}
        `}
        style={{
          width:       expanded || isMobileOpen ? S.expandedW : S.collapsedW,
          borderRight: "1px solid rgba(255,255,255,0.12)",
          boxShadow:   "4px 0 18px rgba(39,174,96,0.20)",
        }}
      >
        <div
          className="h-[2px] w-full flex-shrink-0"
          style={{ background: "linear-gradient(90deg, rgba(255,255,255,0), #ffffff, rgba(255,255,255,0))", opacity: 0.45 }}
        />

        <nav className={`sb-scroll flex-1 ${S.navPy} ${S.navPx} overflow-y-auto overflow-x-hidden ${S.space}`}>

          {userPending && !user ? (
            <div className="space-y-1.5 px-0.5" aria-hidden>
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="h-8 animate-pulse rounded-xl bg-white/10"
                />
              ))}
            </div>
          ) : null}
          {menuItems.map((item) => {
            const parentActive = hasActiveDescendant(item);

            /* ── Parent with children ── */
            if (item.children) {
              return (
                <div key={item.key}>
                  {/* Parent toggle button */}
                  <div className="relative">
                    <button
                      ref={bindActiveIconRef(parentActive)}
                      onClick={() => toggleMenu(item.key)}
                      className={`sb-item relative flex min-h-8 w-full items-center justify-start ${S.rowGap} ${S.rowPx} ${S.rowPy} ${S.rowRadius} ${
                        parentActive ? "sb-card" : openMenus[item.key] ? "sb-open" : ""
                      }`}
                    >
                      {parentActive ? (
                        <span
                          className="absolute left-0 top-1/2 h-5 w-[2.5px] -translate-y-1/2 rounded-r-full"
                          style={{ background: "#ffffff" }}
                        />
                      ) : null}

                      <NavIcon src={item.icon} />
                      {showText && (
                        <span className={`${S.rowText} ${S.rowFont} min-w-0 flex-1 truncate text-left leading-[1.3]`}>
                          {item.label}
                        </span>
                      )}
                      {showText && <BadgePill badge={sidebarBadge(item)} />}
                      {showText && (
                        <ChevronDown
                          className="shrink-0 transition-transform duration-200"
                          style={{
                            width: S.chevronSize, height: S.chevronSize,
                            color: "currentColor",
                            opacity: parentActive || openMenus[item.key] ? 0.95 : 0.6,
                            transform: openMenus[item.key] ? "rotate(180deg)" : "rotate(0deg)",
                          }}
                        />
                      )}
                      {!showText && <BadgePill badge={sidebarBadge(item)} compact />}
                    </button>
                  </div>

                  {/* Animated children list */}
                  {showText && (
                    <CollapsePanel open={!!openMenus[item.key]}>
                      <div className={`relative ${S.guideML} mt-0.5 pb-0.5 space-y-[1px]`}>
                        {item.children.map((child, idx) => {
                          const childSelf      = isItemSelf(child);
                          const childHasActive = hasActiveDescendant(child);

                          return (
                            <div key={child.key || child.path} className="relative">
                              <TreeLines
                                left={S.horizLeft}
                                width={S.horizW}
                                first={idx === 0}
                                last={idx === item.children.length - 1}
                              />

                              <button
                                onClick={() => handleChildClick(child)}
                                className={`sb-item relative ${S.childML} ${S.childW} flex items-center justify-between ${S.childPx} ${S.childPy} ${S.childRadius} ${S.childText} ${S.childFont} ${
                                  childSelf
                                    ? "sb-pick"
                                    : childHasActive
                                    ? "sb-card"
                                    : child.children && openMenus[child.key]
                                    ? "sb-open"
                                    : ""
                                }`}
                              >
                                <div className="flex min-w-0 flex-1 items-center gap-1.5">
                                  <NavIcon src={child.icon} size="sm" />
                                  <span className="truncate">{child.label}</span>
                                </div>

                                {!child.children && (
                                  <BadgePill badge={sidebarBadge(child)} active={!!childSelf} />
                                )}

                                {child.children ? (
                                  <ChevronRight
                                    style={{
                                      width: S.chevronSize, height: S.chevronSize,
                                      flexShrink: 0,
                                      color: "currentColor",
                                      opacity: childHasActive || openMenus[child.key] ? 0.95 : 0.6,
                                      transform: openMenus[child.key] ? "rotate(90deg)" : "rotate(0deg)",
                                      transition: "transform 0.2s",
                                    }}
                                  />
                                ) : null}
                              </button>

                              {/* 3rd level sub-children */}
                              {child.children && (
                                <CollapsePanel open={!!openMenus[child.key]}>
                                  <SubChildren
                                    items={child.children}
                                    navigate={navigateAndCloseMobile}
                                    isActiveRoute={isActiveRoute}
                                  />
                                </CollapsePanel>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </CollapsePanel>
                  )}
                </div>
              );
            }

            /* ── Top-level leaf ── */
            const leafActive = isActiveRoute(item.path);
            const badge = sidebarBadge(item);
            return (
              <div key={item.path} className="relative">
                <button
                  ref={bindActiveIconRef(leafActive)}
                  onClick={() => navigateMenuPath(item.path)}
                  className={`sb-item relative flex min-h-8 w-full items-center justify-start ${S.rowGap} ${S.rowPx} ${S.rowPy} ${S.rowRadius} ${leafActive ? "sb-pick" : ""}`}
                >
                  <NavIcon src={item.icon} />
                  {showText && (
                    <span className={`${S.rowText} ${S.rowFont} min-w-0 flex-1 truncate text-left leading-[1.3]`}>
                      {item.label}
                    </span>
                  )}
                  {showText && <BadgePill badge={badge} active={leafActive} />}
                  {!showText && <BadgePill badge={badge} compact />}
                </button>
              </div>
            );
          })}
        </nav>

        {/* ── User footer ── */}
        {user && (
          <div className={`flex-shrink-0 ${S.footerP}`}>
            <div
              className={`flex items-center justify-start gap-2 rounded-xl ${showText ? "p-2" : "p-0.5"}`}
              style={{
                background: showText ? "rgba(255,255,255,0.14)" : "transparent",
                border: showText ? "1px solid rgba(255,255,255,0.24)" : "1px solid transparent",
              }}
            >
              {/* Avatar */}
              <div
                className={`relative ${S.avatarSize} shrink-0 rounded-full flex items-center justify-center`}
                style={{
                  background: "#ffffff",
                  boxShadow: "0 0 0 2px rgba(255,255,255,0.35)",
                }}
              >
                <UserCircle className={`${S.avatarIcon}`} style={{ color: "#27AE60" }} />
                {/* Online dot */}
                <span
                  className="absolute -bottom-[2px] -right-[2px] h-[8px] w-[8px] rounded-full"
                  style={{ background: "#bbf7d0", border: "2px solid #1e9a4f" }}
                />
              </div>

              {showText && (
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-bold truncate leading-none text-white">
                    {user.name}
                  </p>
                  <p className="text-[9.5px] truncate mt-1 capitalize leading-none" style={{ color: "#dcfce7" }}>
                    {user.roleName?.replace(/_/g, " ")}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </aside>

      {/* Sidebar closed page-name card disabled — overlaps table/content on Team Directory */}
      {/* eslint-disable-next-line no-constant-binary-expression, no-constant-condition -- kept off: overlaps Team Directory */}
      {false && sidebarClosed && labelCard ? <SidebarLabelCard tip={labelCard} /> : null}

      {/* ── Modals ── */}
      {showCreateModal ? (
        <Suspense fallback={null}>
          <CreateUserModal
            onClose={() => setShowCreateModal(false)}
            currentUserRole={user?.roleName}
            currentUser={user}
          />
        </Suspense>
      ) : null}
      {showAssignAgentModal ? (
        <Suspense fallback={null}>
          <AssignReportsTo
            onClose={() => setShowAssignAgentModal(false)}
            currentUserRole={user?.roleName}
            currentUser={user}
          />
        </Suspense>
      ) : null}
      {showTransferCredentials ? (
        <Suspense fallback={null}>
          <TransferCredentials
            onClose={() => setShowTransferCredentials(false)}
            currentUserRole={user?.roleName}
            currentUser={user}
          />
        </Suspense>
      ) : null}    </>
  );
}
