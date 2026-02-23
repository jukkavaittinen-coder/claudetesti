import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getDb, rowToProperty } from "@/lib/db";
import { getAuthUser, canWrite } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const rows = db.prepare("SELECT * FROM properties ORDER BY name ASC").all() as Record<string, unknown>[];
  return NextResponse.json(rows.map(rowToProperty));
}

export async function POST(req: NextRequest) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canWrite(authUser.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const id = uuidv4();
    const now = new Date().toISOString();

    const db = getDb();
    db.prepare(`
      INSERT INTO properties (id, name, type, address, city, state, country,
        purchase_price, current_value, purchase_date, square_footage,
        bedrooms, bathrooms, year_built, insurance_provider,
        insurance_policy_number, insurance_expiry, notes, image_url,
        created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, body.name, body.type, body.address, body.city, body.state,
      body.country || "USA", body.purchasePrice || null, body.currentValue || null,
      body.purchaseDate || null, body.squareFootage || null, body.bedrooms || null,
      body.bathrooms || null, body.yearBuilt || null, body.insuranceProvider || null,
      body.insurancePolicyNumber || null, body.insuranceExpiry || null,
      body.notes || null, body.imageUrl || null, now, now
    );

    const row = db.prepare("SELECT * FROM properties WHERE id = ?").get(id) as Record<string, unknown>;
    return NextResponse.json(rowToProperty(row), { status: 201 });
  } catch (error) {
    console.error("Create property error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
