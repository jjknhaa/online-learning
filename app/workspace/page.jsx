import React from "react";
import WelcomeBanner from "./_components/WelcomeBanner";
import CourseList from "./_components/CourseList";
import { db } from "@/config/db";
import { coursesTable } from "@/config/schema";
import { eq, desc } from "drizzle-orm";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

async function Workspace() {
  const user = await currentUser();
  if (!user) redirect("/");

  // 🔑 ROLE-BASED REDIRECTION: Check Clerk public metadata role attributes
  const userRole = user.publicMetadata?.role;
  
  if (userRole === "admin") {
    redirect("/admin");
  }

  const userEmail = user.emailAddresses[0]?.emailAddress;

  const initialCourses = await db
    .select()
    .from(coursesTable)
    .where(eq(coursesTable.userEmail, userEmail))
    .orderBy(desc(coursesTable.id));

  return (
    <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 md:p-10 space-y-6 sm:space-y-8">
      {/* Dashboard Header - The Welcome Banner is the primary focus */}
      <section className="animate-in fade-in duration-700">
        <WelcomeBanner />
      </section>

      {/* Main Dashboard Content */}
      <section>
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Your Courses</h2>
        </div>
        <CourseList initialCourses={initialCourses} />
      </section>
    </div>
  );
}

export default Workspace;