import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  ChevronUp,
  Play,
  Lock,
  CheckCircle,
  Clock,
  BookOpen,
  User,
  Layers,
  Globe,
  Sparkles,
  Download,
  MessageSquare,
  ArrowRight,
  PlayCircle,
  FileText,
} from "lucide-react";

/* ── Mock Data ─────────────────────────────────────────────────── */
const COURSE = {
  title: "Advanced Web Development: The Full Stack Journey",
  instructor: "Dr. Sarah Jenkins",
  tags: ["Development", "Web 3.0"],
  overview:
    "Master the complexities of modern full-stack architecture. This comprehensive program covers everything from advanced React patterns and microservices to distributed database systems. You'll build production-ready applications while learning industry-standard DevOps practices and security protocols.",
  difficulty: "Advanced",
  language: "English",
  duration: "48 Hours",
  lessons: "124 Total",
  progress: 65,
  completedModules: 4,
  totalModules: 8,
  estimatedFinish: "12 July 2024",
  bannerGradient: "from-[#4A1E47] via-[#6C1D5F] to-[#84117C]",
};

const MODULES = [
  {
    id: 1,
    title: "Module 1: Foundations of Scale",
    lessons: 12,
    duration: "6H 30M",
    status: "completed",
    items: [
      { title: "Introduction to Scalable Systems", duration: "14:20", status: "completed" },
      { title: "Load Balancing Fundamentals", duration: "22:15", status: "completed" },
      { title: "Caching Strategies", duration: "18:45", status: "completed" },
    ],
  },
  {
    id: 2,
    title: "Module 2: Advanced Design Patterns",
    lessons: 18,
    duration: "8H 15M",
    status: "in_progress",
    progressPercent: 45,
    items: [
      { title: "Observer & Pub-Sub in Modern Apps", duration: "18:12", status: "in_progress" },
      { title: "Factory and Dependency Injection", duration: "24:30", status: "locked" },
      { title: "Strategy Pattern in React", duration: "20:15", status: "locked" },
    ],
  },
  {
    id: 3,
    title: "Module 3: Database Architectures",
    lessons: 15,
    duration: "10H 00M",
    status: "locked",
    items: [
      { title: "SQL vs NoSQL Deep Dive", duration: "28:10", status: "locked" },
      { title: "Database Sharding", duration: "22:45", status: "locked" },
    ],
  },
  {
    id: 4,
    title: "Module 4: API Design & GraphQL",
    lessons: 14,
    duration: "7H 45M",
    status: "locked",
    items: [],
  },
  {
    id: 5,
    title: "Module 5: Authentication & Security",
    lessons: 10,
    duration: "5H 30M",
    status: "locked",
    items: [],
  },
  {
    id: 6,
    title: "Module 6: DevOps & CI/CD",
    lessons: 16,
    duration: "9H 00M",
    status: "locked",
    items: [],
  },
  {
    id: 7,
    title: "Module 7: Testing Strategies",
    lessons: 12,
    duration: "6H 15M",
    status: "locked",
    items: [],
  },
  {
    id: 8,
    title: "Module 8: Deployment & Monitoring",
    lessons: 11,
    duration: "5H 45M",
    status: "locked",
    items: [],
  },
];

import courseService from "@/features/courses/services/courseService";
import api from "@/shared/services/api";
import { useAuth, DEFAULT_STUDENT_ID } from "@/shared/context/AuthContext";

export default function StudentCourseOverview() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const studentId = currentUser?.id || DEFAULT_STUDENT_ID;

  const [expandedModules, setExpandedModules] = useState(new Set());
  const [dbCourse, setDbCourse] = useState(null);
  const [dbModules, setDbModules] = useState([]);
  const [courseProgress, setCourseProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    if (courseId) {
      setLoading(true);
      Promise.all([
        courseService.getCourseById(courseId).catch(() => null),
        api.get(`/modules?courseId=${courseId}`).catch(() => null),
        api.get("/submodules").catch(() => null),
        api.get("/contents").catch(() => null),
        api.get(`/progress/student/${studentId}/course/${courseId}`).catch(() => null),
      ])
        .then(([courseData, modulesRes, subModulesRes, contentsRes, progressRes]) => {
          if (courseData) setDbCourse(courseData);

          const progressPayload = progressRes?.data?.data || null;
          setCourseProgress(progressPayload);
          const completedSet = new Set(
            (progressPayload?.completedContentIds || []).map(Number)
          );

          const modulesList = (modulesRes?.data?.data || []).sort(
            (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.id - b.id
          );
          const subModulesList = subModulesRes?.data?.data || [];
          const contentsList = contentsRes?.data?.data || [];

          if (modulesList.length > 0) {
            const fullModules = modulesList.map((mod) => {
              const modSubModules = subModulesList.filter(
                (sm) => String(sm.moduleId) === String(mod.id)
              );

              const modContents = contentsList.filter((c) =>
                modSubModules.some((sm) => String(sm.id) === String(c.subModuleId))
              );

              const rawItems =
                modContents.length > 0
                  ? modContents
                  : (mod.subModules || []).flatMap((sm) => sm.contents || []);

              const items = rawItems.map((cnt) => ({
                id: cnt.id,
                title: cnt.title,
                duration: cnt.videoUrl ? "Video Lesson" : "Reading",
                status: completedSet.has(Number(cnt.id)) ? "completed" : "in_progress",
              }));

              const doneCount = items.filter((it) => it.status === "completed").length;
              const pct = items.length > 0 ? Math.round((doneCount / items.length) * 100) : 0;
              const modStatus =
                items.length > 0 && doneCount === items.length ? "completed" : "in_progress";

              return {
                id: mod.id,
                title: mod.title,
                lessons: items.length,
                duration: `${Math.max(1, items.length) * 15} mins`,
                status: modStatus,
                progressPercent: pct,
                items,
              };
            });

            setDbModules(fullModules);
            setExpandedModules(new Set([fullModules[0].id]));
          }
        })
        .catch((err) => {
          console.warn("[StudentCourseOverview] Error loading database course details:", err);
        })
        .finally(() => setLoading(false));
    }
  }, [courseId, studentId]);

  const displayModules = dbModules.length > 0 ? dbModules : MODULES;

  const [showMessageModal, setShowMessageModal] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [messageSent, setMessageSent] = useState(false);

  const handleDownloadSyllabus = () => {
    const lines = [
      `COURSE SYLLABUS — ${activeCourse.title}`,
      `Instructor: ${activeCourse.instructor}`,
      `Difficulty: ${activeCourse.difficulty} | Duration: ${activeCourse.duration} | Language: ${activeCourse.language}`,
      ``,
      `OVERVIEW`,
      activeCourse.overview,
      ``,
      `CURRICULUM MODULES`,
      ...displayModules.flatMap((m, idx) => [
        `\n${idx + 1}. ${m.title} (${m.lessons} lessons)`,
        ...(m.items || []).map((it, j) => `   ${idx + 1}.${j + 1} ${it.title}`),
      ]),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(activeCourse.title || "course").replace(/[^a-z0-9]+/gi, "_").toLowerCase()}_syllabus.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    setMessageSent(true);
    setTimeout(() => {
      setMessageSent(false);
      setMessageText("");
      setShowMessageModal(false);
    }, 1500);
  };

  const activeCourse = dbCourse
    ? {
        ...COURSE,
        title: dbCourse.title || dbCourse.name || COURSE.title,
        overview: dbCourse.description || COURSE.overview,
        difficulty: dbCourse.difficulty || COURSE.difficulty,
        duration: dbCourse.duration || COURSE.duration,
        tags: [dbCourse.categoryName || dbCourse.category || "Development", "Web 3.0"],
        totalModules: displayModules.length,
      }
    : { ...COURSE, totalModules: displayModules.length };

  const toggleModule = (id) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allExpanded =
    displayModules.length > 0 && displayModules.every((m) => expandedModules.has(m.id));

  const handleToggleExpandAll = () => {
    if (allExpanded) {
      setExpandedModules(new Set());
    } else {
      setExpandedModules(new Set(displayModules.map((m) => m.id)));
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "completed":
        return <CheckCircle size={20} className="text-emerald-500" />;
      case "in_progress":
        return (
          <div className="w-5 h-5 rounded-full border-2 border-[#6C1D5F] flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-[#6C1D5F]" />
          </div>
        );
      case "locked":
      default:
        return <Lock size={18} className="text-slate-300" />;
    }
  };

  const getLessonIcon = (status) => {
    switch (status) {
      case "completed":
        return <CheckCircle size={16} className="text-emerald-500" />;
      case "in_progress":
        return (
          <div className="w-5 h-5 rounded-full bg-[#6C1D5F] flex items-center justify-center">
            <Play size={10} className="text-white ml-0.5" fill="white" />
          </div>
        );
      case "locked":
      default:
        return <Lock size={14} className="text-slate-300" />;
    }
  };

  return (
    <div className="max-w-[1100px] w-full mx-auto px-6 md:px-8 py-8 space-y-8 animate-fadeIn">
      {/* ── Hero Banner ─────────────────────────────────────────── */}
      <div className={`relative rounded-2xl overflow-hidden h-[240px] bg-gradient-to-r ${activeCourse.bannerGradient}`}>
        {/* Decorative overlay pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full border-[40px] border-white" />
          <div className="absolute right-40 bottom-0 w-60 h-60 rounded-full border-[30px] border-white" />
        </div>
        {/* Dark gradient overlay at bottom */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-end h-full p-7 text-white">
          <div className="flex items-center gap-2 mb-3">
            {activeCourse.tags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-bold uppercase tracking-wider bg-white/20 backdrop-blur-sm px-2.5 py-1 rounded-md border border-white/10"
              >
                {tag}
              </span>
            ))}
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight leading-tight max-w-[600px]">
            {activeCourse.title}
          </h1>
          <div className="flex items-center gap-2 mt-2.5 text-white/80 text-[13px]">
            <User size={14} />
            <span className="font-medium">{activeCourse.instructor}</span>
          </div>
        </div>
      </div>

      {/* ── Main Content Grid ──────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Overview + Curriculum */}
        <div className="lg:col-span-2 space-y-6">
          {/* Course Overview Card */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-5">
            <h2 className="text-[18px] font-bold text-slate-800">Course Overview</h2>
            <p className="text-[13.5px] text-slate-500 leading-relaxed">{activeCourse.overview}</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-3 border-t border-slate-100">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Difficulty</span>
                <p className="text-[13px] font-bold text-slate-800 mt-1">{activeCourse.difficulty}</p>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Language</span>
                <p className="text-[13px] font-bold text-slate-800 mt-1">{activeCourse.language}</p>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Duration</span>
                <p className="text-[13px] font-bold text-slate-800 mt-1">{activeCourse.duration}</p>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Lessons</span>
                <p className="text-[13px] font-bold text-slate-800 mt-1">{activeCourse.lessons}</p>
              </div>
            </div>
          </div>

          {/* Course Curriculum */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-800">Course Curriculum</h2>
                <p className="text-[12.5px] text-slate-400 mt-0.5">
                  Explore {activeCourse.totalModules} modules designed to take you from expert to visionary.
                </p>
              </div>
              <button
                type="button"
                onClick={handleToggleExpandAll}
                className="text-[12px] font-bold text-slate-500 hover:text-slate-700 flex items-center gap-1 cursor-pointer bg-transparent border-none outline-none"
              >
                {allExpanded ? "Collapse All" : "Expand All"}
                {allExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
            </div>

            {/* Module Accordion */}
            <div className="space-y-3">
              {displayModules.map((mod) => {
                const isExpanded = expandedModules.has(mod.id);
                const isCompleted = mod.status === "completed";
                const isInProgress = mod.status === "in_progress";

                return (
                  <div
                    key={mod.id}
                    className={`rounded-2xl border overflow-hidden transition-all duration-200 ${
                      isInProgress
                        ? "bg-[#6C1D5F]/[0.03] border-[#6C1D5F]/15"
                        : "bg-white border-slate-200/80"
                    }`}
                  >
                    {/* Module Header */}
                    <button
                      onClick={() => toggleModule(mod.id)}
                      className={`w-full flex items-center gap-3 p-4 text-left cursor-pointer bg-transparent border-none outline-none transition-colors hover:bg-slate-50/50 ${
                        isInProgress ? "hover:bg-[#6C1D5F]/[0.05]" : ""
                      }`}
                    >
                      {getStatusIcon(mod.status)}
                      <div className="flex-1 min-w-0">
                        <h3
                          className={`text-[14px] font-bold ${
                            isInProgress ? "text-white" : "text-slate-800"
                          } ${isInProgress ? "!text-slate-800" : ""}`}
                        >
                          {mod.title}
                        </h3>
                        <p className="text-[11px] text-slate-400 font-medium mt-0.5 uppercase tracking-wider">
                          {mod.lessons} LESSONS • {mod.duration} •{" "}
                          {isCompleted
                            ? "COMPLETED"
                            : isInProgress
                            ? `${mod.progressPercent}% PROGRESS`
                            : "LOCKED"}
                        </p>
                      </div>

                      {/* AI Summarize button for completed modules */}
                      {isCompleted && (
                        <span
                          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#6C1D5F] text-white text-[11px] font-bold hover:bg-[#521347] transition-colors"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Sparkles size={12} />
                          Summarize Module
                        </span>
                      )}

                      {isExpanded ? (
                        <ChevronUp size={18} className="text-slate-400 shrink-0" />
                      ) : (
                        <ChevronDown size={18} className="text-slate-400 shrink-0" />
                      )}
                    </button>

                    {/* Expanded Lessons */}
                    {isExpanded && (
                      <div className="border-t border-slate-100 bg-white">
                        {mod.items.length === 0 ? (
                          <div className="px-5 py-4 flex items-center justify-between text-xs text-slate-400">
                            <span>No lessons added to this module yet.</span>
                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/student/courses/${courseId}/modules/${mod.id}`)
                              }
                              className="text-[#6C1D5F] font-bold hover:underline bg-transparent border-none cursor-pointer"
                            >
                              Open Module →
                            </button>
                          </div>
                        ) : (
                          mod.items.map((item, idx) => (
                            <button
                              key={item.id ?? idx}
                              type="button"
                              onClick={() => {
                                if (item.status !== "locked") {
                                  navigate(
                                    `/student/courses/${courseId}/modules/${mod.id}/lessons/${item.id ?? idx + 1}`
                                  );
                                }
                              }}
                            className={`w-full flex items-center gap-3 px-6 py-3.5 text-left border-b border-slate-50 last:border-0 transition-colors bg-transparent border-none outline-none ${
                              item.status === "locked"
                                ? "opacity-60 cursor-default"
                                : "hover:bg-slate-50 cursor-pointer"
                            }`}
                          >
                            {/* Left accent bar for in-progress */}
                            {item.status === "in_progress" && (
                              <div className="w-[3px] h-8 bg-[#6C1D5F] rounded-full absolute left-0" />
                            )}
                            <div className="relative flex items-center">
                              {getLessonIcon(item.status)}
                            </div>
                            <span
                              className={`flex-1 text-[13px] font-medium ${
                                item.status === "locked" ? "text-slate-400" : "text-slate-700"
                              }`}
                            >
                              {item.title}
                            </span>
                            {item.status === "in_progress" && (
                              <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 px-2 py-0.5 rounded border border-amber-200">
                                IN PROGRESS
                              </span>
                            )}
                            <span className="text-[12px] text-slate-400 font-medium tabular-nums">
                              {item.duration}
                            </span>
                          </button>
                        )))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Instructor Footer */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#6C1D5F] to-[#84117C] flex items-center justify-center text-white font-bold text-[14px] shrink-0">
              SJ
            </div>
            <div className="flex-1 text-center sm:text-left">
              <p className="text-[13px] font-bold text-slate-700">
                Have questions about the curriculum?
              </p>
              <p className="text-[11.5px] text-slate-400">
                {COURSE.instructor} is available for office hours every Thursday.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleDownloadSyllabus}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-[12px] font-bold hover:bg-slate-50 transition-all cursor-pointer outline-none"
              >
                <Download size={14} />
                Download Syllabus
              </button>
              <button
                type="button"
                onClick={() => setShowMessageModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6C1D5F] text-white text-[12px] font-bold hover:bg-[#521347] transition-all cursor-pointer border-none outline-none shadow-sm shadow-[#6C1D5F]/15"
              >
                <MessageSquare size={14} />
                Message Instructor
              </button>
            </div>
          </div>

          {showMessageModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
              <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[16px] font-bold text-slate-800">
                    Message {activeCourse.instructor}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowMessageModal(false)}
                    className="text-slate-400 hover:text-slate-600 text-lg font-bold cursor-pointer bg-transparent border-none"
                  >
                    ✕
                  </button>
                </div>
                {messageSent ? (
                  <div className="py-6 text-center space-y-2">
                    <CheckCircle size={36} className="mx-auto text-emerald-500" />
                    <p className="text-sm font-bold text-slate-700">Message sent to {activeCourse.instructor}!</p>
                    <p className="text-xs text-slate-400">You will receive a reply in your notifications.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSendMessage} className="space-y-4">
                    <p className="text-xs text-slate-500">
                      Course: <span className="font-semibold text-slate-700">{activeCourse.title}</span>
                    </p>
                    <textarea
                      rows={4}
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder="Write your question about this course or module..."
                      className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-700 focus:outline-none focus:border-[#6C1D5F]"
                      required
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowMessageModal(false)}
                        className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-[#6C1D5F] text-white text-xs font-bold hover:bg-[#521347] cursor-pointer border-none"
                      >
                        Send Message
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Progress Sidebar */}
        <div className="space-y-5">
          {/* Your Progress Card */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-slate-800">Your Progress</h3>
              <span className="text-2xl font-black text-[#6C1D5F]">
                {courseProgress?.percentage ?? activeCourse.progress}%
              </span>
            </div>

            {/* Progress Bar */}
            <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#6C1D5F] to-[#84117C] transition-all duration-700"
                style={{ width: `${courseProgress?.percentage ?? activeCourse.progress}%` }}
              />
            </div>

            <div className="space-y-2.5 pt-2">
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="text-slate-500 font-medium">Completed Modules</span>
                <span className="font-bold text-[#6C1D5F]">
                  {COURSE.completedModules} / {COURSE.totalModules}
                </span>
              </div>
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="text-slate-500 font-medium">Estimated Finish</span>
                <span className="font-bold text-slate-700">{COURSE.estimatedFinish}</span>
              </div>
            </div>

            {/* Resume Learning Button */}
            <button
              onClick={() => {
                const firstLessonId = displayModules[0]?.items[0]?.id || 1;
                navigate(`/student/courses/${courseId}/lessons/${firstLessonId}`);
              }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#6C1D5F] text-white text-[13px] font-bold hover:bg-[#521347] transition-all cursor-pointer border-none outline-none shadow-sm shadow-[#6C1D5F]/15"
            >
              Resume Learning
              <PlayCircle size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
