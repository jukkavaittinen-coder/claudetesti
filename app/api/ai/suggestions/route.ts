import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getAuthUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

const client = new Anthropic();

export async function GET(req: NextRequest) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const db = getDb();
    const overdueCount = (db.prepare(
      "SELECT COUNT(*) as c FROM maintenance_tasks WHERE status='overdue' OR (status='scheduled' AND scheduled_date < date('now'))"
    ).get() as { c: number }).c;

    const expiringDocs = db.prepare(
      "SELECT name, expiry_date FROM documents WHERE expiry_date BETWEEN date('now') AND date('now', '+60 days')"
    ).all() as { name: string; expiry_date: string }[];

    const oldAssets = db.prepare(
      "SELECT name, category, purchase_date FROM assets WHERE purchase_date < date('now', '-10 years') LIMIT 5"
    ).all() as { name: string; category: string; purchase_date: string }[];

    const upcomingMaintenance = db.prepare(
      "SELECT title, scheduled_date, priority FROM maintenance_tasks WHERE status='scheduled' AND scheduled_date BETWEEN date('now') AND date('now', '+14 days') ORDER BY scheduled_date ASC LIMIT 5"
    ).all();

    const context = `Generate 4 concise, actionable management suggestions for a high-net-worth household.

Data:
- Overdue/upcoming maintenance tasks: ${overdueCount}
- Documents expiring in 60 days: ${JSON.stringify(expiringDocs)}
- Assets over 10 years old (may need attention): ${JSON.stringify(oldAssets)}
- Maintenance due in 2 weeks: ${JSON.stringify(upcomingMaintenance)}

Return ONLY valid JSON array. Each item: {"title": "short title", "description": "one sentence action", "priority": "high|medium|low", "category": "maintenance|document|asset|financial"}`;

    const response = await client.messages.create({
      model: "claude-opus-4-6",
      max_tokens: 512,
      thinking: { type: "adaptive" },
      output_config: { effort: "low" },
      messages: [{ role: "user", content: context }],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      return NextResponse.json([]);
    }

    const jsonMatch = textBlock.text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return NextResponse.json([]);

    const suggestions = JSON.parse(jsonMatch[0]);
    return NextResponse.json(suggestions);
  } catch (error) {
    console.error("AI suggestions error:", error);
    return NextResponse.json([]);
  }
}
