import React from 'react';
import Link from 'next/link';

function ChapterSidebar({ chapters = [], courseId, activeIdx }) {
  return (
    <aside className="w-full lg:w-80 border-b lg:border-b-0 lg:border-r bg-white h-auto lg:h-full flex flex-col shadow-sm shrink-0">
      {/* Header Info Area */}
      <div className="p-4 sm:p-6 border-b bg-gray-50/50 lg:bg-transparent">
        <Link href="/workspace" className="text-xs font-bold text-blue-600 hover:underline inline-flex items-center gap-1">
          ← Back to Dashboard
        </Link>
        <h2 className="font-extrabold text-lg sm:text-xl text-gray-900 mt-2">Course Index</h2>
        <p className="text-[11px] sm:text-xs text-gray-400 mt-0.5">Track your modular learning progress</p>
      </div>

      {/* Chapter Navigation Mapping - Row wrap display on mobile, scrollable column on desktop */}
      <div className="flex-1 overflow-x-auto lg:overflow-x-hidden lg:overflow-y-auto p-3 sm:p-4 flex flex-row lg:flex-col gap-2 max-h-[160px] lg:max-h-none border-b lg:border-b-0">
        {chapters.map((ch, index) => {
          const isActive = index === activeIdx;
          return (
            <Link
              key={index}
              href={`/course/${courseId}?chapter=${index}`}
              className={`flex items-center lg:items-start gap-2 sm:gap-3 p-2.5 sm:p-3.5 rounded-xl text-xs sm:text-sm transition-all border shrink-0 lg:shrink-1 max-w-[200px] lg:max-w-none ${
                isActive
                  ? "bg-purple-50 border-purple-200 text-purple-700 font-semibold shadow-xs"
                  : "border-gray-100 hover:border-gray-200 lg:border-transparent hover:bg-gray-50 text-gray-600 hover:text-gray-900"
              }`}
            >
              <span className={`w-5 h-5 sm:w-6 sm:h-6 rounded-md flex items-center justify-center text-[10px] sm:text-xs font-bold shrink-0 ${
                isActive ? "bg-purple-600 text-white" : "bg-gray-100 text-gray-500"
              }`}>
                {index + 1}
              </span>
              <div className="flex-1 truncate lg:whitespace-normal">
                <p className="line-clamp-1 lg:line-clamp-2 capitalize leading-snug">
                  {ch?.chapterName || ch?.title || `Chapter ${index + 1}`}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </aside>
  );
}

export default ChapterSidebar;