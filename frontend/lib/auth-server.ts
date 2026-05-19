import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "./jwt-server";

export interface CurrentUser {
  user_id: string;
  role: string;
  ecole_id: string;
}

export async function getCurrentUser(req: NextRequest): Promise<CurrentUser | null> {
  const auth = req.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  try {
    const payload = await verifyToken(auth.slice(7));
    return {
      user_id: payload.sub as string,
      role: payload.role as string,
      ecole_id: payload.ecole_id as string,
    };
  } catch {
    return null;
  }
}

export function unauthorized() {
  return NextResponse.json({ detail: "Token invalide ou expiré" }, { status: 401 });
}
