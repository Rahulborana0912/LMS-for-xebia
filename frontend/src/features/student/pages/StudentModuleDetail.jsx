import React, { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Lock,
  Clock,
  FileText,
  PlayCircle,
  BookOpen,
  Sparkles,
  Loader2,
} from "lucide-react";
import api from "@/shared/services/api";
import { useAuth, DEFAULT_STUDENT_ID } from "@/shared/context/AuthContext";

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

export default function StudentModuleDetail() {
  const { courseId, moduleId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const studentId = currentUser?.id || DEFAULT_STUDENT_ID;

  const numericCourseId = courseId && !isNaN(courseId) ? parseInt(courseId, 10) : 1;
  const numericModuleId = moduleId && !isNaN(moduleId) ? parseInt(moduleId, 10) : null;

  const [course, setCourse] = useState(null);
  const [allModules, setAllModules] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [completedIds, setCompletedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      setLoading(true);
      try {
        const [courseRes, modulesRes, progressRes] = await Promise.all([
          api.get(`/courses/${numericCourseId}`).catch(() => null),
          api.get(`/modules?courseId=${numericCourseId}`).catch(() => null),
          api.get(`/progress/student/${studentId}/course/${numericCourseId}`).catch(() => null),
        ]);

        if (!active) return;

        if (courseRes?.data?.data) setCourse(courseRes.data.data);

        const mods = (modulesRes?.data?.data || []).sort(
          (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.id - b.id
        );
        setAllModules(mods);

        const doneIds = progressRes?.data?.data?.completedContentIds || [];
        setCompletedIds(doneIds.map((id) => Number(id)));

        const currentMod =
          mods.find((m) => Number(m.id) === numericModuleId) || mods[0] || null;

        if (currentMod) {
          const [subRes, allContentsRes] = await Promise.all([
            api.get(`/submodules?moduleId=${currentMod.id}`).catch(() => null),
            api.get("/contents").catch(() => null),
          ]);
          if (!active) return;

          const subModules = subRes?.data?.data || [];
          const subIds = new Set(subModules.map((s) => Number(s.id)));
          const allContents = allContentsRes?.data?.data || [];
          const modContents = allContents.filter((c) => subIds.has(Number(c.subModuleId)));

          setLessons(modContents);
          setSelectedLesson(modContents[0] || null);
        } else {
          setLessons([]);
          setSelectedLesson(null);
        }
      } catch (err) {
        console.error("[StudentModuleDetail] Failed to load module:", err);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();
    return () => {
      active = false;
    };
  }, [numericCourseId, numericModuleId, studentId]);

  const currentModuleIndex = useMemo(() => {
    if (!allModules.length) return -1;
    const idx = allModules.findIndex((m) => Number(m.id) === numericModuleId);
    return idx >= 0 ? idx : 0;
  }, [allModules, numericModuleId]);

  const currentModule = currentModuleIndex >= 0 ? allModules[currentModuleIndex] : null;
  const prevModule = currentModuleIndex > 0 ? allModules[currentModuleIndex - 1] : null;
  const nextModule =
    currentModuleIndex >= 0 && currentModuleIndex < allModules.length - 1
      ? allModules[currentModuleIndex + 1]
      : null;

  const completedInModule = lessons.filter((l) => completedIds.includes(Number(l.id))).length;
  const moduleProgress =
    lessons.length > 0 ? Math.round((completedInModule / lessons.length) * 100) : 0;
  const isModuleComplete = lessons.length > 0 && completedInModule === lessons.length;

  const markLesson = async (contentId, completed) => {
    setSavingId(contentId);
    try {
      await api.post("/progress/mark", {
        studentId,
        courseId: numericCourseId,
        contentId: Number(contentId),
        completed,
      });
      setCompletedIds((prev) => {
        const set = new Set(prev.map(Number));
        if (completed) set.add(Number(contentId));
        else set.delete(Number(contentId));
        return Array.from(set);
      });
    } catch (err) {
      console.error("[StudentModuleDetail] Failed to save progress:", err);
    } finally {
      setSavingId(null);
    }
  };

  const handleCompleteModule = async () => {
    if (!lessons.length) return;
    setSavingId("module");
    try {
      await Promise.all(
        lessons.map((l) =>
          api.post("/progress/mark", {
            studentId,
            courseId: numericCourseId,
            contentId: Number(l.id),
            completed: true,
          })
        )
      );
      setCompletedIds((prev) => {
        const set = new Set(prev.map(Number));
        lessons.forEach((l) => set.add(Number(l.id)));
        return Array.from(set);
      });
    } catch (err) {
      console.error("[StudentModuleDetail] Failed to complete module:", err);
    } finally {
      setSavingId(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1100px] w-full mx-auto px-6 py-20 flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-[#6C1D5F]" />
        <p className="text-sm font-medium">Loading module & saved progress...</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1140px] w-full mx-auto px-6 md:px-8 py-8 space-y-6 animate-fadeIn">
      {/* Top Breadcrumb & Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(`/student/courses/${numericCourseId}`)}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-[#6C1D5F] bg-white border border-slate-200 px-3.5 py-2 rounded-xl cursor-pointer"
        >
          <ArrowLeft size={14} /> Back to {course?.title || "Course Overview"}
        </button>

        <div className="flex items-center gap-2">
          {prevModule && (
            <button
              type="button"
              onClick={() =>
                navigate(`/student/courses/${numericCourseId}/modules/${prevModule.id}`)
              }
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 px-3.5 py-2 rounded-xl cursor-pointer"
            >
              <ArrowLeft size={14} /> Previous Module
            </button>
          )}
          {nextModule && (
            <button
              type="button"
              onClick={() =>
                navigate(`/student/courses/${numericCourseId}/modules/${nextModule.id}`)
              }
              className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#6C1D5F] hover:bg-[#521347] px-4 py-2 rounded-xl cursor-pointer border-none"
            >
              Next Module <ArrowRight size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Video Player + Active Lesson + Module Header */}
        <div className="lg:col-span-2 space-y-6">
          {/* Module Header Card */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-[#6C1D5F]/10 text-[#6C1D5F] px-2.5 py-1 rounded-md">
                  MODULE {currentModuleIndex + 1} OF {allModules.length || 1}
                </span>
                {isModuleComplete && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md">
                    <CheckCircle size={12} /> Completed
                  </span>
                )}
              </div>
              <span className="text-xs font-bold text-[#6C1D5F]">
                {moduleProgress}% Complete ({completedInModule}/{lessons.length})
              </span>
            </div>

            <h1 className="text-2xl font-black text-slate-900">
              {currentModule?.title || "Course Module"}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {currentModule?.description ||
                "Explore the lessons below and mark them complete to save your progress."}
            </p>

            {/* Progress Bar */}
            <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#6C1D5F] to-[#84117C] transition-all duration-500"
                style={{ width: `${moduleProgress}%` }}
              />
            </div>

            {/* Complete Module Action */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                disabled={savingId === "module" || isModuleComplete || lessons.length === 0}
                onClick={handleCompleteModule}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border-none ${
                  isModuleComplete
                    ? "bg-emerald-100 text-emerald-700 cursor-default"
                    : "bg-[#6C1D5F] text-white hover:bg-[#521347]"
                }`}
              >
                <CheckCircle size={14} />
                {savingId === "module"
                  ? "Saving..."
                  : isModuleComplete
                  ? "Module Completed (Saved)"
                  : "Complete This Module"}
              </button>

              {nextModule && (
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/student/courses/${numericCourseId}/modules/${nextModule.id}`)
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Continue to {nextModule.title} <ArrowRight size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Embedded Video / Lesson Content Player */}
          {selectedLesson && (
            <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden">
              <div className="relative bg-slate-900 aspect-video">
                {selectedLesson.videoUrl ? (
                  /\.(mp4|webm|ogg)(\?.*)?$/i.test(selectedLesson.videoUrl) ? (
                    <video
                      src={selectedLesson.videoUrl}
                      controls
                      className="w-full h-full object-contain bg-black"
                    />
                  ) : (
                    <iframe
                      src={getEmbedVideoUrl(selectedLesson.videoUrl)}
                      title={selectedLesson.title}
                      className="w-full h-full border-none"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  )
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center text-white bg-gradient-to-br from-slate-800 to-slate-950 space-y-3">
                    <BookOpen size={36} className="text-purple-300" />
                    <h3 className="text-lg font-bold">{selectedLesson.title}</h3>
                    <p className="text-sm text-slate-300 max-w-lg">
                      {selectedLesson.content || "Reading lesson material."}
                    </p>
                  </div>
                )}
              </div>

              <div className="p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">{selectedLesson.title}</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    {selectedLesson.content || "Watch the lesson and mark it complete."}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={savingId === selectedLesson.id}
                  onClick={() =>
                    markLesson(
                      selectedLesson.id,
                      !completedIds.includes(Number(selectedLesson.id))
                    )
                  }
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer border-none ${
                    completedIds.includes(Number(selectedLesson.id))
                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                      : "bg-[#6C1D5F] text-white hover:bg-[#521347]"
                  }`}
                >
                  <CheckCircle size={14} />
                  {savingId === selectedLesson.id
                    ? "Saving..."
                    : completedIds.includes(Number(selectedLesson.id))
                    ? "Completed ✓"
                    : "Mark Lesson Complete"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Module Lessons + All Course Modules */}
        <div className="space-y-5">
          {/* Lessons in this Module */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <PlayCircle size={16} className="text-[#6C1D5F]" />
              Lessons in This Module ({lessons.length})
            </h3>

            {lessons.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                No lessons added to this module yet.
              </p>
            ) : (
              <div className="space-y-2">
                {lessons.map((lesson, idx) => {
                  const isDone = completedIds.includes(Number(lesson.id));
                  const isSelected = selectedLesson?.id === lesson.id;
                  return (
                    <div
                      key={lesson.id}
                      onClick={() => setSelectedLesson(lesson)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        isSelected
                          ? "border-[#6C1D5F] bg-[#6C1D5F]/5"
                          : "border-slate-200/80 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {isDone ? (
                          <CheckCircle size={16} className="text-emerald-600 shrink-0" />
                        ) : lesson.videoUrl ? (
                          <PlayCircle size={16} className="text-[#6C1D5F] shrink-0" />
                        ) : (
                          <FileText size={16} className="text-slate-400 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-800 truncate">
                            {idx + 1}. {lesson.title}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {lesson.videoUrl ? "Video Lesson" : "Reading Material"}
                          </p>
                        </div>
                      </div>
                      {isDone && (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full shrink-0">
                          Done
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* All Modules Switcher */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Sparkles size={16} className="text-[#6C1D5F]" />
              Course Modules ({allModules.length})
            </h3>
            <div className="space-y-2">
              {allModules.map((mod, idx) => {
                const isCurrent = currentModule?.id === mod.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() =>
                      navigate(`/student/courses/${numericCourseId}/modules/${mod.id}`)
                    }
                    className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      isCurrent
                        ? "border-[#6C1D5F] bg-[#6C1D5F]/10 text-[#6C1D5F]"
                        : "border-slate-200/80 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-xs font-bold truncate">
                      {idx + 1}. {mod.title}
                    </span>
                    <ArrowRight size={13} className="shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
