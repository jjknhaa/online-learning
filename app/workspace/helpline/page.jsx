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

  const fetchMessages = async () => {
    try {
      const res = await axios.get("/api/chat");
      setMessages(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching messages:", err);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), [messages]);

  const sendMessage = async () => {
    if (!input.trim() || !user) return;
    
    await axios.post("/api/chat", {
      senderEmail: user.primaryEmailAddress?.emailAddress,
      senderName: user.fullName || "Anonymous",
      message: input,
    });
    setInput("");
    fetchMessages();
  };

  if (!isLoaded) return <div className="p-10 text-center">Loading chat...</div>;

  return (
    <div className="flex flex-col h-[80vh] bg-gray-50 rounded-2xl shadow-inner border overflow-hidden">
      <div className="p-4 bg-white border-b font-semibold text-gray-700">Group Chat</div>
      
      <div className="flex-1 overflow-y-auto space-y-4 p-4">
        {messages.map((msg) => {
          const isMe = msg.senderEmail === user?.primaryEmailAddress?.emailAddress;
          const isTeacher = msg.role === 'Teacher';

          return (
            <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
              {/* Teacher Priority: Teacher messages always get the premium glow */}
              {isTeacher ? (
                <div className={`max-w-[70%] p-3 rounded-2xl shadow-lg relative transition-all border-2 border-amber-300 
                  bg-gradient-to-br from-amber-50 to-orange-50 text-amber-900 
                  shadow-[0_0_15px_rgba(251,191,36,0.3)]
                  ${isMe ? "rounded-br-none" : "rounded-bl-none"}`}>
                  
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-[10px] font-bold text-amber-700">{msg.senderName}</p>
                    <span className="bg-amber-500 text-[8px] text-white px-1.5 py-0.5 rounded-full uppercase tracking-wider font-bold animate-pulse">
                      Teacher
                    </span>
                  </div>
                  <p className="text-sm font-medium">{msg.message}</p>
                </div>
              ) : (
                /* Student / Default Message */
                <div className={`max-w-[70%] p-3 rounded-2xl shadow-sm ${isMe ? "bg-indigo-600 text-white rounded-br-none" : "bg-white text-gray-800 rounded-bl-none"}`}>
                  {!isMe && <p className="text-[10px] font-bold text-indigo-600 mb-1">{msg.senderName}</p>}
                  <p className="text-sm">{msg.message}</p>
                </div>
              )}
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <div className="p-4 bg-white border-t flex gap-2">
        <input 
          className="flex-1 border rounded-full px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Type a message..."
        />
        <button onClick={sendMessage} className="bg-indigo-600 p-3 rounded-full text-white hover:bg-indigo-700">
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}