import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { User, UserRole } from "./types";

const JWT_SECRET = process.env.JWT_SECRET || "change-this-secret";

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(user: User): string {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export function verifyToken(token: string): { id: string; email: string; role: UserRole; name: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { id: string; email: string; role: UserRole; name: string };
  } catch {
    return null;
  }
}

export async function getAuthUser(req?: NextRequest): Promise<{ id: string; email: string; role: UserRole; name: string } | null> {
  let token: string | undefined;

  if (req) {
    const authHeader = req.headers.get("authorization");
    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.slice(7);
    }
    if (!token) {
      token = req.cookies.get("auth_token")?.value;
    }
  } else {
    const cookieStore = await cookies();
    token = cookieStore.get("auth_token")?.value;
  }

  if (!token) return null;
  return verifyToken(token);
}

export function canRead(role: UserRole): boolean {
  return ["owner", "manager", "staff", "viewer"].includes(role);
}

export function canWrite(role: UserRole): boolean {
  return ["owner", "manager"].includes(role);
}

export function canDelete(role: UserRole): boolean {
  return ["owner"].includes(role);
}

export function canManageUsers(role: UserRole): boolean {
  return role === "owner";
}

export function requireAuth(role: UserRole, requiredPermission: "read" | "write" | "delete" | "manage"): boolean {
  switch (requiredPermission) {
    case "read": return canRead(role);
    case "write": return canWrite(role);
    case "delete": return canDelete(role);
    case "manage": return canManageUsers(role);
    default: return false;
  }
}
