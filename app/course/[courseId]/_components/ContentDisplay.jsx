"use client"
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Loader2, CheckCircle2 } from 'lucide-react';
import Markdown from 'react-markdown'; 

function ContentDisplay({ chapter, chapterIndex, totalChapters, courseId }) {
  const [loading, setLoading] = useState(false);
  const [dbContent, setDbContent] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (chapter) {
      fetchOrGenerateChapterContent();
    }
  }, [chapter, chapterIndex]);

  const fetchOrGenerateChapterContent = async () => {
    setLoading(true);
    setDbContent("");
    try {
      const targetChapterName = chapter?.chapterName || chapter?.chapter_name || chapter?.title || `Chapter ${chapterIndex + 1}`;
      const targetTopicDetails = chapter?.topics || chapter?.subtopics || chapter?.content || [];

      const response = await axios.post('/api/get-chapter-content', {
        courseId: courseId,
        chapterIndex: Number(chapterIndex),
        chapterName: targetChapterName,
        topicDetails: targetTopicDetails
      });

      if (response.data?.success) {
        const contentPayload = response.data.data;
        setDbContent(typeof contentPayload === 'object' ? contentPayload.content : contentPayload);
      }
    } catch (error) {
      console.error("Error loading chapter contents:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChapterCompletion = async (targetRoute) => {
    try {
      await axios.post('/api/update-chapter-progress', {
        courseId: courseId,
        chapterIndex: chapterIndex
      });
    } catch (error) {
      console.error("Failed to sync structural completion records:", error);
    } finally {
      router.push(targetRoute);
    }
  };

  if (!chapter) {
    return (
      <div className="flex items-center justify-center h-64 border border-dashed rounded-2xl bg-gray-50/50 text-gray-400 font-medium text-center p-4 text-xs sm:text-sm mx-4">
        Select a chapter from the sidebar menu to begin learning.
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto flex flex-col min-h-full justify-between p-4 sm:p-6">
      <div>
        {/* Responsive Header Meta Badges */}
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-between sm:items-center">
          <span className="text-[10px] sm:text-xs font-bold text-purple-600 uppercase tracking-wider bg-purple-50 px-2.5 py-1 rounded-md inline-block self-start">
            Module {chapterIndex + 1} of {totalChapters}
          </span>
          <span className="flex items-center gap-1.5 text-[10px] sm:text-xs font-medium text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md self-start sm:self-auto">
            <CheckCircle2 size={12} className="sm:w-[14px] sm:h-[14px]" /> Auto-saves Progress
          </span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center my-12 sm:my-20 gap-3 px-4 text-center">
            <Loader2 className="animate-spin text-purple-600" size={32} />
            <p className="text-xs sm:text-sm text-gray-500 font-medium animate-pulse max-w-xs sm:max-w-none">
              AI is writing out full lessons, explanations, and answers...
            </p>
          </div>
        ) : (
          /* 📱 Optimized Typography Prose & Container Sizing */
          <div className="prose prose-sm sm:prose-base prose-purple max-w-none mt-4 sm:mt-6 bg-white border border-gray-100 p-4 sm:p-6 rounded-xl shadow-xs text-xs sm:text-sm leading-relaxed text-gray-800 overflow-hidden break-words">
            <Markdown>{dbContent}</Markdown>
          </div>
        )}
      </div>

      {/* 📱 Mobile-Friendly Bottom Navigation Controls */}
      <div className="flex justify-between items-center gap-4 mt-8 sm:mt-12 pt-4 sm:pt-6 border-t border-gray-100">
        {chapterIndex > 0 ? (
          <Link
            href={`/course/${courseId}?chapter=${chapterIndex - 1}`}
            className="border border-gray-200 px-3 py-2 sm:px-4 sm:py-2 rounded-lg text-xs sm:text-sm font-medium hover:bg-gray-50 transition-all text-gray-700 whitespace-nowrap"
          >
            ← Prev
          </Link>
        ) : (
          <div />
        )}

        {chapterIndex < totalChapters - 1 ? (
          <button
            onClick={() => handleChapterCompletion(`/course/${courseId}?chapter=${chapterIndex + 1}`)}
            className="bg-blue-600 text-white px-4 py-2 sm:px-5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium hover:bg-blue-700 transition-all shadow-xs cursor-pointer whitespace-nowrap"
          >
            Next Chapter →
          </button>
        ) : (
          <button
            onClick={() => handleChapterCompletion(`/course/${courseId}/exam`)}
            className="bg-purple-600 text-white px-4 py-2 sm:px-5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium hover:bg-purple-700 transition-all shadow-xs cursor-pointer animate-bounce whitespace-nowrap"
          >
            Final Exam 🎉
          </button>
        )}
      </div>
    </div>
  );
}

export default ContentDisplay;