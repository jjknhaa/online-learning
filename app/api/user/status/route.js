import { NextResponse } from "next/server";
import { db } from "@/config/db";
import { usersTable } from "@/config/schema";
import { eq } from "drizzle-orm";
import { currentUser } from "@clerk/nextjs/server";

export async function GET() {
  try {
    // 1. Fetch authenticated session details from Clerk server-side
    const user = await currentUser();
    const userEmail = user?.primaryEmailAddress?.emailAddress;

    if (!userEmail) {
      return NextResponse.json(
        { isSubscriber: false, isTeacher: false, isAdmin: false, role: "student" }, 
        { status: 401 }
      );
    }

    // 2. Read administrative access metadata explicitly injected into Clerk
    const clerkMetadataRole = user?.publicMetadata?.role; // 'admin'
    const isClerkAdmin = clerkMetadataRole === "admin";

    // 3. Lookup existing profile record inside Neon Postgres
    const dbUser = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, userEmail))
      .limit(1);

    // Default fallbacks if profile has not fired an initial user sync sequence yet
    if (dbUser.length === 0) {
      return NextResponse.json({ 
        isSubscriber: false, 
        isTeacher: false, 
        isAdmin: isClerkAdmin, 
        role: clerkMetadataRole || "student" 
      });
    }

    let userData = dbUser[0];

    // 🍏 COMPATIBILITY GATE: If Clerk claims they are admin, but DB row hasn't updated yet,
    // automatically sync the database role without manual intervention.
    if (isClerkAdmin && userData.role !== "admin") {
      const updatedUser = await db
        .update(usersTable)
        .set({ role: "admin" })
        .where(eq(usersTable.email, userEmail))
        .returning();
      
      if (updatedUser.length > 0) {
        userData = updatedUser[0];
      }
    }

    // 4. Return clean permission boolean tracks to your frontend views
    return NextResponse.json({
      isSubscriber: userData.subscriptionId !== null && userData.subscriptionId !== "",
      isTeacher: userData.role === 'teacher',
      isAdmin: userData.role === 'admin',
      role: userData.role
    });
    
  } catch (error) {
    console.error("❌ Error fetching user permissions status:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}