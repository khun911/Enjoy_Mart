"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  Lock,
  Check,
  Plus,
  Search,
  Users,
  KeyRound,
  CheckCircle2,
  Clock,
  UserPlus,
  Shield,
  Activity,
  X,
  Save,
} from "lucide-react";
import {
  initialAdminRoles,
  initialStaffMembers,
  initialRbacAuditLogs,
  AdminRole,
  AdminRoleKey,
  StaffMember,
} from "@/features/admin/data/adminData";

export default function RolesPermissionsTab() {
  const [activeSubTab, setActiveSubTab] = useState<
    "matrix" | "staff" | "roles" | "audit"
  >("matrix");

  const [roles, setRoles] = useState<AdminRole[]>(initialAdminRoles);
  const [staff, setStaff] = useState<StaffMember[]>(initialStaffMembers);
  const [searchStaff, setSearchStaff] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("All");
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  // Add Role Modal State
  const [isAddRoleOpen, setIsAddRoleOpen] = useState(false);
  const [newRoleTitle, setNewRoleTitle] = useState("");
  const [newRoleDesc, setNewRoleDesc] = useState("");
  const [newRoleBadge, setNewRoleBadge] = useState("Custom");
  const [selectedModules, setSelectedModules] = useState<string[]>([
    "Dashboard",
    "Inventory",
  ]);

  // Invite Staff Modal State
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteDept, setInviteDept] = useState("Operations & Store Management");
  const [inviteRole, setInviteRole] = useState<AdminRoleKey>("inventory_manager");

  const showToast = (msg: string) => {
    setFeedbackToast(msg);
    setTimeout(() => setFeedbackToast(null), 3000);
  };

  // Toggle module permission for a role in matrix
  const handleToggleModulePermission = (
    roleKey: AdminRoleKey,
    tabName: string
  ) => {
    setRoles((prev) =>
      prev.map((r) => {
        if (r.key === roleKey) {
          const hasTab = r.allowedTabs.includes(tabName);
          const updatedTabs = hasTab
            ? r.allowedTabs.filter((t) => t !== tabName)
            : [...r.allowedTabs, tabName];
          return { ...r, allowedTabs: updatedTabs };
        }
        return r;
      })
    );
    showToast(`Updated permission for role '${roleKey}' on module '${tabName}'`);
  };

  // Change staff role
  const handleChangeStaffRole = (staffId: string, newRoleKey: AdminRoleKey) => {
    setStaff((prev) =>
      prev.map((s) => (s.id === staffId ? { ...s, roleKey: newRoleKey } : s))
    );
    showToast("Staff role updated successfully!");
  };

  // Add custom role
  const handleCreateRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleTitle.trim()) return;

    const newKey = newRoleTitle.toLowerCase().replace(/\s+/g, "_") as AdminRoleKey;
    const createdRole: AdminRole = {
      key: newKey,
      title: newRoleTitle,
      badge: newRoleBadge || "Custom",
      userName: "Assigned Staff",
      initials: newRoleTitle.substring(0, 2).toUpperCase(),
      avatarBg: "bg-indigo-600 text-white",
      description: newRoleDesc || "Custom security access role created by administrator.",
      allowedTabs: selectedModules,
      permissions: {
        canViewInventory: selectedModules.includes("Inventory"),
        canEditInventory: selectedModules.includes("Inventory"),
        canManageSuppliers: selectedModules.includes("Suppliers"),
        canCreatePurchaseOrders: selectedModules.includes("Purchase Orders"),
        canDispatchShipments: selectedModules.includes("Shipments"),
        canViewFinancials: selectedModules.includes("Cash Flow"),
        canExportReports: selectedModules.includes("Reports"),
        canManageCustomers: selectedModules.includes("Customers"),
        canAccessSettings: selectedModules.includes("Settings"),
      },
    };

    setRoles([...roles, createdRole]);
    setIsAddRoleOpen(false);
    setNewRoleTitle("");
    setNewRoleDesc("");
    showToast(`Role '${newRoleTitle}' created successfully!`);
  };

  // Invite Staff
  const handleInviteStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim() || !inviteEmail.trim()) return;

    const newStaff: StaffMember = {
      id: `staff-${Date.now()}`,
      name: inviteName,
      email: inviteEmail,
      department: inviteDept,
      roleKey: inviteRole,
      twoFactorEnabled: false,
      lastLogin: "Never (Invite Sent)",
      status: "Pending Invite",
      avatarBg: "bg-teal-600 text-white",
      initials: inviteName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .substring(0, 2)
        .toUpperCase(),
    };

    setStaff([newStaff, ...staff]);
    setIsInviteOpen(false);
    setInviteName("");
    setInviteEmail("");
    showToast(`Invitation sent to ${inviteEmail}`);
  };

  const allModulesList = [
    { name: "Dashboard & Overview", tab: "Dashboard" },
    { name: "Product Inventory & Stock", tab: "Inventory" },
    { name: "Multi-Hub Warehouses", tab: "Warehouses" },
    { name: "Factory Suppliers & Vendors", tab: "Suppliers" },
    { name: "Purchase Orders & Restock", tab: "Purchase Orders" },
    { name: "Express Shipments & Fleet", tab: "Shipments" },
    { name: "Real-Time GPS Tracking", tab: "Tracking" },
    { name: "Executive Reports & Analytics", tab: "Reports" },
    { name: "Cash Flow & Ledger", tab: "Cash Flow" },
    { name: "Customer CRM & Reviews", tab: "Customers" },
    { name: "Global Store Settings & NBC", tab: "Settings" },
    { name: "Roles & Permissions Watchtower", tab: "Roles & Permissions" },
  ];

  const filteredStaff = staff.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchStaff.toLowerCase()) ||
      s.email.toLowerCase().includes(searchStaff.toLowerCase()) ||
      s.department.toLowerCase().includes(searchStaff.toLowerCase());
    const matchesRole = roleFilter === "All" || s.roleKey === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      {/* 1. HEADER OVERVIEW & QUICK ACTIONS */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-2xs">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-lg font-black text-slate-900 tracking-tight">
                Enterprise Roles & Permissions (RBAC) Watchtower
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Granular sidebar access tiers, module authorization matrix, and active staff security assignments.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsInviteOpen(true)}
            className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <UserPlus className="w-3.5 h-3.5 text-blue-600" />
            <span>Invite Staff Member</span>
          </button>
          <button
            type="button"
            onClick={() => setIsAddRoleOpen(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Custom Role</span>
          </button>
        </div>
      </div>

      {/* Toast Feedback */}
      {feedbackToast && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-2 animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedbackToast}</span>
        </div>
      )}

      {/* 2. STATS ROW */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Configured Roles</span>
            <Shield className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">
            {roles.length} Roles
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-medium">
            Standard enterprise access tiers
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Active Team Members</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">
            {staff.length} Users
          </div>
          <div className="text-[11px] text-emerald-600 mt-1 font-bold">
            100% Assigned to Roles
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>2FA Security Enforcement</span>
            <KeyRound className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">
            {Math.round(
              (staff.filter((s) => s.twoFactorEnabled).length / staff.length) * 100
            )}%
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-medium">
            Active on high-privilege roles
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Security Policy Version</span>
            <Activity className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">
            RBAC v2.6
          </div>
          <div className="text-[11px] text-emerald-600 mt-1 font-bold">
            Audit logging enabled
          </div>
        </div>
      </div>

      {/* 3. SUB-NAV PILLS */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-2xs text-xs font-bold">
        {[
          { id: "matrix", label: "Permission Allocation Matrix", icon: ShieldCheck },
          { id: "staff", label: "Staff Role Assignments", icon: Users },
          { id: "roles", label: "Role Profiles & Descriptions", icon: Shield },
          { id: "audit", label: "Security Audit Logs", icon: Clock },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id as typeof activeSubTab)}
              className={`px-4 py-2 rounded-xl transition flex items-center gap-2 cursor-pointer ${
                isActive
                  ? "bg-slate-900 text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* =========================================================================
         TAB PANEL: PERMISSION MATRIX
         ========================================================================= */}
      {activeSubTab === "matrix" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden space-y-4 p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h4 className="text-sm font-black text-slate-900">
                Interactive Sidebar Module Authorization Matrix
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Click any cell to toggle module permission for that role in real-time.
              </p>
            </div>
            <span className="text-[11px] font-bold text-slate-500 bg-slate-50 px-2.5 py-1 rounded-xl border border-slate-200 self-start sm:self-auto">
              Changes reflect immediately on sidebar
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  <th className="p-3.5">ERP Sidebar Module</th>
                  {roles.map((role) => (
                    <th key={role.key} className="p-3.5 text-center">
                      <span className="block font-black text-slate-900">{role.title.split(" ")[0]}</span>
                      <span className="text-[9px] text-slate-400 font-medium">({role.badge})</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allModulesList.map((row) => (
                  <tr key={row.tab} className="hover:bg-slate-50/80 transition">
                    <td className="p-3.5 font-bold text-slate-800">
                      {row.name}
                    </td>
                    {roles.map((role) => {
                      const hasAccess = role.allowedTabs.includes(row.tab);
                      const isSuperAdmin = role.key === "super_admin";

                      return (
                        <td key={role.key} className="p-3.5 text-center">
                          <button
                            type="button"
                            disabled={isSuperAdmin}
                            onClick={() =>
                              handleToggleModulePermission(role.key, row.tab)
                            }
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold transition ${
                              isSuperAdmin
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-not-allowed opacity-90"
                                : hasAccess
                                ? "bg-emerald-50 hover:bg-rose-50 text-emerald-700 hover:text-rose-700 border border-emerald-200 hover:border-rose-200 cursor-pointer"
                                : "bg-slate-100 hover:bg-emerald-50 text-slate-400 hover:text-emerald-700 border border-transparent hover:border-emerald-200 cursor-pointer"
                            }`}
                            title={
                              isSuperAdmin
                                ? "Super Admin permissions cannot be revoked"
                                : "Click to toggle permission"
                            }
                          >
                            {hasAccess ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-600" />
                                <span>Allowed</span>
                              </>
                            ) : (
                              <>
                                <Lock className="w-3 h-3 text-slate-400" />
                                <span>Locked</span>
                              </>
                            )}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
         TAB PANEL: STAFF ASSIGNMENTS
         ========================================================================= */}
      {activeSubTab === "staff" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="relative w-full sm:w-72">
              <input
                type="text"
                value={searchStaff}
                onChange={(e) => setSearchStaff(e.target.value)}
                placeholder="Search staff by name, email..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-3.5 text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500">Filter Role:</span>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="All">All Roles ({staff.length})</option>
                {roles.map((r) => (
                  <option key={r.key} value={r.key}>
                    {r.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Staff Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  <th className="p-3.5">Team Member</th>
                  <th className="p-3.5">Department</th>
                  <th className="p-3.5">Assigned Role</th>
                  <th className="p-3.5 text-center">2FA Status</th>
                  <th className="p-3.5">Last Active</th>
                  <th className="p-3.5 text-right">Account Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStaff.map((person) => {
                  return (
                    <tr key={person.id} className="hover:bg-slate-50/80 transition">
                      {/* Name & Email */}
                      <td className="p-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-full font-black text-xs flex items-center justify-center shrink-0 ${person.avatarBg}`}
                          >
                            {person.initials}
                          </div>
                          <div>
                            <div className="font-extrabold text-slate-900 text-xs">
                              {person.name}
                            </div>
                            <span className="text-[11px] text-slate-400">
                              {person.email}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Department */}
                      <td className="p-3.5 font-semibold text-slate-600">
                        {person.department}
                      </td>

                      {/* Assigned Role (Interactive Dropdown) */}
                      <td className="p-3.5">
                        <select
                          value={person.roleKey}
                          onChange={(e) =>
                            handleChangeStaffRole(
                              person.id,
                              e.target.value as AdminRoleKey
                            )
                          }
                          className="px-2.5 py-1 bg-white border border-slate-200 rounded-xl font-bold text-xs text-slate-800 shadow-2xs focus:outline-none focus:border-blue-600 cursor-pointer"
                        >
                          {roles.map((r) => (
                            <option key={r.key} value={r.key}>
                              {r.title}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* 2FA */}
                      <td className="p-3.5 text-center">
                        {person.twoFactorEnabled ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-extrabold text-[10px] border border-emerald-200">
                            <Check className="w-2.5 h-2.5 text-emerald-600" />
                            <span>Enabled</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-bold text-[10px] border border-amber-200">
                            <span>Pending Setup</span>
                          </span>
                        )}
                      </td>

                      {/* Last Active */}
                      <td className="p-3.5 text-slate-500 text-[11px] font-medium">
                        {person.lastLogin}
                      </td>

                      {/* Status */}
                      <td className="p-3.5 text-right">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                            person.status === "Active"
                              ? "bg-blue-50 text-blue-700 border border-blue-200"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {person.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
         TAB PANEL: ROLE PROFILES
         ========================================================================= */}
      {activeSubTab === "roles" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {roles.map((r) => {
            const memberCount = staff.filter((s) => s.roleKey === r.key).length;

            return (
              <div
                key={r.key}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:shadow-md transition flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-9 h-9 rounded-xl font-black text-xs flex items-center justify-center shrink-0 ${r.avatarBg}`}
                      >
                        {r.initials}
                      </div>
                      <div>
                        <h4 className="font-extrabold text-sm text-slate-900 leading-tight">
                          {r.title}
                        </h4>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {memberCount} assigned {memberCount === 1 ? "user" : "users"}
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                      {r.badge}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 mt-3 leading-relaxed">
                    {r.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-500">Authorized Modules:</span>
                    <span className="font-black text-blue-600">
                      {r.allowedTabs.length} of {allModulesList.length}
                    </span>
                  </div>

                  {/* Module pills */}
                  <div className="flex flex-wrap gap-1">
                    {r.allowedTabs.map((tab) => (
                      <span
                        key={tab}
                        className="text-[10px] font-bold px-2 py-0.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700"
                      >
                        {tab}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* =========================================================================
         TAB PANEL: SECURITY AUDIT TRAIL
         ========================================================================= */}
      {activeSubTab === "audit" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h4 className="text-sm font-black text-slate-900">
                RBAC Security Access Audit Log
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Immutable security logs of administrative role assignments and permission policy changes.
              </p>
            </div>
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl border border-emerald-200 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Ledger Active
            </span>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {initialRbacAuditLogs.map((log) => (
              <div
                key={log.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/80 px-2 rounded-xl transition"
              >
                <div className="space-y-0.5">
                  <div className="font-extrabold text-slate-900 flex items-center gap-2">
                    <span>{log.action}</span>
                    <span className="text-[10px] font-bold bg-blue-50 text-blue-600 px-2 py-0.2 rounded-md border border-blue-200">
                      {log.targetRole}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    By <strong className="text-slate-600">{log.actor}</strong> • IP: {log.ipAddress}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[11px] font-medium text-slate-400">
                    {log.timestamp}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {log.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
         MODAL: CREATE CUSTOM ROLE
         ========================================================================= */}
      {isAddRoleOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
                <h4 className="text-base font-black text-slate-900">
                  Create Custom Admin Role
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setIsAddRoleOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateRole} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Role Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Regional Store Supervisor"
                  value={newRoleTitle}
                  onChange={(e) => setNewRoleTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Role Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Explain responsibilities and scope..."
                  value={newRoleDesc}
                  onChange={(e) => setNewRoleDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Badge Label
                </label>
                <input
                  type="text"
                  placeholder="e.g. Branch Ops"
                  value={newRoleBadge}
                  onChange={(e) => setNewRoleBadge(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Select Permitted Sidebar Modules:
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-44 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-200">
                  {allModulesList.map((m) => {
                    const isChecked = selectedModules.includes(m.tab);
                    return (
                      <label
                        key={m.tab}
                        className="flex items-center gap-2 p-1.5 bg-white rounded-lg border border-slate-200/80 cursor-pointer text-[11px] font-bold text-slate-700"
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedModules([...selectedModules, m.tab]);
                            } else {
                              setSelectedModules(
                                selectedModules.filter((t) => t !== m.tab)
                              );
                            }
                          }}
                          className="accent-blue-600 rounded"
                        />
                        <span className="truncate">{m.name.split(" ")[0]}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddRoleOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Role</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
         MODAL: INVITE STAFF MEMBER
         ========================================================================= */}
      {isInviteOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-blue-600" />
                <h4 className="text-base font-black text-slate-900">
                  Invite Staff Member
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setIsInviteOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleInviteStaff} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sothea Chan"
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Corporate Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="sothea.chan@enjoymart.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Department
                </label>
                <input
                  type="text"
                  placeholder="e.g. Inventory & Warehouse Ops"
                  value={inviteDept}
                  onChange={(e) => setInviteDept(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Assign Initial Role
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as AdminRoleKey)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-blue-600 cursor-pointer"
                >
                  {roles.map((r) => (
                    <option key={r.key} value={r.key}>
                      {r.title} ({r.badge})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsInviteOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Send Invitation</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
