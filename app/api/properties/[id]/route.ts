import { NextRequest, NextResponse } from "next/server";
import { getDb, rowToProperty } from "@/lib/db";
import { getAuthUser, canWrite, canDelete } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const db = getDb();
  const row = db.prepare("SELECT * FROM properties WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json(rowToProperty(row));
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canWrite(authUser.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const body = await req.json();
  const now = new Date().toISOString();

  const db = getDb();
  db.prepare(`
    UPDATE properties SET name=?, type=?, address=?, city=?, state=?, country=?,
      purchase_price=?, current_value=?, purchase_date=?, square_footage=?,
      bedrooms=?, bathrooms=?, year_built=?, insurance_provider=?,
      insurance_policy_number=?, insurance_expiry=?, notes=?, image_url=?, updated_at=?
    WHERE id=?
  `).run(
    body.name, body.type, body.address, body.city, body.state,
    body.country || "USA", body.purchasePrice || null, body.currentValue || null,
    body.purchaseDate || null, body.squareFootage || null, body.bedrooms || null,
    body.bathrooms || null, body.yearBuilt || null, body.insuranceProvider || null,
    body.insurancePolicyNumber || null, body.insuranceExpiry || null,
    body.notes || null, body.imageUrl || null, now, id
  );

  const row = db.prepare("SELECT * FROM properties WHERE id = ?").get(id) as Record<string, unknown>;
  return NextResponse.json(rowToProperty(row));
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canDelete(authUser.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const db = getDb();
  db.prepare("DELETE FROM properties WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
