import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  CheckCircle,
  Lock,
  Clock,
  TrendingUp,
  Target,
  Sparkles,
  FileText,
  MessageSquare,
  PlayCircle,
  ChevronRight,
  AlignLeft,
} from "lucide-react";
import api from "@/shared/services/api";
import { useAuth, DEFAULT_STUDENT_ID } from "@/shared/context/AuthContext";

const TABS = ["Overview", "Resources", "Notes", "Discussion", "Q&A"];

const getEmbedVideoUrl = (url) => {
  if (!url) return "";
  try {
    const trimmed = url.trim();
    if (trimmed.includes("youtube.com/embed/")) return trimmed;
    const ytWatch = trimmed.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    if (ytWatch && ytWatch[1]) {
      return `https://www.youtube.com/embed/${ytWatch[1]}`;
    }
    const vimeo = trimmed.match(/vimeo\.com\/(\d+)/);
    if (vimeo && vimeo[1]) {
      return `https://player.vimeo.com/video/${vimeo[1]}`;
    }
    return trimmed;
  } catch {
    return url;
  }
};

export default function StudentLessonDetail() {
  const { courseId, moduleId, lessonId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const studentId = currentUser?.id || DEFAULT_STUDENT_ID;

  const [activeTab, setActiveTab] = useState("Overview");
  const [content, setContent] = useState(null);
  const [modules, setModules] = useState([]);
  const [progressData, setProgressData] = useState(null);
  const [completed, setCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [noteText, setNoteText] = useState("");
  const [noteSaved, setNoteSaved] = useState(false);
  const [discussionInput, setDiscussionInput] = useState("");
  const [discussions, setDiscussions] = useState([]);
  const [qaInput, setQaInput] = useState("");
  const [qaList, setQaList] = useState([]);

  const numericCourseId = courseId && !isNaN(courseId) ? parseInt(courseId, 10) : 1;
  const numericLessonId = lessonId && !isNaN(lessonId) ? parseInt(lessonId, 10) : 1;

  useEffect(() => {
    const loadLessonData = async () => {
      setLoading(true);
      try {
        const [contentRes, modulesRes, progressRes] = await Promise.all([
          api.get(`/contents/${numericLessonId}`).catch(() => null),
          api.get(`/modules?courseId=${numericCourseId}`).catch(() => null),
          api.get(`/progress/student/${studentId}/course/${numericCourseId}`).catch(() => null),
        ]);

        if (contentRes && contentRes.data && contentRes.data.data) {
          setContent(contentRes.data.data);
        } else {
          // Fallback fetch all contents
          const allContentsRes = await api.get("/contents").catch(() => null);
          if (allContentsRes && allContentsRes.data && allContentsRes.data.data) {
            const match = allContentsRes.data.data.find(c => c.id === numericLessonId) || allContentsRes.data.data[0];
            setContent(match);
          }
        }

        if (modulesRes && modulesRes.data && modulesRes.data.data) {
          setModules(modulesRes.data.data);
        }

        if (progressRes && progressRes.data && progressRes.data.data) {
          setProgressData(progressRes.data.data);
          const completedIds = (progressRes.data.data.completedContentIds || []).map(Number);
          setCompleted(completedIds.includes(Number(numericLessonId)));
        }

        // Load saved Notes, Discussion & Q&A for this lesson
        const noteKey = `lms_note_${studentId}_${numericCourseId}_${numericLessonId}`;
        setNoteText(localStorage.getItem(noteKey) || "");
        const discKey = `lms_disc_${numericCourseId}_${numericLessonId}`;
        const savedDisc = localStorage.getItem(discKey);
        setDiscussions(
          savedDisc
            ? JSON.parse(savedDisc)
            : [
                {
                  id: 1,
                  author: "Srikar Patel",
                  time: "2 hours ago",
                  text: "The architecture walkthrough in this lesson really clarified how the service layer connects to the repository!",
                },
              ]
        );
        const qaKey = `lms_qa_${numericCourseId}_${numericLessonId}`;
        const savedQa = localStorage.getItem(qaKey);
        setQaList(
          savedQa
            ? JSON.parse(savedQa)
            : [
                {
                  id: 1,
                  question: "Will this topic be covered in the module assessment?",
                  answer: "Yes — focus on the core concepts demonstrated in the video walkthrough.",
                  author: "Instructor",
                },
              ]
        );
      } catch (err) {
        console.error("[StudentLessonDetail] Error loading lesson:", err);
      } finally {
        setLoading(false);
      }
    };

    loadLessonData();
  }, [studentId, numericCourseId, numericLessonId]);

  const handleMarkComplete = async () => {
    try {
      const targetContentId = Number(content?.id || numericLessonId);
      const nextCompleted = !completed;
      const res = await api.post("/progress/mark", {
        studentId,
        courseId: numericCourseId,
        contentId: targetContentId,
        completed: nextCompleted,
      });

      if (res.data) {
        setCompleted(nextCompleted);
        const updatedProgress = await api.get(`/progress/student/${studentId}/course/${numericCourseId}`);
        if (updatedProgress.data && updatedProgress.data.data) {
          setProgressData(updatedProgress.data.data);
        }
      }
    } catch (err) {
      console.error("[StudentLessonDetail] Failed to mark completion:", err);
    }
  };

  const handleSaveNote = () => {
    const noteKey = `lms_note_${studentId}_${numericCourseId}_${numericLessonId}`;
    localStorage.setItem(noteKey, noteText);
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 1800);
  };

  const handlePostDiscussion = (e) => {
    e.preventDefault();
    if (!discussionInput.trim()) return;
    const next = [
      {
        id: Date.now(),
        author: currentUser?.name || "Student",
        time: "Just now",
        text: discussionInput.trim(),
      },
      ...discussions,
    ];
    setDiscussions(next);
    localStorage.setItem(`lms_disc_${numericCourseId}_${numericLessonId}`, JSON.stringify(next));
    setDiscussionInput("");
  };

  const handlePostQa = (e) => {
    e.preventDefault();
    if (!qaInput.trim()) return;
    const next = [
      {
        id: Date.now(),
        question: qaInput.trim(),
        answer: "Your question has been sent to the instructor. Expect a response soon.",
        author: currentUser?.name || "Student",
      },
      ...qaList,
    ];
    setQaList(next);
    localStorage.setItem(`lms_qa_${numericCourseId}_${numericLessonId}`, JSON.stringify(next));
    setQaInput("");
  };

  const activeLesson = content || {
    id: numericLessonId,
    title: "Lesson " + numericLessonId + ": Course Content",
    content: "Content is being loaded from MySQL database.",
    blockType: "text"
  };

  return (
    <div className="max-w-[1100px] w-full mx-auto px-6 md:px-8 py-8 animate-fadeIn space-y-5">
      <div>
        <button
          type="button"
          onClick={() => navigate(`/student/courses/${numericCourseId}`)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-[#6C1D5F] text-xs font-bold cursor-pointer"
        >
          ← Back to Course
        </button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Left Column: Main Content ─────────────────────────── */}
        <div className="lg:col-span-2 space-y-6">
          {/* Video / Content Player Area */}
          <div className="relative rounded-2xl overflow-hidden bg-slate-900 aspect-video shadow-md">
            {activeLesson.videoUrl ? (
              /\.(mp4|webm|ogg)(\?.*)?$/i.test(activeLesson.videoUrl) ? (
                <video
                  src={activeLesson.videoUrl}
                  controls
                  className="w-full h-full object-contain bg-black"
                />
              ) : (
                <iframe
                  src={getEmbedVideoUrl(activeLesson.videoUrl)}
                  title={activeLesson.title}
                  className="w-full h-full border-none"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 p-6 flex flex-col justify-between text-white">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                </div>
                <div className="space-y-3">
                  <span className="px-3 py-1 rounded-full bg-white/10 text-xs font-mono uppercase text-emerald-400">
                    {activeLesson.blockType || "Reading Material"}
                  </span>
                  <h3 className="text-xl font-bold">{activeLesson.title}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed max-w-[600px] line-clamp-4">
                    {activeLesson.content}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Clock size={14} /> 15 mins reading time
                </div>
              </div>
            )}
          </div>

          {/* Lesson Title + Actions */}
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="space-y-2 flex-1">
              <h1 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight leading-tight">
                {activeLesson.title}
              </h1>
              <p className="text-[13px] text-slate-500 leading-relaxed max-w-[600px]">
                {activeLesson.content}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={handleMarkComplete}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[12px] font-bold transition-all cursor-pointer border-none outline-none shadow-sm ${
                  completed
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                    : "bg-[#6C1D5F] hover:bg-[#521347] text-white shadow-[#6C1D5F]/15"
                }`}
              >
                <CheckCircle size={16} />
                {completed ? "Completed ✓" : "Mark Complete"}
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-slate-200">
            <div className="flex items-center gap-6">
              {TABS.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-3 text-[13px] font-semibold border-b-2 transition-all cursor-pointer bg-transparent outline-none ${
                    activeTab === tab
                      ? "border-[#6C1D5F] text-[#6C1D5F]"
                      : "border-transparent text-slate-400 hover:text-slate-600"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === "Overview" && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-3">
                <h3 className="text-[16px] font-bold text-slate-800">Lesson Overview & Text Content</h3>
                <p className="text-[13.5px] text-slate-600 leading-relaxed">
                  {activeLesson.content}
                </p>
              </div>
            </div>
          )}

          {activeTab === "Resources" && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <FileText size={18} className="text-[#6C1D5F]" />
                <h3 className="text-[15px] font-bold text-slate-800">Lesson Resources & Downloads</h3>
              </div>
              <div className="space-y-2.5">
                {activeLesson.pdfUrl && (
                  <a
                    href={activeLesson.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-[#6C1D5F]"
                  >
                    <span>Supplemental PDF Guide</span>
                    <span>Download →</span>
                  </a>
                )}
                {activeLesson.videoUrl && (
                  <a
                    href={activeLesson.videoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700"
                  >
                    <span>Open Video Lecture in New Tab</span>
                    <span className="text-[#6C1D5F]">Watch on YouTube →</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const blob = new Blob(
                      [`${activeLesson.title}\n\n${activeLesson.content || ""}`],
                      { type: "text/plain;charset=utf-8" }
                    );
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `${(activeLesson.title || "lesson").replace(/[^a-z0-9]+/gi, "_").toLowerCase()}_notes.txt`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  <span>Download Lesson Summary (.txt)</span>
                  <span className="text-[#6C1D5F]">Download →</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === "Notes" && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlignLeft size={18} className="text-[#6C1D5F]" />
                  <h3 className="text-[15px] font-bold text-slate-800">Your Personal Notes</h3>
                </div>
                {noteSaved && (
                  <span className="text-xs font-bold text-emerald-600">Saved!</span>
                )}
              </div>
              <textarea
                rows={5}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Write your key takeaways, code snippets, or timestamps for this lesson..."
                className="w-full rounded-xl border border-slate-200 p-3.5 text-sm text-slate-700 focus:outline-none focus:border-[#6C1D5F]"
              />
              <button
                type="button"
                onClick={handleSaveNote}
                className="px-4 py-2 rounded-xl bg-[#6C1D5F] text-white text-xs font-bold hover:bg-[#521347] cursor-pointer border-none"
              >
                Save Notes
              </button>
            </div>
          )}

          {activeTab === "Discussion" && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <MessageSquare size={18} className="text-[#6C1D5F]" />
                <h3 className="text-[15px] font-bold text-slate-800">Course Discussion Forum</h3>
              </div>
              <form onSubmit={handlePostDiscussion} className="flex gap-2">
                <input
                  type="text"
                  value={discussionInput}
                  onChange={(e) => setDiscussionInput(e.target.value)}
                  placeholder="Share a thought or question with your cohort..."
                  className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-700 focus:outline-none focus:border-[#6C1D5F]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#6C1D5F] text-white text-xs font-bold hover:bg-[#521347] cursor-pointer border-none"
                >
                  Post
                </button>
              </form>
              <div className="space-y-3">
                {discussions.map((d) => (
                  <div key={d.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800">{d.author}</span>
                      <span className="text-slate-400">{d.time}</span>
                    </div>
                    <p className="text-xs text-slate-600">{d.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "Q&A" && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <MessageSquare size={18} className="text-[#6C1D5F]" />
                <h3 className="text-[15px] font-bold text-slate-800">Instructor Q&A</h3>
              </div>
              <form onSubmit={handlePostQa} className="flex gap-2">
                <input
                  type="text"
                  value={qaInput}
                  onChange={(e) => setQaInput(e.target.value)}
                  placeholder="Ask the instructor a question about this lesson..."
                  className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-700 focus:outline-none focus:border-[#6C1D5F]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#6C1D5F] text-white text-xs font-bold hover:bg-[#521347] cursor-pointer border-none"
                >
                  Ask
                </button>
              </form>
              <div className="space-y-3">
                {qaList.map((item) => (
                  <div key={item.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1.5">
                    <p className="text-xs font-bold text-slate-800">Q: {item.question}</p>
                    <p className="text-xs text-slate-600">A: {item.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Right Column: Sidebar ──────────────────────────────── */}
        <div className="space-y-5">
          {/* Course Progress */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-4">
            <h3 className="text-[14px] font-bold text-slate-800">Course Progress</h3>

            <div className="flex items-center gap-4">
              {/* Circular progress indicator */}
              <div className="relative w-16 h-16 shrink-0">
                <svg viewBox="0 0 64 64" className="w-full h-full -rotate-90">
                  <circle
                    cx="32" cy="32" r="26"
                    stroke="#e2e8f0" strokeWidth="5" fill="none"
                  />
                  <circle
                    cx="32" cy="32" r="26"
                    stroke="#6C1D5F" strokeWidth="5" fill="none"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 26}`}
                    strokeDashoffset={`${2 * Math.PI * 26 * (1 - (progressData?.percentage || 0) / 100)}`}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[13px] font-black text-slate-800">
                    {progressData?.percentage || 0}%
                  </span>
                </div>
              </div>
              <div>
                <p className="text-[13px] font-bold text-slate-800">Course Completion</p>
                <p className="text-[11.5px] text-slate-400">
                  {progressData?.completedCount || 0} of {progressData?.totalContents || 3} lessons done
                </p>
              </div>
            </div>
          </div>

          {/* Module Lessons List */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 space-y-3">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1 mb-1">
              COURSE MODULES
            </p>

            {modules.map((mod) => (
              <div key={mod.id} className="space-y-1">
                <p className="text-[11px] font-bold text-slate-600 px-1">{mod.title}</p>
                {mod.subModules?.map((sub) =>
                  sub.contents?.map((cnt) => {
                    const isCurrent = cnt.id === numericLessonId;
                    const isDone = (progressData?.completedContentIds || []).includes(cnt.id);

                    return (
                      <button
                        key={cnt.id}
                        onClick={() => navigate(`/student/courses/${numericCourseId}/lessons/${cnt.id}`)}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-all bg-transparent border-none outline-none ${
                          isCurrent
                            ? "bg-[#6C1D5F] text-white cursor-pointer shadow-sm"
                            : "text-slate-700 hover:bg-slate-50 cursor-pointer"
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle size={15} className={isCurrent ? "text-emerald-300 shrink-0" : "text-emerald-500 shrink-0"} />
                        ) : isCurrent ? (
                          <div className="w-3.5 h-3.5 rounded-full border-2 border-white flex items-center justify-center shrink-0">
                            <div className="w-1.5 h-1.5 rounded-full bg-white" />
                          </div>
                        ) : (
                          <PlayCircle size={15} className="text-slate-400 shrink-0" />
                        )}
                        <span className={`text-[12px] font-medium truncate ${isCurrent ? "text-white" : "text-slate-700"}`}>
                          {cnt.title}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            ))}
          </div>
          {/* AI Assistant Floating Button */}
          <button className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-slate-100 text-slate-700 text-[13px] font-bold hover:bg-slate-200 transition-all cursor-pointer border border-slate-200 outline-none">
            <MessageSquare size={16} />
            Ask AI Assistant
          </button>
        </div>
      </div>
    </div>
  );
}
