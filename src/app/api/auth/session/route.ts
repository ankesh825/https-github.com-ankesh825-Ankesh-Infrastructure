import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";

/** Silent session probe for public header chrome (always returns HTTP 200 to prevent 401 console errors). */
export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({
    authenticated: Boolean(user),
    user: user ? { id: user.id, name: user.name, email: user.email, roles: user.roles } : null,
  });
}

