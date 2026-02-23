import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getAuthUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();

  const totalProperties = (db.prepare("SELECT COUNT(*) as c FROM properties").get() as { c: number }).c;
  const totalAssets = (db.prepare("SELECT COUNT(*) as c FROM assets").get() as { c: number }).c;
  const totalStaff = (db.prepare("SELECT COUNT(*) as c FROM people WHERE type='staff' AND is_active=1").get() as { c: number }).c;
  const totalVendors = (db.prepare("SELECT COUNT(*) as c FROM people WHERE type='vendor' AND is_active=1").get() as { c: number }).c;
  const pendingMaintenance = (db.prepare("SELECT COUNT(*) as c FROM maintenance_tasks WHERE status IN ('scheduled','in_progress','overdue')").get() as { c: number }).c;
  const activeProjects = (db.prepare("SELECT COUNT(*) as c FROM projects WHERE status IN ('planning','in_progress')").get() as { c: number }).c;

  const thirtyDays = new Date();
  thirtyDays.setDate(thirtyDays.getDate() + 30);
  const upcomingDocumentExpiries = (db.prepare(
    "SELECT COUNT(*) as c FROM documents WHERE expiry_date IS NOT NULL AND expiry_date <= ? AND expiry_date >= date('now')"
  ).get(thirtyDays.toISOString().slice(0, 10)) as { c: number }).c;

  const portfolioResult = db.prepare(
    "SELECT COALESCE(SUM(current_value), 0) as total FROM properties"
  ).get() as { total: number };
  const assetValueResult = db.prepare(
    "SELECT COALESCE(SUM(current_value), 0) as total FROM assets"
  ).get() as { total: number };

  const recentMaintenance = db.prepare(`
    SELECT m.id, m.title, m.status, m.priority, m.scheduled_date, p.name as property_name
    FROM maintenance_tasks m
    LEFT JOIN properties p ON m.property_id = p.id
    WHERE m.status NOT IN ('completed', 'cancelled')
    ORDER BY m.scheduled_date ASC LIMIT 5
  `).all();

  const recentProjects = db.prepare(`
    SELECT pr.id, pr.name, pr.status, pr.progress, pr.end_date, p.name as property_name
    FROM projects pr
    LEFT JOIN properties p ON pr.property_id = p.id
    WHERE pr.status IN ('planning', 'in_progress')
    ORDER BY pr.updated_at DESC LIMIT 5
  `).all();

  return NextResponse.json({
    totalProperties,
    totalAssets,
    totalStaff,
    totalVendors,
    pendingMaintenance,
    activeProjects,
    upcomingDocumentExpiries,
    totalPortfolioValue: portfolioResult.total + assetValueResult.total,
    recentMaintenance,
    recentProjects,
  });
}
