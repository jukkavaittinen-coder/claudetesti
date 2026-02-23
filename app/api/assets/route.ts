import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getDb, rowToAsset } from "@/lib/db";
import { getAuthUser, canWrite } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const rows = db.prepare(`
    SELECT a.*, p.name as property_name
    FROM assets a
    LEFT JOIN properties p ON a.property_id = p.id
    ORDER BY a.name ASC
  `).all() as Record<string, unknown>[];
  return NextResponse.json(rows.map(rowToAsset));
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
      INSERT INTO assets (id, property_id, name, category, description, brand, model,
        serial_number, purchase_price, current_value, purchase_date, condition,
        location, insurance_provider, insurance_policy_number, warranty_expiry,
        image_url, notes, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, body.propertyId || null, body.name, body.category,
      body.description || null, body.brand || null, body.model || null,
      body.serialNumber || null, body.purchasePrice || null, body.currentValue || null,
      body.purchaseDate || null, body.condition || "good", body.location || null,
      body.insuranceProvider || null, body.insurancePolicyNumber || null,
      body.warrantyExpiry || null, body.imageUrl || null, body.notes || null, now, now
    );

    const row = db.prepare(`
      SELECT a.*, p.name as property_name FROM assets a
      LEFT JOIN properties p ON a.property_id = p.id WHERE a.id = ?
    `).get(id) as Record<string, unknown>;
    return NextResponse.json(rowToAsset(row), { status: 201 });
  } catch (error) {
    console.error("Create asset error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
