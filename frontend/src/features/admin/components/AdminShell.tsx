"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bell,
  BarChart3,
  ChevronDown,
  DollarSign,
  FileText,
  History,
  LayoutDashboard,
  LogOut,
  type LucideIcon,
  Mail,
  MapPin,
  Menu,
  Package,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  UserCheck,
  Users,
  Warehouse,
  X,
} from "lucide-react";
import { useAdmin } from "./session";
import { SampleDataNotice } from "./ui";
import type { Overview } from "./types";
import { PurchaseOrder } from "@/features/admin/data/adminData";
import OverviewTab from "./tabs/OverviewTab";
import OrdersTab from "./tabs/OrdersTab";
import ProductsTab from "./tabs/ProductsTab";
import CustomersTab from "./tabs/CustomersTab";
import MessagesTab from "./tabs/MessagesTab";
import ReviewsTab from "./tabs/ReviewsTab";
import ActivityTab from "./tabs/ActivityTab";
import WarehousesTab from "./tabs/WarehousesTab";
import SuppliersTab from "./tabs/SuppliersTab";
import PurchaseOrdersTab from "./tabs/PurchaseOrdersTab";
import PurchaseOrderModal from "./tabs/PurchaseOrderModal";
import ShipmentsTab from "./tabs/ShipmentsTab";
import TrackingTab from "./tabs/TrackingTab";
import ReportsTab from "./tabs/ReportsTab";
import CashFlowTab from "./tabs/CashFlowTab";
import RolesPermissionsTab from "./tabs/RolesPermissionsTab";
import SettingsTab from "./tabs/SettingsTab";

interface NavItem {
  name: string;
  icon: LucideIcon;
  /** Number shown next to the name, taken from live data. */
  count?: (overview: Overview) => number;
  /** Still runs on bundled sample data. */
  sample?: boolean;
}

const NAV: { group: string; items: NavItem[] }[] = [
  { group: "Overview", items: [{ name: "Dashboard", icon: LayoutDashboard }] },
  {
    group: "Sales",
    items: [
      { name: "Orders", icon: ShoppingCart, count: (o) => o.kpis.openOrders },
      { name: "Customers", icon: Users },
    ],
  },
  {
    group: "Catalogue",
    items: [
      { name: "Products", icon: Package, count: (o) => o.kpis.lowStock + o.kpis.outOfStock },
      { name: "Reviews", icon: Star, count: (o) => o.inbox.pendingReviews },
    ],
  },
  { group: "Inbox", items: [{ name: "Messages", icon: Mail, count: (o) => o.inbox.newMessages }] },
  { group: "Security", items: [{ name: "Activity log", icon: History }] },
  {
    group: "Sample modules",
    items: [
      { name: "Warehouses", icon: Warehouse, sample: true },
      { name: "Suppliers", icon: UserCheck, sample: true },
      { name: "Purchase Orders", icon: FileText, sample: true },
      { name: "Shipments", icon: Truck, sample: true },
      { name: "Tracking", icon: MapPin, sample: true },
      { name: "Reports", icon: BarChart3, sample: true },
      { name: "Cash Flow", icon: DollarSign, sample: true },
      { name: "Roles & Permissions", icon: ShieldCheck, sample: true },
      { name: "Settings", icon: Settings, sample: true },
    ],
  },
];

const ALL_ITEMS = NAV.flatMap((group) => group.items);
const slug = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, "-");
const tabFromHash = () =>
  ALL_ITEMS.find((item) => `#${slug(item.name)}` === window.location.hash)?.name ?? "Dashboard";

interface AdminShellProps {
  onClose?: () => void;
  isModal?: boolean;
}

export default function AdminShell({ onClose, isModal = false }: AdminShellProps) {
  const { user, overview, signOut } = useAdmin();
  const [activeTab, setActiveTab] = useState(() => (isModal ? "Dashboard" : tabFromHash()));
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openPanel, setOpenPanel] = useState<"alerts" | "account" | null>(null);
  const [purchaseOrder, setPurchaseOrder] = useState<PurchaseOrder | null>(null);
  const [trackingCode, setTrackingCode] = useState("TRK-982347102");
  const headerRef = useRef<HTMLElement>(null);

  const goTo = (name: string) => {
    setActiveTab(name);
    setIsMenuOpen(false);
    setOpenPanel(null);
    if (!isModal) window.history.replaceState(null, "", `#${slug(name)}`);
  };

  // Close the alerts and account menus when clicking elsewhere.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpenPanel(null);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const alerts = overview
    ? [
        { label: "open orders", value: overview.kpis.openOrders, tab: "Orders" },
        { label: "new messages", value: overview.inbox.newMessages, tab: "Messages" },
        { label: "reviews to approve", value: overview.inbox.pendingReviews, tab: "Reviews" },
        { label: "products low or out of stock", value: overview.kpis.lowStock + overview.kpis.outOfStock, tab: "Products" },
      ].filter((alert) => alert.value > 0)
    : [];
  const alertTotal = alerts.reduce((sum, alert) => sum + alert.value, 0);
  const activeItem = ALL_ITEMS.find((item) => item.name === activeTab);

  const sidebar = (
    <nav aria-label="Admin sections" className="flex-1 space-y-4 overflow-y-auto px-3.5 py-4 text-xs font-semibold">
      {NAV.map((group) => (
        <div key={group.group} className="space-y-1">
          <div className="px-3 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
            {group.group}
          </div>
          {group.items.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.name;
            const count = overview && item.count ? item.count(overview) : 0;
            return (
              <button
                key={item.name}
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => goTo(item.name)}
                className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 transition ${
                  isActive
                    ? "bg-slate-100 font-extrabold text-slate-900"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 ${isActive ? "text-blue-600" : "text-slate-400"}`} />
                  {item.name}
                </span>
                {count > 0 && (
                  <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ))}
    </nav>
  );

  const brand = (
    <Link href="/" className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-700 via-blue-600 to-indigo-500 text-lg font-extrabold text-white shadow-md shadow-blue-500/25">
        E
      </div>
      <div>
        <span className="block text-xl font-extrabold leading-none tracking-tight text-slate-900">
          ENJOY<span className="text-blue-600">-MART</span>
        </span>
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Store admin</span>
      </div>
    </Link>
  );

  return (
    <div className={`flex bg-[#f3f4f8] font-sans text-slate-800 antialiased ${isModal ? "h-full w-full overflow-hidden" : "min-h-screen w-full"}`}>
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-slate-200/80 bg-white md:flex">
        <div className="flex h-20 items-center border-b border-slate-100 px-6">{brand}</div>
        {sidebar}
      </aside>

      {/* Phone menu */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setIsMenuOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl">
            <div className="flex h-20 items-center justify-between border-b border-slate-100 px-5">
              {brand}
              <button type="button" aria-label="Close menu" onClick={() => setIsMenuOpen(false)} className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            {sidebar}
          </aside>
        </div>
      )}

      <main className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        <header
          ref={headerRef}
          className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-8"
        >
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" aria-label="Open menu" onClick={() => setIsMenuOpen(true)} className="cursor-pointer rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 md:hidden">
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="truncate text-base font-black tracking-tight text-slate-900">{activeTab}</h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Things that need attention */}
            <div className="relative">
              <button
                type="button"
                aria-label={`Alerts${alertTotal ? `, ${alertTotal} items` : ""}`}
                aria-expanded={openPanel === "alerts"}
                onClick={() => setOpenPanel(openPanel === "alerts" ? null : "alerts")}
                className="relative cursor-pointer rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-600 hover:bg-slate-100"
              >
                <Bell className="h-4 w-4" />
                {alertTotal > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />}
              </button>
              {openPanel === "alerts" && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="px-3 py-2 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Needs attention</div>
                  {alerts.length === 0 && <p className="px-3 py-3 text-xs font-semibold text-slate-500">All clear. Nothing is waiting.</p>}
                  {alerts.map((alert) => (
                    <button key={alert.tab} type="button" onClick={() => goTo(alert.tab)} className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50">
                      <span>{alert.label}</span>
                      <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white">{alert.value}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Account */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openPanel === "account"}
                onClick={() => setOpenPanel(openPanel === "account" ? null : "account")}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-1.5 pr-2.5 hover:bg-slate-100"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-black text-white">
                  {user?.name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden max-w-[120px] truncate text-xs font-bold text-slate-800 sm:block">{user?.name}</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>
              {openPanel === "account" && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="border-b border-slate-100 px-3 py-2">
                    <div className="truncate text-xs font-extrabold text-slate-900">{user?.name}</div>
                    <div className="truncate text-[11px] font-medium text-slate-500">{user?.email}</div>
                    <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-extrabold uppercase text-blue-700">
                      <ShieldCheck className="h-3 w-3" /> {user?.role}
                    </div>
                  </div>
                  <button type="button" onClick={() => void signOut()} className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50">
                    <LogOut className="h-3.5 w-3.5" /> Sign out
                  </button>
                </div>
              )}
            </div>

            {onClose ? (
              <button type="button" onClick={onClose} className="hidden cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-black sm:flex">
                <X className="h-3.5 w-3.5" /> Exit
              </button>
            ) : (
              <Link href="/" className="hidden items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700 sm:flex">
                <ArrowLeft className="h-3.5 w-3.5" /> Store
              </Link>
            )}
          </div>
        </header>

        <div className="w-full space-y-5 p-4 sm:p-8">
          {activeItem?.sample && <SampleDataNotice />}
          {activeTab === "Dashboard" && <OverviewTab onNavigate={goTo} />}
          {activeTab === "Orders" && <OrdersTab />}
          {activeTab === "Customers" && <CustomersTab />}
          {activeTab === "Products" && <ProductsTab />}
          {activeTab === "Reviews" && <ReviewsTab />}
          {activeTab === "Messages" && <MessagesTab />}
          {activeTab === "Activity log" && <ActivityTab />}
          {activeTab === "Warehouses" && <WarehousesTab />}
          {activeTab === "Suppliers" && <SuppliersTab />}
          {activeTab === "Purchase Orders" && <PurchaseOrdersTab onViewPo={setPurchaseOrder} />}
          {activeTab === "Shipments" && (
            <ShipmentsTab
              onTrackShipment={(code) => {
                setTrackingCode(code);
                goTo("Tracking");
              }}
            />
          )}
          {activeTab === "Tracking" && <TrackingTab initialTrackingCode={trackingCode} />}
          {activeTab === "Reports" && <ReportsTab />}
          {activeTab === "Cash Flow" && <CashFlowTab />}
          {activeTab === "Roles & Permissions" && <RolesPermissionsTab />}
          {activeTab === "Settings" && <SettingsTab />}
        </div>
      </main>

      {purchaseOrder && <PurchaseOrderModal po={purchaseOrder} onClose={() => setPurchaseOrder(null)} />}
    </div>
  );
}
