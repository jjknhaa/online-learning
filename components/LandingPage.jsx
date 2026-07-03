"use client";

import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { BookOpen, Award, MonitorPlay, ArrowRight } from "lucide-react";

export default function LandingPage({ isSignedIn }) {
  return (
    <div className="font-sans antialiased text-gray-800 bg-gray-50 min-h-screen flex flex-col overflow-x-hidden">
      {/* Navbar */}
      <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-3 flex justify-between items-center">
          <img src="/landing_page.png" alt="Logo" className="h-12 object-contain" />
          <div className="flex items-center space-x-4">
            {!isSignedIn ? (
              <>
                <Link href="/sign-in" className="text-[#003366] font-bold">Log In</Link>
                <Link href="/sign-up" className="bg-[#ff6600] text-white px-6 py-2 rounded-full font-bold">Sign Up</Link>
              </>
            ) : (
              <UserButton afterSignOutUrl="/" />
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-6 text-center bg-gradient-to-br from-[#f0f7ff] to-[#e0efff]">
        <h1 className="text-5xl font-extrabold text-[#003366] mb-6">Learn. Teach. Inspire.</h1>
        {!isSignedIn ? (
          <Link href="/sign-up">
            <button className="bg-[#003366] text-white px-10 py-4 rounded-full font-bold hover:bg-[#0055a4]">Start Learning</button>
          </Link>
        ) : (
          <Link href="/workspace">
            <button className="bg-[#ff6600] text-white px-10 py-4 rounded-full font-bold">Enter Workspace</button>
          </Link>
        )}
        
        <div className="mt-12 flex justify-center">
          <img 
            src="/landing_page.png" 
            alt="Hero" 
            className="w-full max-w-md"
            onError={(e) => { e.target.style.display = 'none' }} 
          />
        </div>
      </section>
    </div>
  );
}