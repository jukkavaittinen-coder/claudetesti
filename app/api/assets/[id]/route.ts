import { NextRequest, NextResponse } from "next/server";
import { getDb, rowToAsset } from "@/lib/db";
import { getAuthUser, canWrite, canDelete } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const db = getDb();
  const row = db.prepare(`
    SELECT a.*, p.name as property_name FROM assets a
    LEFT JOIN properties p ON a.property_id = p.id WHERE a.id = ?
  `).get(id) as Record<string, unknown> | undefined;
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(rowToAsset(row));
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
    UPDATE assets SET property_id=?, name=?, category=?, description=?, brand=?, model=?,
      serial_number=?, purchase_price=?, current_value=?, purchase_date=?, condition=?,
      location=?, insurance_provider=?, insurance_policy_number=?, warranty_expiry=?,
      image_url=?, notes=?, updated_at=?
    WHERE id=?
  `).run(
    body.propertyId || null, body.name, body.category,
    body.description || null, body.brand || null, body.model || null,
    body.serialNumber || null, body.purchasePrice || null, body.currentValue || null,
    body.purchaseDate || null, body.condition || "good", body.location || null,
    body.insuranceProvider || null, body.insurancePolicyNumber || null,
    body.warrantyExpiry || null, body.imageUrl || null, body.notes || null, now, id
  );

  const row = db.prepare(`
    SELECT a.*, p.name as property_name FROM assets a
    LEFT JOIN properties p ON a.property_id = p.id WHERE a.id = ?
  `).get(id) as Record<string, unknown>;
  return NextResponse.json(rowToAsset(row));
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canDelete(authUser.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const db = getDb();
  db.prepare("DELETE FROM assets WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
