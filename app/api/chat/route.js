import { db } from "@/config/db";
import { chatMessagesTable, usersTable } from "@/config/schema";
import { eq, asc } from "drizzle-orm";
import { NextResponse } from "next/server";

// Fetch latest 50 messages with sender role
export async function GET() {
  try {
    const messages = await db
      .select({
        id: chatMessagesTable.id,
        senderEmail: chatMessagesTable.senderEmail,
        senderName: chatMessagesTable.senderName,
        message: chatMessagesTable.message,
        createdAt: chatMessagesTable.createdAt,
        role: usersTable.role, // Joins the role from users table
      })
      .from(chatMessagesTable)
      .leftJoin(usersTable, eq(chatMessagesTable.senderEmail, usersTable.email))
      .orderBy(asc(chatMessagesTable.createdAt))
      .limit(50);
      
    return NextResponse.json(messages);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}

// Send a new message
export async function POST(req) {
  try {
    const { senderEmail, senderName, message } = await req.json();
    const newMessage = await db.insert(chatMessagesTable).values({
      senderEmail,
      senderName,
      message,
    }).returning();
    return NextResponse.json(newMessage[0]);
  } catch (error) {
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}