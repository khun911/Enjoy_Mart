"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  LayoutDashboard,
  Package,
  Warehouse,
  Users,
  FileText,
  Truck,
  MapPin,
  BarChart3,
  DollarSign,
  UserCheck,
  Search,
  Bell,
  Filter,
  ChevronDown,
  ChevronUp,
  Edit3,
  Plus,
  ArrowLeft,
  X,
  Menu,
  Trash2,
  Save,
  Home,
  ChevronRight,
  Settings,
  ShieldCheck,
  Lock,
  Check,
} from "lucide-react";
import InventoryTab from "./tabs/InventoryTab";
import WarehousesTab from "./tabs/WarehousesTab";
import SuppliersTab from "./tabs/SuppliersTab";
import PurchaseOrdersTab from "./tabs/PurchaseOrdersTab";
import PurchaseOrderModal from "./tabs/PurchaseOrderModal";
import ShipmentsTab from "./tabs/ShipmentsTab";
import TrackingTab from "./tabs/TrackingTab";
import ReportsTab from "./tabs/ReportsTab";
import CashFlowTab from "./tabs/CashFlowTab";
import CustomersTab from "./tabs/CustomersTab";
import SettingsTab from "./tabs/SettingsTab";
import RolesPermissionsTab from "./tabs/RolesPermissionsTab";
import {
  PurchaseOrder,
  AdminRoleKey,
  initialAdminRoles,
} from "@/data/adminData";

// Product Inventory interface
export interface InventoryProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  location: string;
  units: number;
  status: "In Stock" | "Low Stock" | "Out of stock";
  image: string;
  price: number;
}

// Actual Enjoy-Mart store products
const enjoyMartProducts: InventoryProduct[] = [
  {
    id: "em-p1",
    name: "Sony WH-1000XM5 Headphones",
    sku: "EM-WH100",
    category: "Electronics",
    location: "Warehouse A (Central Hub)",
    units: 1245,
    status: "In Stock",
    price: 349.0,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=150&q=80",
  },
  {
    id: "em-p2",
    name: "Classic Leather Biker Jacket",
    sku: "EM-JK902",
    category: "Fashion",
    location: "Warehouse B (Express Hub)",
    units: 346,
    status: "In Stock",
    price: 199.0,
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=150&q=80",
  },
  {
    id: "em-p3",
    name: "MacBook Air M3 15-inch",
    sku: "EM-MB15",
    category: "Electronics",
    location: "Warehouse A (Central Hub)",
    units: 28,
    status: "Low Stock",
    price: 1299.0,
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=150&q=80",
  },
  {
    id: "em-p4",
    name: "Nike Air Max 270 Sneakers",
    sku: "EM-NK270",
    category: "Fashion",
    location: "Warehouse C (Global Imports)",
    units: 0,
    status: "Out of stock",
    price: 129.0,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=150&q=80",
  },
  {
    id: "em-p5",
    name: "Barista Touch Espresso Maker",
    sku: "EM-CF289",
    category: "Home & Living",
    location: "Warehouse A (Central Hub)",
    units: 708,
    status: "In Stock",
    price: 289.0,
    image: "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=150&q=80",
  },
  {
    id: "em-p6",
    name: "AirPods Pro 2nd Gen",
    sku: "EM-AP2",
    category: "Electronics",
    location: "Warehouse B (Express Hub)",
    units: 42,
    status: "Low Stock",
    price: 249.0,
    image: "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=150&q=80",
  },
  {
    id: "em-p7",
    name: "Apple Watch Series 9",
    sku: "EM-AW9",
    category: "Electronics",
    location: "Warehouse A (Central Hub)",
    units: 156,
    status: "In Stock",
    price: 399.0,
    image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=150&q=80",
  },
  {
    id: "em-p8",
    name: "Modern Scandinavian Sofa",
    sku: "EM-SF799",
    category: "Home & Living",
    location: "Warehouse D (Depot Hub)",
    units: 14,
    status: "Low Stock",
    price: 799.0,
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=150&q=80",
  },
  {
    id: "em-p9",
    name: "Oversized Fleece Pullover Hoodie",
    sku: "EM-HD65",
    category: "Fashion",
    location: "Warehouse B (Express Hub)",
    units: 540,
    status: "In Stock",
    price: 65.0,
    image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=150&q=80",
  },
  {
    id: "em-p10",
    name: "Air Cushion Running Shoes",
    sku: "EM-RS59",
    category: "Sports & Outdoors",
    location: "Warehouse C (Global Imports)",
    units: 0,
    status: "Out of stock",
    price: 59.99,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=150&q=80",
  },
];

// Cash flow 12-month data matching the visual template
const cashFlowMonths = [
  { month: "Jan", income: 14200, expense: 4100, heightIncome: 45, heightExpense: 15 },
  { month: "Feb", income: 18500, expense: 5200, heightIncome: 55, heightExpense: 18 },
  { month: "Mar", income: 21000, expense: 6100, heightIncome: 65, heightExpense: 22 },
  { month: "Apr", income: 12900, expense: 3900, heightIncome: 42, heightExpense: 14 },
  { month: "May", income: 26000, expense: 7800, heightIncome: 80, heightExpense: 26 },
  { month: "Jun", income: 9800, expense: 3100, heightIncome: 30, heightExpense: 12 },
  { month: "Jul", income: 24400, expense: 3467, heightIncome: 75, heightExpense: 18, isFeatured: true },
  { month: "Aug", income: 16500, expense: 4800, heightIncome: 50, heightExpense: 17 },
  { month: "Sep", income: 15200, expense: 4200, heightIncome: 46, heightExpense: 15 },
  { month: "Oct", income: 13900, expense: 3800, heightIncome: 43, heightExpense: 14 },
  { month: "Nov", income: 20100, expense: 5900, heightIncome: 62, heightExpense: 20 },
  { month: "Dec", income: 19800, expense: 5400, heightIncome: 60, heightExpense: 19 },
];

interface AdminDashboardProps {
  onClose?: () => void;
  isModal?: boolean;
}

export default function AdminDashboard({ onClose, isModal = false }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<string>("Dashboard");
  const [currentRoleKey, setCurrentRoleKey] = useState<AdminRoleKey>("super_admin");
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false);

  const currentRole =
    initialAdminRoles.find((r) => r.key === currentRoleKey) || initialAdminRoles[0];

  const handleSwitchRole = (roleKey: AdminRoleKey) => {
    setCurrentRoleKey(roleKey);
    setIsRoleDropdownOpen(false);
    const targetRole =
      initialAdminRoles.find((r) => r.key === roleKey) || initialAdminRoles[0];
    if (!targetRole.allowedTabs.includes(activeTab)) {
      setActiveTab("Dashboard");
    }
  };

  const [products, setProducts] = useState<InventoryProduct[]>(enjoyMartProducts);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(cashFlowMonths[6]); // July default
  const [cashFlowPeriod, setCashFlowPeriod] = useState("Monthly");

  // Edit / Add Product State
  const [editingProduct, setEditingProduct] = useState<InventoryProduct | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedPoModal, setSelectedPoModal] = useState<PurchaseOrder | null>(null);
  const [activeTrackingCode, setActiveTrackingCode] = useState<string>("TRK-982347102");
  const [newProduct, setNewProduct] = useState<Partial<InventoryProduct>>({
    name: "",
    sku: "",
    category: "Electronics",
    location: "Warehouse A (Central Hub)",
    units: 100,
    status: "In Stock",
    price: 99,
  });

  // Calculate dynamic live inventory stats
  const totalStockUnits = products.reduce((acc, p) => acc + p.units, 0);
  const inStockCount = products.filter((p) => p.status === "In Stock").length;
  const lowStockCount = products.filter((p) => p.status === "Low Stock").length;
  const outOfStockCount = products.filter((p) => p.status === "Out of stock").length;

  // Filtered Inventory list
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.location.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "All" || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setProducts((prev) =>
      prev.map((item) => (item.id === editingProduct.id ? editingProduct : item))
    );
    setEditingProduct(null);
  };

  const handleAddNewProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.sku) return;

    const item: InventoryProduct = {
      id: `em-p${Date.now()}`,
      name: newProduct.name,
      sku: newProduct.sku.toUpperCase(),
      category: newProduct.category || "General",
      location: newProduct.location || "Warehouse A (Central Hub)",
      units: Number(newProduct.units) || 0,
      status:
        Number(newProduct.units) === 0
          ? "Out of stock"
          : Number(newProduct.units) < 50
          ? "Low Stock"
          : "In Stock",
      price: Number(newProduct.price) || 50,
      image: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=150&q=80",
    };

    setProducts([item, ...products]);
    setIsAddModalOpen(false);
    setNewProduct({
      name: "",
      sku: "",
      category: "Electronics",
      location: "Warehouse A (Central Hub)",
      units: 100,
      status: "In Stock",
      price: 99,
    });
  };

  const handleDeleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    if (editingProduct?.id === id) setEditingProduct(null);
  };

  return (
    <div className={`flex bg-[#f3f4f8] text-slate-800 antialiased font-sans ${isModal ? "w-full h-full overflow-hidden" : "w-full min-h-screen"}`}>
      {/* 1. LEFT SIDEBAR NAVIGATION (Grouped Standard Matching Invento & Template Standard) */}
      <aside className="w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between shrink-0 hidden md:flex h-screen sticky top-0 z-20">
        <div className="flex-1 flex flex-col min-h-0">
          {/* Enjoy-Mart Official Store Logo Header */}
          <div className="h-20 px-6 flex items-center justify-between border-b border-slate-100 shrink-0">
            <Link href="/" className="flex items-center gap-2.5 group">
              {/* Enjoy-Mart Official E Logo */}
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-700 via-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-blue-500/25 shrink-0">
                <span className="font-extrabold text-lg tracking-tight">E</span>
              </div>
              <div>
                <span className="font-extrabold text-xl text-slate-900 tracking-tight leading-none block">
                  ENJOY<span className="text-blue-600">-MART</span>
                </span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  Store ERP & Admin
                </span>
              </div>
            </Link>

            <button
              type="button"
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-50 rounded-lg transition cursor-pointer"
              aria-label="Toggle menu"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>

          {/* Grouped Sidebar Navigation (Filtered by Role-Based Access Control) */}
          <nav className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3.5 text-xs font-semibold">
            {[
              {
                category: "GENERAL",
                items: [
                  { name: "Dashboard", icon: LayoutDashboard },
                ],
              },
              {
                category: "STOCK & INVENTORY",
                items: [
                  { name: "Inventory", icon: Package, badge: "10" },
                  { name: "Warehouses", icon: Warehouse, badge: "4" },
                ],
              },
              {
                category: "LOGISTICS & SUPPLY CHAIN",
                items: [
                  { name: "Suppliers", icon: Users },
                  { name: "Purchase Orders", icon: FileText, badge: "6" },
                  { name: "Shipments", icon: Truck },
                  { name: "Tracking", icon: MapPin, badge: "Live" },
                ],
              },
              {
                category: "FINANCE & ANALYTICS",
                items: [
                  { name: "Reports", icon: BarChart3 },
                  { name: "Cash Flow", icon: DollarSign },
                ],
              },
              {
                category: "COMMERCE & CLIENTS",
                items: [
                  { name: "Customers", icon: UserCheck, badge: "8" },
                ],
              },
              {
                category: "SECURITY & ACCESS",
                items: [
                  { name: "Roles & Permissions", icon: ShieldCheck, badge: "RBAC" },
                ],
              },
            ]
              .map((section) => ({
                ...section,
                items: section.items.filter((item) =>
                  currentRole.allowedTabs.includes(item.name)
                ),
              }))
              .filter((section) => section.items.length > 0)
              .map((section) => (
                <div key={section.category} className="space-y-1">
                  {/* Category Section Header */}
                  <div className="px-3 pt-1 text-[10px] font-extrabold uppercase tracking-widest text-slate-400 select-none">
                    {section.category}
                  </div>

                  {/* Section Items */}
                  <div className="space-y-0.5">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.name;

                      return (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() => setActiveTab(item.name)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition-all cursor-pointer ${
                            isActive
                              ? "bg-slate-100 text-slate-900 font-extrabold shadow-2xs"
                              : "text-slate-500 hover:text-slate-900 hover:bg-slate-50 font-semibold"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <Icon
                              className={`w-4 h-4 transition-colors ${
                                isActive ? "text-blue-600" : "text-slate-400"
                              }`}
                            />
                            <span className="text-xs">{item.name}</span>
                          </div>
                          {item.badge && (
                            <span
                              className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                                isActive
                                  ? "bg-blue-100 text-blue-700"
                                  : item.badge === "Live"
                                  ? "bg-emerald-100 text-emerald-700 border border-emerald-300 font-black animate-pulse"
                                  : "bg-slate-100 text-slate-600 border border-slate-200/80 font-bold"
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
          </nav>
        </div>

        {/* Bottom Store Admin Profile Footer (With Settings Bar & RBAC Role Switcher) */}
        <div className="p-3.5 border-t border-slate-100 bg-white space-y-2 shrink-0 relative">
          {/* Settings Bar (Gated by currentRole.allowedTabs) */}
          {currentRole.allowedTabs.includes("Settings") ? (
            <button
              type="button"
              onClick={() => setActiveTab("Settings")}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all cursor-pointer ${
                activeTab === "Settings"
                  ? "bg-slate-100 text-slate-900 font-extrabold shadow-2xs"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-50 font-semibold"
              }`}
            >
              <div className="flex items-center gap-3">
                <Settings
                  className={`w-4 h-4 transition-colors ${
                    activeTab === "Settings" ? "text-blue-600" : "text-slate-400"
                  }`}
                />
                <span className="text-xs">Settings & ERP Config</span>
              </div>
              {activeTab === "Settings" && (
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
              )}
            </button>
          ) : (
            <div
              className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-slate-400 bg-slate-50 border border-slate-200/60 select-none cursor-not-allowed opacity-75"
              title="Settings requires Store Super Admin privileges"
            >
              <div className="flex items-center gap-2.5">
                <Lock className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-xs font-semibold text-slate-400">Settings</span>
              </div>
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 bg-slate-200/70 px-1.5 py-0.5 rounded">
                Locked
              </span>
            </div>
          )}

          {/* Account Profile Bar & Role Switcher Popup */}
          <div className="relative">
            {/* Floating Role Switcher Dropdown */}
            {isRoleDropdownOpen && (
              <div className="absolute bottom-full left-0 right-0 mb-2 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2.5 z-50 animate-in fade-in slide-in-from-bottom-2 duration-150">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-1.5 px-1">
                  <div>
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                      RBAC Security Portal
                    </span>
                    <span className="text-xs font-black text-slate-900">
                      Switch Active Identity
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsRoleDropdownOpen(false)}
                    className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Role List */}
                <div className="space-y-1 max-h-56 overflow-y-auto">
                  {initialAdminRoles.map((role) => {
                    const isSelected = currentRoleKey === role.key;
                    return (
                      <button
                        key={role.key}
                        type="button"
                        onClick={() => handleSwitchRole(role.key)}
                        className={`w-full p-2 rounded-xl text-left transition flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? "bg-blue-50/80 border border-blue-200"
                            : "hover:bg-slate-50 border border-transparent"
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div
                            className={`w-7 h-7 rounded-full text-xs font-black flex items-center justify-center shrink-0 ${role.avatarBg}`}
                          >
                            {role.initials}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 truncate flex items-center gap-1">
                              <span className="truncate">{role.title}</span>
                              {isSelected && (
                                <Check className="w-3 h-3 text-blue-600 shrink-0" />
                              )}
                            </div>
                            <div className="text-[10px] text-slate-400 truncate">
                              {role.userName} • {role.allowedTabs.length} tabs
                            </div>
                          </div>
                        </div>
                        <span
                          className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-md shrink-0 ${
                            isSelected
                              ? "bg-blue-600 text-white"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {role.badge}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* View Permission Matrix Button */}
                <div className="pt-2 mt-1.5 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setIsRoleDropdownOpen(false);
                      setIsPermissionsModalOpen(true);
                    }}
                    className="w-full py-2 px-2.5 bg-slate-900 hover:bg-black text-white text-[11px] font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                    <span>View RBAC Permission Matrix</span>
                  </button>
                </div>
              </div>
            )}

            {/* Profile Card Button */}
            <button
              type="button"
              onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
              className="w-full px-3.5 py-2.5 bg-slate-50 hover:bg-slate-100/90 rounded-xl flex items-center justify-between transition cursor-pointer border border-slate-200/70 shadow-2xs group text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-8 h-8 rounded-full font-black text-xs flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${currentRole.avatarBg}`}
                >
                  {currentRole.initials}
                </div>
                <div className="text-left truncate">
                  <div className="text-xs font-bold text-slate-900 leading-tight truncate">
                    {currentRole.userName}
                  </div>
                  <span className="text-[10px] text-blue-600 font-bold block truncate">
                    {currentRole.title}
                  </span>
                </div>
              </div>
              {isRoleDropdownOpen ? (
                <ChevronUp className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* 2. MAIN WORKSPACE CONTENT */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header Bar */}
        <header className="h-20 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-6 sm:px-8 flex items-center justify-between sticky top-0 z-30">
          {/* Welcome Greeting & Quick Breadcrumbs */}
          <div className="flex flex-col justify-center">
            {/* Quick Breadcrumbs Path */}
            <nav aria-label="Breadcrumb Path" className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
              <Link
                href="/"
                className="hover:text-blue-600 transition flex items-center gap-1 text-slate-500 font-semibold"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Enjoy-Mart</span>
              </Link>
              <ChevronRight className="w-3 h-3 text-slate-300" />
              <button
                type="button"
                onClick={() => setActiveTab("Dashboard")}
                className={`transition cursor-pointer ${
                  activeTab === "Dashboard"
                    ? "text-blue-600 font-bold"
                    : "text-slate-500 hover:text-blue-600"
                }`}
              >
                Admin ERP
              </button>
              {activeTab !== "Dashboard" && (
                <>
                  <ChevronRight className="w-3 h-3 text-slate-300" />
                  <span className="font-bold text-blue-600">{activeTab}</span>
                </>
              )}
            </nav>

            <h1 className="text-base sm:text-xl font-black text-slate-900 tracking-tight flex items-center gap-2 mt-0.5">
              <span>Hey {currentRole.userName.split(" ")[0]}</span>
              <span className="text-lg">👋</span>
              <span className="font-semibold text-slate-500 text-xs sm:text-sm hidden sm:inline">
                • {activeTab === "Dashboard" ? "Executive Store Overview" : `${activeTab} Management`}
              </span>
            </h1>
          </div>

          {/* Search & Actions */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Search Input */}
            <div className="relative hidden sm:block w-52 md:w-64 lg:w-72">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Products / SKU..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-3.5 text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>

            {/* Role Indicator Button */}
            <button
              type="button"
              onClick={() => setIsRoleDropdownOpen(true)}
              className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 rounded-xl text-xs font-bold text-slate-700 border border-slate-200 transition cursor-pointer shrink-0 shadow-2xs"
              title="Click to switch role or view permissions"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              <span className="truncate max-w-[130px]">{currentRole.title}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-white border border-slate-200 text-blue-600 font-extrabold">
                {currentRole.badge}
              </span>
            </button>

            {/* Notification Bell */}
            <button
              type="button"
              className="relative p-2 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl border border-slate-200 transition cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
            </button>

            {/* Return to storefront / exit modal */}
            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <X className="w-3.5 h-3.5" />
                <span>Exit Portal</span>
              </button>
            ) : (
              <Link
                href="/"
                className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Storefront</span>
              </Link>
            )}
          </div>
        </header>

        {/* Dashboard Body Container */}
        <div className="p-6 sm:p-8 space-y-6 w-full">
          {/* Formal Interactive Breadcrumbs Card */}
          <div className="bg-white px-5 py-3.5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-wrap items-center justify-between gap-3">
            <nav aria-label="Breadcrumb Bar" className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Link
                href="/"
                className="flex items-center gap-1.5 text-slate-500 hover:text-blue-600 transition font-medium"
              >
                <Home className="w-3.5 h-3.5 text-slate-400" />
                <span>Storefront</span>
              </Link>
              <ChevronRight className="w-3 h-3 text-slate-300" />
              <button
                type="button"
                onClick={() => setActiveTab("Dashboard")}
                className={`hover:text-blue-600 transition cursor-pointer ${
                  activeTab === "Dashboard" ? "text-slate-900 font-bold" : "text-slate-500"
                }`}
              >
                Invento ERP
              </button>
              {activeTab !== "Dashboard" ? (
                <>
                  <ChevronRight className="w-3 h-3 text-slate-300" />
                  <span className="text-blue-600 font-bold bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-200/60 flex items-center gap-1">
                    <span>{activeTab}</span>
                  </span>
                </>
              ) : (
                <>
                  <ChevronRight className="w-3 h-3 text-slate-300" />
                  <span className="text-slate-800 font-bold bg-slate-100 px-2.5 py-0.5 rounded-lg">
                    Overview
                  </span>
                </>
              )}
            </nav>

            <div className="flex items-center gap-3 text-[11px] text-slate-500">
              <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Database Active
              </span>
              <span className="hidden md:inline text-slate-400">
                Location: Warehouse A (Central Hub)
              </span>
            </div>
          </div>

          {/* PERMISSION ACCESS GUARD (Shown if activeTab is not permitted for active role) */}
          {!currentRole.allowedTabs.includes(activeTab) && (
            <div className="bg-white rounded-3xl border border-rose-200/90 p-8 sm:p-12 text-center max-w-2xl mx-auto shadow-sm space-y-5 my-8">
              <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-100 shadow-2xs">
                <Lock className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200">
                  Access Restricted
                </span>
                <h3 className="text-xl font-black text-slate-900">
                  Permission Denied for {activeTab}
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Your active role <strong className="text-slate-800">{currentRole.title}</strong> ({currentRole.userName}) does not possess authorization to view this ERP module.
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs space-y-2.5">
                <div className="flex items-center justify-between font-bold text-slate-700">
                  <span>Roles Authorized For {activeTab}:</span>
                  <span className="text-[10px] text-slate-400 font-medium">RBAC Security Policy</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {initialAdminRoles
                    .filter((r) => r.allowedTabs.includes(activeTab))
                    .map((r) => (
                      <button
                        key={r.key}
                        type="button"
                        onClick={() => handleSwitchRole(r.key)}
                        className="px-3 py-1.5 bg-white hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 transition cursor-pointer flex items-center gap-1.5 shadow-2xs"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                        <span>Switch to {r.title}</span>
                      </button>
                    ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleSwitchRole("super_admin")}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition cursor-pointer shadow-xs"
                >
                  Switch to Super Admin (All Permissions)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("Dashboard")}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Return to Dashboard
                </button>
              </div>
            </div>
          )}

          {/* =========================================================================
             TAB: DASHBOARD (Overview with Visual Charts matching template)
             ========================================================================= */}
          {currentRole.allowedTabs.includes(activeTab) && activeTab === "Dashboard" && (
            <>
              {/* ROW 1: 4 TOP KPI CARDS (Enjoy-Mart Live Data) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {/* Card 1: Total Products */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between hover:shadow-md transition">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>Total Products</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 font-bold text-[10px] border border-emerald-200">
                      +8.4%
                    </span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                    {products.length.toLocaleString()} Items
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 font-medium">
                    {totalStockUnits.toLocaleString()} units in store network
                  </div>
                </div>

                {/* Card 2: In Stock */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between hover:shadow-md transition">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>In Stock</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 font-bold text-[10px] border border-emerald-200">
                      +3.2%
                    </span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-emerald-600 mt-2">
                    {inStockCount}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 font-medium">
                    Ready for same-day dispatch
                  </div>
                </div>

                {/* Card 3: Low Stock */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between hover:shadow-md transition">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>Low Stock</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-bold text-[10px] border border-amber-200">
                      -2.8%
                    </span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-amber-600 mt-2">
                    {lowStockCount}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 font-medium">
                    Replenishment orders advised
                  </div>
                </div>

                {/* Card 4: Out of Stock */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between hover:shadow-md transition">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>Out of Stock</span>
                    <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-500 font-bold text-[10px] border border-rose-200">
                      -1.6%
                    </span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-rose-600 mt-2">
                    {outOfStockCount}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 font-medium">
                    Backordered from suppliers
                  </div>
                </div>
              </div>

              {/* ROW 2: CASH FLOW BAR CHART & INVENTORY ALERTS DONUT CHART */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left 8 Cols: Cash Flow Interactive Bar Chart */}
                <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">Enjoy-Mart Cash Flow</h3>
                      <span className="text-[11px] text-slate-400 font-medium">Revenue vs Operating Logistics</span>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-semibold">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#f43f5e]" />
                        <span>Expenses</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#818cf8]" />
                        <span>Income</span>
                      </div>

                      {/* Period Selector Dropdown */}
                      <select
                        value={cashFlowPeriod}
                        onChange={(e) => setCashFlowPeriod(e.target.value)}
                        className="bg-slate-50 border border-slate-200 text-slate-700 py-1 px-2.5 rounded-lg text-xs font-bold cursor-pointer focus:outline-none"
                      >
                        <option value="Monthly">Monthly</option>
                        <option value="Weekly">Weekly</option>
                        <option value="Yearly">Yearly</option>
                      </select>
                    </div>
                  </div>

                  {/* Bar Chart Canvas with Tooltip */}
                  <div className="relative pt-6">
                    {/* Floating Tooltip Box matching template */}
                    <div
                      className="absolute z-20 pointer-events-none bg-slate-900/90 text-white rounded-xl p-2.5 shadow-xl text-[11px] font-semibold space-y-1 transition-all duration-200"
                      style={{ left: "54%", top: "-10px" }}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#818cf8]" />
                        <span>Income: <strong>${selectedMonth.income.toLocaleString()}</strong></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#f43f5e]" />
                        <span>Expense: <strong>${selectedMonth.expense.toLocaleString()}</strong></span>
                      </div>
                    </div>

                    {/* Horizontal dotted guide lines */}
                    <div className="space-y-8 absolute inset-x-0 top-10 pointer-events-none opacity-30">
                      <div className="border-b border-dashed border-slate-300" />
                      <div className="border-b border-dashed border-slate-300" />
                      <div className="border-b border-dashed border-slate-300" />
                    </div>

                    {/* Bars Row (Jan to Dec) */}
                    <div className="h-52 flex items-end justify-between gap-1 sm:gap-2 pt-6 pb-2 px-2 relative z-10">
                      {cashFlowMonths.map((item) => {
                        const isSelected = selectedMonth.month === item.month;

                        return (
                          <div
                            key={item.month}
                            onClick={() => setSelectedMonth(item)}
                            className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer"
                          >
                            {/* Stacked Bar Container */}
                            <div className="w-full max-w-[28px] flex flex-col justify-end items-center rounded-t-md overflow-hidden transition-all duration-200 group-hover:scale-105">
                              {/* Expense Top Cap */}
                              <div
                                className={`w-full transition-colors ${
                                  isSelected ? "bg-[#f43f5e]" : "bg-slate-200 group-hover:bg-[#f43f5e]/80"
                                }`}
                                style={{ height: `${item.heightExpense}px` }}
                              />
                              {/* Income Body */}
                              <div
                                className={`w-full transition-colors ${
                                  isSelected ? "bg-[#818cf8]" : "bg-slate-200 group-hover:bg-[#818cf8]/80"
                                }`}
                                style={{ height: `${item.heightIncome}px` }}
                              />
                            </div>

                            {/* Month Label */}
                            <span
                              className={`text-[10px] mt-2 font-bold transition-colors ${
                                isSelected ? "text-blue-600" : "text-slate-400 group-hover:text-slate-700"
                              }`}
                            >
                              {item.month}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Right 4 Cols: Inventory Alerts Donut Chart */}
                <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
                  <h3 className="text-base font-extrabold text-slate-900 mb-2">Inventory Alerts</h3>

                  {/* Donut Graphic */}
                  <div className="relative flex items-center justify-center my-4">
                    <svg viewBox="0 0 100 100" className="w-44 h-44 -rotate-90">
                      {/* In Stock (73%): Green stroke */}
                      <circle
                        cx="50"
                        cy="50"
                        r="38"
                        fill="transparent"
                        stroke="#22c55e"
                        strokeWidth="14"
                        strokeDasharray="174 238"
                        strokeDashoffset="0"
                      />
                      {/* Low Stock (19%): Coral stroke */}
                      <circle
                        cx="50"
                        cy="50"
                        r="38"
                        fill="transparent"
                        stroke="#fb7185"
                        strokeWidth="14"
                        strokeDasharray="45 238"
                        strokeDashoffset="-176"
                      />
                      {/* Out of Stock (8%): Gray stroke */}
                      <circle
                        cx="50"
                        cy="50"
                        r="38"
                        fill="transparent"
                        stroke="#94a3b8"
                        strokeWidth="14"
                        strokeDasharray="19 238"
                        strokeDashoffset="-223"
                      />
                    </svg>

                    {/* Percentage Labels Inside Donut */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                      <span className="text-xs font-black text-emerald-600">73%</span>
                      <span className="text-[9px] font-bold text-slate-400">In Stock</span>
                    </div>
                  </div>

                  {/* Legend List */}
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center">
                    <div>
                      <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-slate-500">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span>In Stock</span>
                      </div>
                      <div className="text-sm font-black text-slate-900 mt-0.5">{inStockCount}</div>
                    </div>

                    <div>
                      <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-slate-500">
                        <span className="w-2 h-2 rounded-full bg-rose-400" />
                        <span>Low Stock</span>
                      </div>
                      <div className="text-sm font-black text-slate-900 mt-0.5">{lowStockCount}</div>
                    </div>

                    <div>
                      <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-slate-500">
                        <span className="w-2 h-2 rounded-full bg-slate-400" />
                        <span>Out of Stock</span>
                      </div>
                      <div className="text-sm font-black text-slate-900 mt-0.5">{outOfStockCount}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ROW 3: PRODUCT INVENTORY TABLE (Enjoy-Mart Real Store Data) */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                {/* Table Header Controls */}
                <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-base font-extrabold text-slate-900">Product Inventory</h3>
                    <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                      {filteredProducts.length} Items Listed
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {/* Filter Dropdown */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                        className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <Filter className="w-3.5 h-3.5 text-slate-400" />
                        <span>Filter: {statusFilter}</span>
                        <ChevronDown className="w-3 h-3 text-slate-400" />
                      </button>

                      {isFilterOpen && (
                        <div className="absolute right-0 top-full mt-1.5 w-36 bg-white rounded-xl shadow-xl border border-slate-100 p-1.5 z-40 space-y-1 text-xs">
                          {["All", "In Stock", "Low Stock", "Out of stock"].map((status) => (
                            <button
                              key={status}
                              type="button"
                              onClick={() => {
                                setStatusFilter(status);
                                setIsFilterOpen(false);
                              }}
                              className={`w-full text-left px-2.5 py-1.5 rounded-lg font-semibold transition ${
                                statusFilter === status
                                  ? "bg-blue-50 text-blue-700 font-bold"
                                  : "text-slate-600 hover:bg-slate-50"
                              }`}
                            >
                              {status}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Add Product Button */}
                    <button
                      type="button"
                      onClick={() => setIsAddModalOpen(true)}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-xs cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Product</span>
                    </button>
                  </div>
                </div>

                {/* Table Container */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-50/70 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-100">
                      <tr>
                        <th className="px-6 py-3.5">Name ↕</th>
                        <th className="px-6 py-3.5">SKU ↕</th>
                        <th className="px-6 py-3.5">Category ↕</th>
                        <th className="px-6 py-3.5">Location ↕</th>
                        <th className="px-6 py-3.5">Units ↕</th>
                        <th className="px-6 py-3.5">Status ↕</th>
                        <th className="px-6 py-3.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {filteredProducts.map((prod) => (
                        <tr key={prod.id} className="hover:bg-slate-50/60 transition group">
                          {/* Name with Image Thumbnail */}
                          <td className="px-6 py-4 flex items-center gap-3">
                            <div className="relative w-8 h-8 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                              <Image src={prod.image} alt={prod.name} fill className="object-cover" />
                            </div>
                            <div>
                              <span className="font-bold text-slate-900 text-xs truncate max-w-[200px] block">
                                {prod.name}
                              </span>
                              <span className="text-[10px] text-slate-400 font-semibold">
                                ${prod.price.toFixed(2)} USD
                              </span>
                            </div>
                          </td>

                          {/* SKU */}
                          <td className="px-6 py-4 font-mono font-bold text-blue-700">
                            {prod.sku}
                          </td>

                          {/* Category */}
                          <td className="px-6 py-4 text-slate-600 font-semibold">
                            {prod.category}
                          </td>

                          {/* Location */}
                          <td className="px-6 py-4 text-slate-600 font-semibold">
                            {prod.location}
                          </td>

                          {/* Units */}
                          <td className="px-6 py-4 font-bold text-slate-900">
                            {prod.units.toLocaleString()}
                          </td>

                          {/* Status Pill */}
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                prod.status === "In Stock"
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                  : prod.status === "Low Stock"
                                  ? "bg-amber-50 text-amber-700 border border-amber-200"
                                  : "bg-rose-50 text-rose-600 border border-rose-200"
                              }`}
                            >
                              {prod.status}
                            </span>
                          </td>

                          {/* Action */}
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => setEditingProduct(prod)}
                                className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                                title="Edit Product"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(prod.id)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                                title="Delete Product"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Table Footer */}
                <div className="p-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>Showing {filteredProducts.length} of {products.length} products in Enjoy-Mart ERP</span>
                  <button
                    type="button"
                    onClick={() => setStatusFilter("All")}
                    className="font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              </div>
            </>
          )}

          {/* =========================================================================
             TAB: INVENTORY
             ========================================================================= */}
          {activeTab === "Inventory" && (
            <InventoryTab
              products={products}
              onEditProduct={(p) => setEditingProduct(p)}
              onDeleteProduct={handleDeleteProduct}
              onOpenAddModal={() => setIsAddModalOpen(true)}
            />
          )}

          {/* =========================================================================
             TAB: WAREHOUSES
             ========================================================================= */}
          {activeTab === "Warehouses" && <WarehousesTab />}

          {/* =========================================================================
             TAB: SUPPLIERS
             ========================================================================= */}
          {activeTab === "Suppliers" && <SuppliersTab />}

          {/* =========================================================================
             TAB: PURCHASE ORDERS (Highlighted by User)
             ========================================================================= */}
          {activeTab === "Purchase Orders" && (
            <PurchaseOrdersTab onViewPo={(po) => setSelectedPoModal(po)} />
          )}

          {/* =========================================================================
             TAB: SHIPMENTS
             ========================================================================= */}
          {activeTab === "Shipments" && (
            <ShipmentsTab
              onTrackShipment={(trk) => {
                setActiveTrackingCode(trk);
                setActiveTab("Tracking");
              }}
            />
          )}

          {/* =========================================================================
             TAB: TRACKING
             ========================================================================= */}
          {activeTab === "Tracking" && (
            <TrackingTab initialTrackingCode={activeTrackingCode} />
          )}

          {/* =========================================================================
             TAB: REPORTS
             ========================================================================= */}
          {activeTab === "Reports" && <ReportsTab />}

          {/* =========================================================================
             TAB: CASH FLOW
             ========================================================================= */}
          {activeTab === "Cash Flow" && <CashFlowTab />}

          {/* =========================================================================
             TAB: CUSTOMERS & FEEDBACK WATCHTOWER
             ========================================================================= */}
          {activeTab === "Customers" && <CustomersTab />}

          {/* =========================================================================
             TAB: STORE SETTINGS & ERP CONFIGURATION
             ========================================================================= */}
          {activeTab === "Settings" && <SettingsTab />}

          {/* =========================================================================
             TAB: ROLES & PERMISSIONS WATCHTOWER
             ========================================================================= */}
          {activeTab === "Roles & Permissions" && <RolesPermissionsTab />}
        </div>
      </main>

      {/* =========================================================================
         EDIT INVENTORY PRODUCT MODAL
         ========================================================================= */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h4 className="text-base font-extrabold text-slate-900">Edit Enjoy-Mart Item</h4>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">Product Title</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">SKU Code</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.sku}
                    onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Stock Units</label>
                  <input
                    type="number"
                    required
                    value={editingProduct.units}
                    onChange={(e) => {
                      const units = Number(e.target.value);
                      const status = units === 0 ? "Out of stock" : units < 50 ? "Low Stock" : "In Stock";
                      setEditingProduct({ ...editingProduct, units, status });
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Warehouse Location</label>
                  <select
                    value={editingProduct.location}
                    onChange={(e) => setEditingProduct({ ...editingProduct, location: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900 focus:outline-none cursor-pointer"
                  >
                    <option value="Warehouse A (Central Hub)">Warehouse A (Central Hub)</option>
                    <option value="Warehouse B (Express Hub)">Warehouse B (Express Hub)</option>
                    <option value="Warehouse C (Global Imports)">Warehouse C (Global Imports)</option>
                    <option value="Warehouse D (Depot Hub)">Warehouse D (Depot Hub)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Status</label>
                  <select
                    value={editingProduct.status}
                    onChange={(e) => setEditingProduct({ ...editingProduct, status: e.target.value as InventoryProduct["status"] })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900 focus:outline-none cursor-pointer"
                  >
                    <option value="In Stock">In Stock</option>
                    <option value="Low Stock">Low Stock</option>
                    <option value="Out of stock">Out of stock</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Save className="w-3.5 h-3.5" /> Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
         ADD NEW PRODUCT MODAL
         ========================================================================= */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h4 className="text-base font-extrabold text-slate-900">Add Product to Enjoy-Mart</h4>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddNewProduct} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">Product Title</label>
                <input
                  type="text"
                  required
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  placeholder="e.g. Sony WH-1000XM5 Headphones"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">SKU Code</label>
                  <input
                    type="text"
                    required
                    value={newProduct.sku}
                    onChange={(e) => setNewProduct({ ...newProduct, sku: e.target.value })}
                    placeholder="e.g. EM-WH100"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900 placeholder:text-slate-400 uppercase focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Stock Units</label>
                  <input
                    type="number"
                    required
                    value={newProduct.units}
                    onChange={(e) => setNewProduct({ ...newProduct, units: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Category</label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900 focus:outline-none cursor-pointer"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Home & Living">Home & Living</option>
                    <option value="Sports & Outdoors">Sports & Outdoors</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Warehouse Location</label>
                  <select
                    value={newProduct.location}
                    onChange={(e) => setNewProduct({ ...newProduct, location: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900 focus:outline-none cursor-pointer"
                  >
                    <option value="Warehouse A (Central Hub)">Warehouse A (Central Hub)</option>
                    <option value="Warehouse B (Express Hub)">Warehouse B (Express Hub)</option>
                    <option value="Warehouse C (Global Imports)">Warehouse C (Global Imports)</option>
                    <option value="Warehouse D (Depot Hub)">Warehouse D (Depot Hub)</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" /> Add to Store Catalog
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Itemized Purchase Order Invoice Modal */}
      <PurchaseOrderModal
        po={selectedPoModal}
        onClose={() => setSelectedPoModal(null)}
      />

      {/* RBAC PERMISSION MATRIX MODAL */}
      {isPermissionsModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full border border-slate-200 p-6 sm:p-8 space-y-6 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-blue-50 text-blue-600">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    Role-Based Access Control (RBAC) Permission Matrix
                  </h3>
                  <p className="text-xs text-slate-500">
                    Sidebar module access and administrative authorization mapped across all user roles.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPermissionsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Matrix Table */}
            <div className="overflow-x-auto rounded-2xl border border-slate-200 text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    <th className="p-3.5">ERP Module / Feature</th>
                    {initialAdminRoles.map((role) => (
                      <th key={role.key} className="p-3.5 text-center">
                        <div className="font-extrabold text-slate-900">{role.title.split(" ")[0]}</div>
                        <div className="text-[10px] text-slate-400 font-medium">({role.initials})</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    { module: "Dashboard & Executive KPIs", tab: "Dashboard" },
                    { module: "Product Inventory & Stock", tab: "Inventory" },
                    { module: "Multi-Hub Warehouses", tab: "Warehouses" },
                    { module: "Factory Suppliers & Vendors", tab: "Suppliers" },
                    { module: "Purchase Orders & Restock", tab: "Purchase Orders" },
                    { module: "Fleet & Express Shipments", tab: "Shipments" },
                    { module: "Real-Time GPS Tracking", tab: "Tracking" },
                    { module: "Executive Reports & Analytics", tab: "Reports" },
                    { module: "Cash Flow & Expense Ledgers", tab: "Cash Flow" },
                    { module: "Customer Profiles & CRM", tab: "Customers" },
                    { module: "Global Store Settings & NBC KHQR", tab: "Settings" },
                  ].map((row) => (
                    <tr key={row.tab} className="hover:bg-slate-50/70 transition">
                      <td className="p-3.5 font-bold text-slate-800">
                        {row.module}
                      </td>
                      {initialAdminRoles.map((role) => {
                        const hasAccess = role.allowedTabs.includes(row.tab);
                        return (
                          <td key={role.key} className="p-3.5 text-center">
                            {hasAccess ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-extrabold text-[10px] border border-emerald-200">
                                <Check className="w-3 h-3 text-emerald-600" />
                                <span>Allowed</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-400 font-bold text-[10px]">
                                <Lock className="w-3 h-3 text-slate-400" />
                                <span>Locked</span>
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Quick Switch Role Inside Modal */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <span className="font-extrabold text-slate-900 block">
                  Active User Identity: {currentRole.userName}
                </span>
                <span className="text-slate-500 text-[11px]">
                  Current Role: <strong className="text-blue-600">{currentRole.title}</strong> ({currentRole.allowedTabs.length} of 11 modules permitted)
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {initialAdminRoles.map((r) => (
                  <button
                    key={r.key}
                    type="button"
                    onClick={() => {
                      handleSwitchRole(r.key);
                      setIsPermissionsModalOpen(false);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      currentRoleKey === r.key
                        ? "bg-blue-600 text-white shadow-xs"
                        : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200"
                    }`}
                  >
                    {r.title.split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
