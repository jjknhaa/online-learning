import { NextResponse } from "next/server";
import { db } from "@/config/db";
import { usersTable } from "@/config/schema";
import { eq, asc } from "drizzle-orm";
import { getAuth, currentUser } from "@clerk/nextjs/server";

// 1. GET ALL USERS (Admin Only)
export async function GET(req) {
  try {
    const { sessionClaims } = getAuth(req);
    
    // Check Clerk token claims first
    let userRole = sessionClaims?.publicMetadata?.role || sessionClaims?.metadata?.role;

    // 🔄 FALLBACK GATE: If Clerk token is stale/undefined, verify directly via Neon DB
    if (!userRole) {
      const user = await currentUser();
      const userEmail = user?.primaryEmailAddress?.emailAddress;
      
      if (userEmail) {
        const dbUser = await db
          .select({ role: usersTable.role })
          .from(usersTable)
          .where(eq(usersTable.email, userEmail))
          .limit(1)
          .then((res) => res[0]);
          
        userRole = dbUser?.role;
      }
    }

    // Hardened security check
    if (userRole !== "admin") {
      console.log(`❌ Admin authorization rejected. Attempted role: ${userRole}`);
      return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 403 });
    }

    // Success: Fetch data from Neon Postgres
    const allUsers = await db.select().from(usersTable).orderBy(asc(usersTable.id));
    return NextResponse.json({ success: true, users: allUsers });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// 2. UPDATE ROLE OR DELETE USER (Admin Only)
export async function POST(req) {
  try {
    const { sessionClaims } = getAuth(req);
    let userRole = sessionClaims?.publicMetadata?.role || sessionClaims?.metadata?.role;

    // 🔄 FALLBACK GATE
    if (!userRole) {
      const user = await currentUser();
      const userEmail = user?.primaryEmailAddress?.emailAddress;
      if (userEmail) {
        const dbUser = await db
          .select({ role: usersTable.role })
          .from(usersTable)
          .where(eq(usersTable.email, userEmail))
          .limit(1)
          .then((res) => res[0]);
        userRole = dbUser?.role;
      }
    }

    if (userRole !== "admin") {
      return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 403 });
    }

    const { action, userId, targetRole } = await req.json();

    if (action === "UPDATE_ROLE") {
      await db.update(usersTable)
        .set({ role: targetRole })
        .where(eq(usersTable.id, userId));
      return NextResponse.json({ success: true, message: "Role updated successfully" });
    }

    if (action === "DELETE_USER") {
      await db.delete(usersTable).where(eq(usersTable.id, userId));
      return NextResponse.json({ success: true, message: "User deleted from system" });
    }

    return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}