import { getRegistryNavigationLinks, type DashboardRegistryRole } from '../dashboard/enterprise-dashboard-registry';

export type PanelLinkDefinition = {
  label: string;
  panel: string;
  icon: string;
  group: string;
  roles?: string[];
};

export type NavSectionDefinition = {
  id: string;
  title: string;
  adminOnly?: boolean;
  items: PanelLinkDefinition[];
};

export const NAV_SECTIONS: NavSectionDefinition[] = [
  {
    id: 'overview',
    title: 'Overview',
    items: [
      { label: 'Dashboard Home', panel: 'home', icon: 'layout-dashboard', group: 'Overview' },
      { label: 'Analytics & Reports', panel: 'analytics', icon: 'bar-chart-3', group: 'Overview' },
    ],
  },
  {
    id: 'operations',
    title: 'Operations',
    items: [
      { label: 'Order Pipeline', panel: 'kanban', icon: 'kanban', group: 'Operations' },
      { label: 'All Applications', panel: 'orders', icon: 'list-ordered', group: 'Operations' },
      { label: 'Verify Queue', panel: 'documents', icon: 'file-check-2', group: 'Operations' },
      { label: 'Desk Assignments', panel: 'assignments', icon: 'user-check', group: 'Operations' },
      { label: 'Tasks & Follow-ups', panel: 'tasks', icon: 'check-square', group: 'Operations' },
    ],
  },
  {
    id: 'customers',
    title: 'Customers & Comms',
    items: [
      { label: 'Customer Directory', panel: 'customer-db', icon: 'users', group: 'Customers & Comms' },
      { label: 'WhatsApp Desk', panel: 'whatsapp', icon: 'message-circle', group: 'Customers & Comms' },
      { label: 'SMS Notifications', panel: 'sms', icon: 'smartphone', group: 'Customers & Comms' },
      { label: 'Support Tickets', panel: 'support', icon: 'life-buoy', group: 'Customers & Comms', roles: ['admin', 'support'] },
    ],
  },
  {
    id: 'catalog',
    title: 'Catalog',
    items: [
      { label: 'Service Catalog', panel: 'services', icon: 'grid-3x3', group: 'Catalog' },
    ],
  },
  {
    id: 'administration',
    title: 'Administration',
    adminOnly: true,
    items: [
      { label: 'Payment Ledger', panel: 'finance', icon: 'indian-rupee', group: 'Administration' },
      { label: 'Refunds & Returns', panel: 'refunds', icon: 'rotate-ccw', group: 'Administration' },
      { label: 'Staff & Workforce', panel: 'staff', icon: 'user-cog', group: 'Administration' },
      { label: 'AI Command Center', panel: 'ai-agents', icon: 'bot', group: 'Administration' },
      { label: 'Automation Rules', panel: 'automation', icon: 'zap', group: 'Administration' },
      { label: 'Franchise Network', panel: 'franchise', icon: 'building-2', group: 'Administration' },
      { label: 'Platform Settings', panel: 'settings', icon: 'settings', group: 'Administration' },
    ],
  },
];

// Backwards-compatible exports
export const OPERATIONS_PANEL_LINKS: PanelLinkDefinition[] = NAV_SECTIONS[1].items;
export const CUSTOMER_COMMS_PANEL_LINKS: PanelLinkDefinition[] = NAV_SECTIONS[2].items;
export const FINANCE_SYSTEM_PANEL_LINKS: PanelLinkDefinition[] = NAV_SECTIONS[4].items;
export const FINANCE_PANEL_LINKS = FINANCE_SYSTEM_PANEL_LINKS;
export const SYSTEM_PANEL_LINKS = FINANCE_SYSTEM_PANEL_LINKS;

const EXTRA_PANEL_BREADCRUMBS: Record<string, { section: string; label: string; icon: string }> = {
  crm: { section: 'Customers & Comms', label: 'Customer 360 CRM', icon: 'users' },
  'employee-portal': { section: 'Operations', label: 'Employee Workspace', icon: 'briefcase-business' },
  'command-center': { section: 'Administration', label: 'Enterprise Registry', icon: 'shield' },
  digipay: { section: 'Administration', label: 'DigiPay & AEPS Core', icon: 'wallet' },
  'executive-workspace': { section: 'Overview', label: 'Dashboard Home', icon: 'layout-dashboard' },
};

export function getPanelBreadcrumb(panelId: string) {
  for (const section of NAV_SECTIONS) {
    const found = section.items.find(item => item.panel === panelId);
    if (found) return { section: section.title, label: found.label, icon: found.icon };
  }
  return EXTRA_PANEL_BREADCRUMBS[panelId] || { section: 'Service OS', label: panelId.replace(/-/g, ' '), icon: 'layout-dashboard' };
}

export function getSearchPanelLinks(role: string) {
  const flatNav = NAV_SECTIONS.flatMap(s => s.items);
  return [...getRegistryNavigationLinks(role as DashboardRegistryRole), ...flatNav];
}

export function isCustomerContextPanel(_panel: string) {
  return false;
}
