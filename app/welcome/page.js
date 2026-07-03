import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import WelcomeBanner from "../workspace/_components/WelcomeBanner";
import { ArrowRight, Sparkles } from "lucide-react";

export default function WelcomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 flex items-center justify-center px-6 py-10">

      {/* Background Blur Circles */}
      <div className="absolute -top-40 -left-32 w-96 h-96 bg-purple-500/30 rounded-full blur-[140px] animate-pulse"></div>

      <div className="absolute bottom-0 right-0 w-[450px] h-[450px] bg-cyan-500/20 rounded-full blur-[150px] animate-pulse"></div>

      <div className="absolute top-1/2 left-1/2 w-72 h-72 bg-pink-500/20 rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2"></div>

      {/* Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,.04)_1px,transparent_1px)] bg-[size:45px_45px] opacity-30"></div>

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-xl">

        {/* Badge */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 backdrop-blur-2xl border border-white/20 shadow-lg">

            <Sparkles className="w-4 h-4 text-yellow-300 animate-pulse" />

            <span className="text-white font-semibold tracking-widest uppercase text-xs">
              Welcome Back
            </span>
          </div>
        </div>

        {/* Banner */}
        <div className="rounded-[32px] overflow-hidden border border-white/10 shadow-[0_25px_70px_rgba(0,0,0,.45)] hover:scale-[1.01] transition duration-500">
          <WelcomeBanner />
        </div>

        {/* Card */}
        <div className="mt-8 rounded-[32px] p-10 backdrop-blur-3xl bg-white/10 border border-white/15 shadow-[0_20px_60px_rgba(0,0,0,.35)]">

          <div className="text-center space-y-5">

            <h1 className="text-4xl md:text-5xl font-extrabold text-white leading-tight">
              Ready to Continue?
            </h1>

            <p className="text-slate-300 text-lg leading-8 max-w-md mx-auto">
              Continue your learning journey, manage your courses,
              monitor your progress, and access everything from one
              beautiful dashboard.
            </p>

          </div>

          <div className="mt-10">

            <Link href="/workspace">

              <Button
                size="lg"
                className="
                  group
                  relative
                  w-full
                  py-7
                  rounded-2xl
                  text-lg
                  font-semibold
                  overflow-hidden
                  bg-gradient-to-r
                  from-cyan-400
                  via-blue-500
                  to-indigo-600
                  hover:from-cyan-300
                  hover:via-blue-400
                  hover:to-indigo-500
                  transition-all
                  duration-300
                  hover:scale-[1.02]
                  hover:shadow-[0_15px_35px_rgba(59,130,246,.45)]
                "
              >
                <span className="relative flex items-center justify-center">
                  Go to Workspace

                  <ArrowRight className="ml-2 h-5 w-5 transition-transform duration-300 group-hover:translate-x-2" />
                </span>

              </Button>

            </Link>

          </div>

        </div>

      </div>
    </div>
  );
}