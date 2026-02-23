"use client";
import { useEffect, useState } from "react";
import { Building2, Package, Users, Wrench, FolderOpen, FileText, TrendingUp, AlertTriangle, Sparkles } from "lucide-react";
import { Card, CardBody } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import Link from "next/link";

interface DashboardData {
  totalProperties: number;
  totalAssets: number;
  totalStaff: number;
  totalVendors: number;
  pendingMaintenance: number;
  activeProjects: number;
  upcomingDocumentExpiries: number;
  totalPortfolioValue: number;
  recentMaintenance: Array<{ id: string; title: string; status: string; priority: string; scheduled_date: string; property_name: string }>;
  recentProjects: Array<{ id: string; name: string; status: string; progress: number; end_date: string; property_name: string }>;
}

interface Suggestion {
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
  category: string;
}

function StatCard({ icon: Icon, label, value, sub, href, color }: {
  icon: React.ElementType; label: string; value: string | number; sub?: string; href: string; color: string;
}) {
  return (
    <Link href={href}>
      <Card hover className="p-5">
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-xl ${color}`}>
            <Icon className="h-6 w-6 text-white" />
          </div>
          <div>
            <p className="text-sm text-stone-500 font-medium">{label}</p>
            <p className="text-2xl font-bold text-stone-900 mt-0.5">{value}</p>
            {sub && <p className="text-xs text-stone-400 mt-0.5">{sub}</p>}
          </div>
        </div>
      </Card>
    </Link>
  );
}

function formatCurrency(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`;
  return `$${n.toFixed(0)}`;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard").then(r => r.json()).then(setData);
    fetch("/api/ai/suggestions")
      .then(r => r.json())
      .then(setSuggestions)
      .finally(() => setLoadingSuggestions(false));
  }, []);

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-stone-700" />
      </div>
    );
  }

  const priorityColor: Record<string, string> = {
    high: "bg-red-50 border-red-200 text-red-800",
    medium: "bg-amber-50 border-amber-200 text-amber-800",
    low: "bg-green-50 border-green-200 text-green-800",
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Dashboard</h1>
        <p className="text-stone-500 mt-1">Welcome back. Here&apos;s your portfolio overview.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Building2} label="Properties" value={data.totalProperties} href="/properties" color="bg-stone-700" />
        <StatCard icon={Package} label="Assets" value={data.totalAssets} href="/assets" color="bg-amber-600" />
        <StatCard icon={Users} label="Staff & Vendors" value={data.totalStaff + data.totalVendors} sub={`${data.totalStaff} staff · ${data.totalVendors} vendors`} href="/people" color="bg-blue-600" />
        <StatCard icon={TrendingUp} label="Portfolio Value" value={formatCurrency(data.totalPortfolioValue)} href="/properties" color="bg-emerald-600" />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard icon={Wrench} label="Pending Maintenance" value={data.pendingMaintenance} href="/maintenance" color={data.pendingMaintenance > 0 ? "bg-orange-500" : "bg-stone-700"} />
        <StatCard icon={FolderOpen} label="Active Projects" value={data.activeProjects} href="/projects" color="bg-purple-600" />
        <StatCard icon={FileText} label="Expiring Documents" value={data.upcomingDocumentExpiries} sub="Next 30 days" href="/documents" color={data.upcomingDocumentExpiries > 0 ? "bg-red-500" : "bg-stone-700"} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* AI Suggestions */}
        <Card className="lg:col-span-1">
          <div className="px-5 py-4 border-b border-stone-100 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber-500" />
            <h2 className="font-semibold text-stone-900">AI Suggestions</h2>
          </div>
          <div className="p-4 space-y-3">
            {loadingSuggestions ? (
              <div className="space-y-2">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-16 bg-stone-100 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : suggestions.length === 0 ? (
              <p className="text-sm text-stone-500 text-center py-4">No suggestions at this time.</p>
            ) : (
              suggestions.map((s, i) => (
                <div key={i} className={`p-3 rounded-lg border text-sm ${priorityColor[s.priority] || priorityColor.medium}`}>
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium">{s.title}</p>
                    <span className="capitalize text-xs opacity-70 flex-shrink-0">{s.priority}</span>
                  </div>
                  <p className="text-xs mt-1 opacity-80">{s.description}</p>
                </div>
              ))
            )}
            <Link href="/ai-assistant" className="block text-center text-xs text-stone-500 hover:text-stone-800 pt-2">
              Chat with AI assistant →
            </Link>
          </div>
        </Card>

        {/* Upcoming Maintenance */}
        <Card className="lg:col-span-1">
          <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              <h2 className="font-semibold text-stone-900">Upcoming Maintenance</h2>
            </div>
            <Link href="/maintenance" className="text-xs text-stone-500 hover:text-stone-800">View all</Link>
          </div>
          <div className="p-4 space-y-3">
            {data.recentMaintenance.length === 0 ? (
              <p className="text-sm text-stone-500 text-center py-4">No pending tasks.</p>
            ) : (
              data.recentMaintenance.map((task) => (
                <div key={task.id} className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-stone-800 truncate">{task.title}</p>
                    <p className="text-xs text-stone-400">{task.property_name} · {task.scheduled_date}</p>
                  </div>
                  <Badge variant={statusBadgeVariant(task.priority)}>{task.priority}</Badge>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Active Projects */}
        <Card className="lg:col-span-1">
          <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderOpen className="h-5 w-5 text-purple-500" />
              <h2 className="font-semibold text-stone-900">Active Projects</h2>
            </div>
            <Link href="/projects" className="text-xs text-stone-500 hover:text-stone-800">View all</Link>
          </div>
          <div className="p-4 space-y-4">
            {data.recentProjects.length === 0 ? (
              <p className="text-sm text-stone-500 text-center py-4">No active projects.</p>
            ) : (
              data.recentProjects.map((project) => (
                <div key={project.id}>
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium text-stone-800 truncate flex-1">{project.name}</p>
                    <span className="text-xs text-stone-500 ml-2">{project.progress}%</span>
                  </div>
                  <div className="w-full bg-stone-100 rounded-full h-1.5">
                    <div
                      className="bg-purple-500 h-1.5 rounded-full"
                      style={{ width: `${project.progress || 0}%` }}
                    />
                  </div>
                  <p className="text-xs text-stone-400 mt-1">{project.property_name}</p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
