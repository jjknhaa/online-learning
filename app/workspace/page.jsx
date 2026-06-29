import React from "react";
import WelcomeBanner from "./_components/WelcomeBanner";
import CourseList from "./_components/CourseList";
import { db } from "@/config/db";
import { coursesTable, usersTable } from "@/config/schema";
import { eq, desc } from "drizzle-orm";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

async function Workspace() {
  // 1. Get the authenticated user's email from Clerk
  const user = await currentUser();
  const userEmail = user?.emailAddresses[0]?.emailAddress;

  if (!userEmail) {
    redirect("/"); // Kick out unauthenticated users
  }

  // 2. Look up the user's role in your Neon Database
  const dbUser = await db
    .select({ role: usersTable.role })
    .from(usersTable)
    .where(eq(usersTable.email, userEmail))
    .limit(1)
    .then((res) => res[0]);

  // 3. ADMIN REDIRECT GATEWAY: Bypass the layout entirely
  if (dbUser?.role === "admin" || user?.publicMetadata?.role === "admin") {
    redirect("/admin");
  }

  // 4. Fetch courses belonging to normal user, sorting latest first
  const initialCourses = await db
    .select()
    .from(coursesTable)
    .where(eq(coursesTable.userEmail, userEmail))
    .orderBy(desc(coursesTable.id));

  return (
    <div className="p-10">
      <WelcomeBanner />
      {/* 5. Send data down to the Client Component safely */}
      <CourseList initialCourses={initialCourses} />
    </div>
  );
}

export default Workspace;