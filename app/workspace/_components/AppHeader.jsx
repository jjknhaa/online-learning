import { SidebarTrigger } from '@/components/ui/sidebar';
import { UserButton } from '@clerk/nextjs';
import React from 'react'

function AppHeader() {
  return (
    <div className='p-3 sm:p-4 md:px-6 flex justify-between items-center shadow-sm bg-white sticky top-0 z-50 w-full'>
        <SidebarTrigger />
        <UserButton />
    </div>
  )
}

export default AppHeader;