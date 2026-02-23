"use client";
import { useEffect, useState } from "react";
import { Settings, Shield, User } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";

interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

const PERMISSIONS: Record<string, { read: boolean; write: boolean; delete: boolean; manage: boolean }> = {
  owner: { read: true, write: true, delete: true, manage: true },
  manager: { read: true, write: true, delete: false, manage: false },
  staff: { read: true, write: false, delete: false, manage: false },
  viewer: { read: true, write: false, delete: false, manage: false },
};

export default function SettingsPage() {
  const [user, setUser] = useState<CurrentUser | null>(null);

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(setUser);
  }, []);

  return (
    <div>
      <PageHeader title="Settings" description="Account and system configuration" icon={Settings} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Profile */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-stone-500" />
              <h2 className="font-semibold text-stone-900">Your account</h2>
            </div>
          </CardHeader>
          <CardBody>
            {user ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-stone-800 flex items-center justify-center text-white text-xl font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-stone-900 text-lg">{user.name}</p>
                    <p className="text-stone-500 text-sm">{user.email}</p>
                    <Badge variant={statusBadgeVariant(user.role)} className="mt-1">{user.role}</Badge>
                  </div>
                </div>
                <div className="text-xs text-stone-400 border-t pt-3">
                  Member since {new Date(user.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                </div>
              </div>
            ) : (
              <div className="h-20 animate-pulse bg-stone-100 rounded-lg" />
            )}
          </CardBody>
        </Card>

        {/* Permissions Reference */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-stone-500" />
              <h2 className="font-semibold text-stone-900">Permission levels</h2>
            </div>
          </CardHeader>
          <CardBody className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100">
                  <th className="px-4 py-2 text-left text-stone-500 font-medium">Role</th>
                  <th className="px-4 py-2 text-center text-stone-500 font-medium">Read</th>
                  <th className="px-4 py-2 text-center text-stone-500 font-medium">Write</th>
                  <th className="px-4 py-2 text-center text-stone-500 font-medium">Delete</th>
                  <th className="px-4 py-2 text-center text-stone-500 font-medium">Manage</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(PERMISSIONS).map(([role, perms]) => (
                  <tr key={role} className="border-b border-stone-50 last:border-0">
                    <td className="px-4 py-2.5">
                      <Badge variant={statusBadgeVariant(role)}>{role}</Badge>
                    </td>
                    {(["read", "write", "delete", "manage"] as const).map(p => (
                      <td key={p} className="px-4 py-2.5 text-center">
                        {perms[p] ? (
                          <span className="text-green-600 font-bold">✓</span>
                        ) : (
                          <span className="text-stone-300">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </CardBody>
        </Card>

        {/* AI Features */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <h2 className="font-semibold text-stone-900">AI Features</h2>
          </CardHeader>
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { title: "Smart Suggestions", desc: "AI analyzes your portfolio daily and surfaces actionable insights on maintenance, documents, and asset management.", icon: "✨" },
                { title: "AI Chat Assistant", desc: "Chat with Claude to get advice on property management, maintenance scheduling, vendor selection, and more.", icon: "💬" },
                { title: "Context-Aware", desc: "The AI has access to your full portfolio data — properties, assets, maintenance history, and documents — for relevant responses.", icon: "🎯" },
              ].map(f => (
                <div key={f.title} className="p-4 bg-stone-50 rounded-xl">
                  <div className="text-2xl mb-2">{f.icon}</div>
                  <h3 className="font-semibold text-stone-800 mb-1">{f.title}</h3>
                  <p className="text-sm text-stone-500">{f.desc}</p>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
