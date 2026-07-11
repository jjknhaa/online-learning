"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import axios from "axios";
import { useUser } from "@clerk/nextjs"; // 👈 1. Import useUser hook
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  Book,
  LifeBuoy,      
  MessagesSquare,
  CreditCard,
  Video,
  User,
  Lock, 
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import AddNewCourseDialog from "./AddNewCourseDialog";

const SideBarOptions = [
  { title: "Dashboard", icon: LayoutDashboard, path: "/workspace" },
  { title: "My learning", icon: Book, path: "/workspace/my-courses" },
  { title: "Helpline", icon: LifeBuoy, path: "/workspace/helpline"},
  { title: "Group Chat", icon: MessagesSquare, path: "/workspace/Group_chat" , requiresAccess: true },
  { title: "Billing", icon: CreditCard, path: "/workspace/billing" },
  { title: "Tutorials", icon: Video, path: "/workspace/tutorials", requiresAccess: true }, 
  { title: "Profile", icon: User, path: "/workspace/profile" },
];

function AppSidebar() {
  const path = usePathname();
  const router = useRouter();
  const { user, isLoaded } = useUser(); // 👈 2. Destructure active user authentication state
  const [hasAccess, setHasAccess] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch access rights on sidebar mount or when authentication changes
  useEffect(() => {
    async function checkPermissions() {
      // 👈 3. Guard condition: Stop execution if Clerk state is still mounting
      if (!isLoaded || !user) return;

      try {
        setLoading(true);
        const response = await axios.get("/api/user/status");
        // Access is granted if they paid OR if they are a teacher
        if (response.data.isSubscriber || response.data.isTeacher) {
          setHasAccess(true);
        }
      } catch (err) {
        console.error("Failed to parse status checks", err);
      } finally {
        setLoading(false);
      }
    }
    
    checkPermissions();
  }, [path, user, isLoaded]); // 👈 4. Added user and isLoaded lifecycle bindings

  return (
    <Sidebar>
      <SidebarHeader className="p-4 sm:p-5 flex items-center sm:items-start">
        <Image 
          src="/logo.svg" 
          alt="logo" 
          width={130} 
          height={120} 
          className="w-28 sm:w-[130px] h-auto"
        />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="px-3 sm:px-4">
          <AddNewCourseDialog>
            <div className="w-full bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium py-2.5 sm:py-2 px-4 rounded-md transition-colors text-center cursor-pointer shadow-sm">
              Create New Course
            </div>
          </AddNewCourseDialog>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {SideBarOptions.map((item, index) => {
                const isActive = path === item.path;
                // If it requires access, and the user hasn't met the requirements, block it
                const isLocked = item.requiresAccess && !hasAccess && !loading;

                return (
                  <SidebarMenuItem key={index}>
                    <SidebarMenuButton
                      disabled={isLocked}
                      onClick={() => {
                        if (isLocked) {
                          // Redirect unverified users straight to billing page
                          router.push("/workspace/billing?reason=locked");
                        } else {
                          router.push(item.path);
                        }
                      }}
                      className={`flex items-center justify-between gap-3 text-sm px-3 py-3 sm:py-2 rounded-md transition w-full group
                        ${isActive ? "bg-purple-50 text-primary font-medium" : "hover:bg-gray-100"}
                        ${isLocked ? "opacity-60 cursor-not-allowed text-gray-400 hover:bg-transparent" : ""}`}
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <item.icon className="w-5 h-5 shrink-0" />
                        <span className="truncate">{item.title}</span>
                      </div>
                      
                      {/* Show lock badge if user doesn't possess authorization parameters */}
                      {isLocked && <Lock className="w-4 h-4 shrink-0 text-amber-500" />}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter />
    </Sidebar>
  );
}

export default AppSidebar;