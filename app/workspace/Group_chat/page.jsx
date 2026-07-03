"use client";
import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useUser } from "@clerk/nextjs";
import { Send } from "lucide-react";

export default function GroupChat() {
  const { user, isLoaded } = useUser();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);
  const chatContainerRef = useRef(null);
  const prevMessagesLength = useRef(0);

  const fetchMessages = async () => {
    try {
      const res = await axios.get("/api/chat");
      const newMessages = Array.isArray(res.data) ? res.data : [];
      setMessages(newMessages);
    } catch (err) {
      console.error("Error fetching messages:", err);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 2000);
    return () => clearInterval(interval);
  }, []);

  // Smart auto-scroll
  useEffect(() => {
    if (messages.length > prevMessagesLength.current) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
    prevMessagesLength.current = messages.length;
  }, [messages]);

  // Sparkles handler looking at the actual role field
  useEffect(() => {
    const container = chatContainerRef.current;
    if (!container) return;

    const createSparkle = () => {
      // Check if any message in the viewport belongs to a Teacher role
      const hasTeacher = messages.some(
        (msg) => msg.role?.toLowerCase() === "teacher"
      );

      if (!hasTeacher) return;

      const sparkle = document.createElement("div");
      sparkle.className = "sparkle";

      const leftPos = Math.random() * 85 + 8;
      sparkle.style.left = `${leftPos}%`;
      sparkle.style.bottom = "30%";
      sparkle.style.animationDuration = `${3.2 + Math.random() * 2}s`;

      container.appendChild(sparkle);
      setTimeout(() => sparkle.remove(), 9000);
    };

    const interval = setInterval(createSparkle, 220);
    return () => clearInterval(interval);
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || !user) return;

    // Pull role directly from Clerk's public metadata (or fallback to user)
    const userRole = user.publicMetadata?.role || "user";

    await axios.post("/api/chat", {
      senderEmail: user.primaryEmailAddress?.emailAddress,
      senderName: user.fullName || "Anonymous",
      message: input.trim(),
      role: userRole, // Sending the role to your backend database
    });

    setInput("");
    fetchMessages();
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-muted-foreground">Loading premium chat...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[88vh] max-w-4xl mx-auto px-3 md:px-6 py-4">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6 px-2">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-violet-600 flex items-center justify-center text-3xl shadow-xl">
          👑
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tighter">Premium Group Chat</h1>
          <p className="text-sm text-muted-foreground flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Live • High Quality Experience
          </p>
        </div>
      </div>

      {/* Chat Container */}
      <div
        ref={chatContainerRef}
        className="glass chat-container flex-1 rounded-3xl shadow-2xl overflow-hidden border flex flex-col relative"
      >
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8">
          {messages.length === 0 ? (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              No messages yet. Say something nice ✨
            </div>
          ) : (
            messages.map((msg, i) => {
              const isMe = msg.senderEmail === user?.primaryEmailAddress?.emailAddress;
              
              // 🎯 Direct Role Check
              const isTeacher = msg.role?.toLowerCase() === "teacher";

              return (
                <div
                  key={msg.id || i}
                  className={`flex ${isMe ? "justify-end" : "justify-start"} message-bubble`}
                >
                  <div
                    className={`
                      max-w-[75%] md:max-w-[62%] px-6 py-4 rounded-3xl relative shadow-sm
                      ${isTeacher 
                        ? `teacher-bubble glitter ${isMe ? "rounded-br-none" : "rounded-bl-none"}`
                        : isMe
                          ? "bg-primary text-primary-foreground rounded-br-none"
                          : "bg-card border border-border text-card-foreground rounded-bl-none"
                      }
                    `}
                  >
                    {(!isMe || isTeacher) && (
                      <p className="text-xs font-semibold mb-1.5 opacity-90">
                        {isMe ? "You" : msg.senderName} {isTeacher && "👑"}
                      </p>
                    )}
                    <p className="text-[15.5px] leading-relaxed whitespace-pre-wrap">
                      {msg.message}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input Area */}
        <div className="p-5 border-t border-border bg-card/90 backdrop-blur-xl">
          <div className="flex gap-3 bg-muted/70 rounded-3xl p-2">
            <input
              className="flex-1 bg-transparent px-6 py-4 text-base placeholder:text-muted-foreground focus:outline-none"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Type your message..."
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim()}
              className="w-14 h-14 rounded-2xl bg-primary hover:bg-primary/90 disabled:opacity-50 
                         flex items-center justify-center transition-all active:scale-95"
            >
              <Send className="w-5 h-5 text-primary-foreground" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}