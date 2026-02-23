"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clsx } from "clsx";
import {
  Home, Building2, Package, Users, FileText, Wrench,
  FolderOpen, Bot, Settings, LogOut, ChevronLeft, ChevronRight
} from "lucide-react";
import { useState } from "react";

const navItems = [
  { href: "/dashboard", icon: Home, label: "Dashboard" },
  { href: "/properties", icon: Building2, label: "Properties" },
  { href: "/assets", icon: Package, label: "Assets" },
  { href: "/people", icon: Users, label: "People" },
  { href: "/documents", icon: FileText, label: "Documents" },
  { href: "/maintenance", icon: Wrench, label: "Maintenance" },
  { href: "/projects", icon: FolderOpen, label: "Projects" },
  { href: "/ai-assistant", icon: Bot, label: "AI Assistant" },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <aside className={clsx(
      "flex flex-col bg-stone-900 text-stone-100 transition-all duration-300 h-screen sticky top-0",
      collapsed ? "w-16" : "w-64"
    )}>
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-stone-700">
        {!collapsed && (
          <div>
            <h1 className="text-lg font-bold text-white">EstateHub</h1>
            <p className="text-xs text-stone-400">Asset Management</p>
          </div>
        )}
        {collapsed && (
          <div className="w-8 h-8 bg-stone-700 rounded-lg flex items-center justify-center mx-auto">
            <span className="text-sm font-bold text-white">E</span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 rounded hover:bg-stone-700 text-stone-400 hover:text-white ml-auto"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-stone-700 text-white"
                  : "text-stone-400 hover:bg-stone-800 hover:text-white"
              )}
              title={collapsed ? label : undefined}
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              {!collapsed && <span>{label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom actions */}
      <div className="px-2 py-3 border-t border-stone-700 space-y-1">
        <Link
          href="/settings"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-stone-400 hover:bg-stone-800 hover:text-white transition-colors"
          title={collapsed ? "Settings" : undefined}
        >
          <Settings className="h-5 w-5 flex-shrink-0" />
          {!collapsed && <span>Settings</span>}
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-stone-400 hover:bg-red-900 hover:text-white transition-colors"
          title={collapsed ? "Sign out" : undefined}
        >
          <LogOut className="h-5 w-5 flex-shrink-0" />
          {!collapsed && <span>Sign out</span>}
        </button>
      </div>
    </aside>
  );
}
