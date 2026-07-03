"use client";
import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Loader2, CheckCircle2, Download } from 'lucide-react';
import Markdown from 'react-markdown'; 

function ContentDisplay({ chapter, chapterIndex, totalChapters, courseId }) {
  const [loading, setLoading] = useState(false);
  const [dbContent, setDbContent] = useState("");
  const [hasAccess, setHasAccess] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const pdfContainerRef = useRef(null);
  const router = useRouter();

  // Fetch access rights on component mount
  useEffect(() => {
    async function checkPermissions() {
      try {
        const response = await axios.get("/api/user/status");
        if (response.data.isSubscriber || response.data.isTeacher) {
          setHasAccess(true);
        }
      } catch (err) {
        console.error("Failed to parse status checks", err);
      }
    }
    checkPermissions();
  }, []);

  useEffect(() => {
    if (chapter) {
      fetchOrGenerateChapterContent();
    }
  }, [chapter, chapterIndex]);

  const targetChapterName = chapter?.chapterName || chapter?.chapter_name || chapter?.title || `Chapter ${chapterIndex + 1}`;

  const fetchOrGenerateChapterContent = async () => {
    setLoading(true);
    setDbContent("");
    try {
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

  // High fidelity PDF compilation handler with stylesheet cleaning
  const downloadAsPDF = async () => {
    if (!pdfContainerRef.current || downloadingPdf) return;
    
    setDownloadingPdf(true);
    try {
      const html2pdf = (await import('html2pdf.js')).default;
      
      const element = pdfContainerRef.current;
      const cleanFileName = targetChapterName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      
      const options = {
        margin: [15, 15, 15, 15],
        filename: `${cleanFileName}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { 
          scale: 2, 
          useCORS: true, 
          letterRendering: true,
          // 🎯 THE FIX: Completely isolate stylesheets to prevent modern CSS parser crashes
          onclone: (clonedDoc) => {
            // Remove all application style/link objects that contain unparseable modern colors
            const styles = clonedDoc.querySelectorAll('style, link[rel="stylesheet"]');
            styles.forEach(el => el.remove());

            // Inject simple, standard CSS rules for clean document typography
            const pdfOverrideStyle = clonedDoc.createElement('style');
            pdfOverrideStyle.innerHTML = `
              body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background-color: #ffffff; color: #1f2937; }
              .pdf-wrapper { padding: 10px; background-color: #ffffff; }
              h1 { font-size: 24px; font-weight: 700; color: #111827; margin-bottom: 16px; padding-bottom: 8px; border-b: 1px solid #e5e7eb; }
              p { font-size: 14px; line-height: 1.6; color: #374151; margin-bottom: 12px; }
              h2 { font-size: 18px; font-weight: 600; color: #111827; margin-top: 20px; margin-bottom: 8px; }
              h3 { font-size: 16px; font-weight: 600; color: #111827; margin-top: 16px; margin-bottom: 6px; }
              ul, ol { margin-left: 20px; margin-bottom: 12px; font-size: 14px; color: #374151; }
              li { margin-bottom: 4px; }
              code { background-color: #f3f4f6; padding: 2px 4px; font-size: 13px; font-family: monospace; border-radius: 4px; }
              pre { background-color: #f3f4f6; padding: 12px; border-radius: 6px; overflow-x: auto; margin-bottom: 12px; }
              pre code { background-color: transparent; padding: 0; }
            `;
            clonedDoc.head.appendChild(pdfOverrideStyle);
          }
        },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
      };

      await html2pdf().set(options).from(element).save();
    } catch (error) {
      console.error("Error creating document bundle:", error);
    } finally {
      setDownloadingPdf(false);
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
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] sm:text-xs font-bold text-purple-600 uppercase tracking-wider bg-purple-50 px-2.5 py-1 rounded-md inline-block">
              Module {chapterIndex + 1} of {totalChapters}
            </span>
            <span className="flex items-center gap-1.5 text-[10px] sm:text-xs font-medium text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md">
              <CheckCircle2 size={12} className="sm:w-[14px] sm:h-[14px]" /> Auto-saves Progress
            </span>
          </div>

          {/* Conditional Premium Download Action Control */}
          {hasAccess && !loading && dbContent && (
            <button
              onClick={downloadAsPDF}
              disabled={downloadingPdf}
              className="flex items-center gap-2 text-xs font-semibold bg-gray-900 hover:bg-gray-800 disabled:bg-gray-400 text-white px-3 py-1.5 rounded-lg transition-all shadow-xs cursor-pointer w-full sm:w-auto justify-center"
            >
              {downloadingPdf ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Compiling...
                </>
              ) : (
                <>
                  <Download size={14} /> Download Chapter PDF
                </>
              )}
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center my-12 sm:my-20 gap-3 px-4 text-center">
            <Loader2 className="animate-spin text-purple-600" size={32} />
            <p className="text-xs sm:text-sm text-gray-500 font-medium animate-pulse max-w-xs sm:max-w-none">
              AI is writing out full lessons, explanations, and answers...
            </p>
          </div>
        ) : (
          /* Optimized Typography Prose & Container Sizing */
          <div className="bg-white border border-gray-100 rounded-xl shadow-xs mt-4 sm:mt-6 overflow-hidden">
            {/* Added container class wrapper for targeted document mapping */}
            <div ref={pdfContainerRef} className="pdf-wrapper p-5 sm:p-8 break-words">
              {/* Header inside PDF containing Chapter title explicitly */}
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200 tracking-tight">
                {targetChapterName}
              </h1>
              <div className="prose prose-sm sm:prose-base prose-purple max-w-none text-xs sm:text-sm leading-relaxed text-gray-800">
                <Markdown>{dbContent}</Markdown>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile-Friendly Bottom Navigation Controls */}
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