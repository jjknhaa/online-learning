import { NextResponse } from "next/server";
import { db } from "@/config/db";
import { courseProgressTable, coursesTable, chapterContentTable } from "@/config/schema"; 
import { currentUser } from "@clerk/nextjs/server"; 
import { eq, and, sql } from "drizzle-orm";

export async function GET(req) {
  try {
    // 1. Fetch the complete profile data securely from Clerk
    const user = await currentUser();
    
    if (!user || !user.id) {
      return NextResponse.json({ success: false, error: "Unauthorized access: Invalid session" }, { status: 401 });
    }

    // Safely extract the primary email address
    const userEmail = user.primaryEmailAddress?.emailAddress || "";

    if (!userEmail) {
      console.error(" Clerk Error: No primary email found for authenticated user ID:", user.id);
      return NextResponse.json({ success: false, error: "No email address linked to this profile account." }, { status: 400 });
    }

    console.log(`Fetching synchronized records for email: ${userEmail}`);

    // 2. Query the PostgreSQL database using Drizzle
    // We count distinct chapterId rows from chapterContentTable matching the course
    const userCourses = await db
      .select({
        course: coursesTable,
        progress: courseProgressTable,
        generatedChaptersCount: sql`count(distinct ${chapterContentTable.chapterId})`.mapWith(Number)
      })
      .from(coursesTable)
      .leftJoin(
        courseProgressTable,
        and(
          eq(courseProgressTable.courseId, coursesTable.cid),
          eq(courseProgressTable.userId, userEmail) 
        )
      )
      .leftJoin(
        chapterContentTable,
        eq(chapterContentTable.courseId, coursesTable.cid)
      )
      .where(eq(coursesTable.userEmail, userEmail))
      // Grouping by primary keys ensures PostgreSQL safely runs aggregate count calculations
      .groupBy(coursesTable.id, courseProgressTable.id);

    // 3. Map records to calculate completion percentages
    const updatedCourses = userCourses.map(({ course, progress, generatedChaptersCount }) => {
      const totalChapters = course.noOfChapters || 1;
      const actualGenerated = generatedChaptersCount || 0;
      
      // Calculate percentage based on actual generated chapters count
      const calculatedPercentage = Math.min(
        Math.round((actualGenerated / totalChapters) * 100), 
        100
      );

      return {
        ...course,
        progressPercent: calculatedPercentage,
        totalQuestions: progress?.totalQuestions ?? 10,
        examScore: progress?.examScore !== null && progress?.examScore !== undefined ? progress.examScore : null,
        // Mark as completed if the progress hits 100% or flagged in DB
        isCompleted: calculatedPercentage >= 100 || (progress?.isCompleted ?? false)
      };
    });

    return NextResponse.json({ success: true, courses: updatedCourses });
  } catch (error) {
    console.error(" Error running unified progress lookup wrapper query:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}