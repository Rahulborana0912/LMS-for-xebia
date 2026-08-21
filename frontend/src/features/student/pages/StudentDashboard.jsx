import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  Award,
  Calendar,
  CheckCircle,
  TrendingUp,
  Clock,
  AlertCircle,
  ChevronRight,
  PlayCircle,
  Activity,
  ArrowUpRight,
} from "lucide-react";
import courseService from "@/features/courses/services/courseService";
import studentService from "@/features/student/services/studentService";
import assignmentService from "@/features/assignments/services/assignmentService";
import { useAuth, DEFAULT_STUDENT_ID } from "@/shared/context/AuthContext";
import { Badge } from "@/shared/components/ui/badge";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Progress } from "@/shared/components/ui/progress";
import { Button } from "@/shared/components/ui/button";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const studentId = currentUser?.id || DEFAULT_STUDENT_ID;
  const studentName = currentUser?.name || "Student";

  const [courses, setCourses] = useState([]);
  const [gradeStats, setGradeStats] = useState(null);
  const [attendanceStats, setAttendanceStats] = useState(null);
  const [pendingTasksCount, setPendingTasksCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [coursesData, gradeRes, attendanceRes, assignmentStats] = await Promise.all([
          courseService.getAllCourses().catch(() => []),
          studentService.getGradeStats({ studentId }).catch(() => null),
          studentService.getAttendanceStats(studentId).catch(() => null),
          assignmentService.getStudentAssignmentStats(studentId).catch(() => null),
        ]);

        setCourses(coursesData || []);
        if (gradeRes && gradeRes.data) {
          setGradeStats(gradeRes.data);
        }
        if (attendanceRes && attendanceRes.data) {
          setAttendanceStats(attendanceRes.data);
        }
        if (assignmentStats && typeof assignmentStats.pending === "number") {
          setPendingTasksCount(assignmentStats.pending);
        }
      } catch (err) {
        console.error("[StudentDashboard] Failed to load dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [studentId]);

  const todayStr = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const cgpaValue = gradeStats?.cgpa && gradeStats.cgpa > 0 ? gradeStats.cgpa.toFixed(1) : "--";
  const attendanceVal = attendanceStats?.attendancePercentage != null ? `${attendanceStats.attendancePercentage}%` : "--";

  return (
    <div className="max-w-[1000px] w-full mx-auto px-6 md:px-8 py-8 space-y-8 animate-fadeIn">
      {/* ── Welcome Banner ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#6C1D5F] via-[#84117C] to-[#4A1E47] rounded-3xl p-8 text-white shadow-xl shadow-[#6C1D5F]/15">
        <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-10 pointer-events-none hidden md:block">
          <div className="w-full h-full border-[32px] border-white rounded-full translate-x-12 translate-y-12" />
        </div>
        <div className="relative z-10 space-y-2.5 max-w-[620px]">
          <Badge className="bg-white/15 border-none text-white hover:bg-white/20 text-[10px] font-bold uppercase py-1 px-3 rounded-full shrink-0">
            ⚡ Welcome Back
          </Badge>
          <h2 className="text-3xl md:text-4xl font-black tracking-tight leading-tight">
            Welcome back, {studentName}!
          </h2>
          <p className="text-[13.5px] text-white/80 leading-relaxed">
            Today is {todayStr}. Explore your active learning paths, assignments, and course updates below.
          </p>
        </div>
      </section>

      {/* ── Quick Stats Grid ── */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Attendance */}
        <Card className="bg-white border-slate-200/70 shadow-sm hover:shadow-md transition-all h-[135px]">
          <CardContent className="p-5 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between w-full">
              <span className="text-[12px] font-bold text-slate-400 uppercase tracking-wider">Attendance</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                <CheckCircle size={16} />
              </div>
            </div>
            <div className="w-full">
              <h3 className="text-2xl font-extrabold text-slate-800 tracking-tight">{loading ? "..." : attendanceVal}</h3>
              <p className="text-[10px] text-slate-400 font-semibold mt-1">
                {attendanceStats ? `${attendanceStats.presentDays}/${attendanceStats.totalDays} days present` : "Live attendance tracking"}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* GPA */}
        <Card className="bg-white border-slate-200/70 shadow-sm hover:shadow-md transition-all h-[135px]">
          <CardContent className="p-5 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between w-full">
              <span className="text-[12px] font-bold text-slate-400 uppercase tracking-wider">Current GPA</span>
              <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100">
                <TrendingUp size={16} />
              </div>
            </div>
            <div>
              <h3 className="text-2xl font-extrabold text-slate-800 tracking-tight">{loading ? "..." : cgpaValue}</h3>
              <p className="text-[11px] text-slate-400 font-semibold mt-1">
                {cgpaValue !== "--" ? "Based on completed courses" : "No grades recorded"}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Enrolled Courses */}
        <Card className="bg-[#6C1D5F]/5 border-[#6C1D5F]/10 shadow-sm hover:shadow-md transition-all h-[135px]">
          <CardContent className="p-5 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between w-full">
              <span className="text-[12px] font-bold text-[#6C1D5F] uppercase tracking-wider">My Courses</span>
              <div className="w-8 h-8 rounded-xl bg-[#6C1D5F] text-white flex items-center justify-center shadow-sm shadow-[#6C1D5F]/20">
                <BookOpen size={15} />
              </div>
            </div>
            <div>
              <h3 className="text-2xl font-extrabold text-[#6C1D5F] tracking-tight">
                {loading ? "..." : courses.length}
              </h3>
              <p className="text-[11px] text-[#6C1D5F]/70 font-semibold mt-1">
                {courses.length === 1 ? "1 active course" : `${courses.length} active courses`}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Pending Tasks */}
        <Card className="bg-white border-slate-200/70 shadow-sm hover:shadow-md transition-all h-[135px]">
          <CardContent className="p-5 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between w-full">
              <span className="text-[12px] font-bold text-slate-400 uppercase tracking-wider">Pending Tasks</span>
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
                <AlertCircle size={16} />
              </div>
            </div>
            <div>
              <h3 className="text-2xl font-extrabold text-slate-800 tracking-tight">
                {loading ? "..." : pendingTasksCount}
              </h3>
              <p className="text-[11px] text-amber-600 font-semibold mt-1">
                {pendingTasksCount === 1 ? "1 assignment pending" : `${pendingTasksCount} assignments pending`}
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* ── Bento Grid: Course Progress & Timeline ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Course Progress */}
        <Card className="lg:col-span-2 bg-white border-slate-200/70 shadow-sm p-6 flex flex-col justify-between space-y-6">
          <div className="flex justify-between items-center w-full">
            <div>
              <h3 className="text-[16px] font-bold text-slate-800">Course Directory</h3>
              <p className="text-[11.5px] text-slate-400">Available learning tracks</p>
            </div>
            <button
              onClick={() => navigate("/student/courses")}
              className="text-[11.5px] font-bold text-[#6C1D5F] hover:underline flex items-center gap-0.5 cursor-pointer bg-transparent border-none outline-none"
            >
              View All <ChevronRight size={13} />
            </button>
          </div>

          <div className="space-y-4">
            {loading ? (
              [1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse bg-slate-50 border border-slate-100 rounded-xl h-[80px] p-4" />
              ))
            ) : courses.length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-sm">
                No courses currently available.
              </div>
            ) : (
              courses.slice(0, 4).map((c, index) => {
                const colors = ["#6C1D5F", "#01AC9F", "#84117C", "#FF6200"];
                const color = colors[index % colors.length];
                return (
                  <div
                    key={c.id || index}
                    className="p-4 rounded-xl border border-slate-100 hover:bg-slate-50/50 transition-all flex flex-col justify-between gap-2"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-[13.5px] font-bold text-slate-800 line-clamp-1">{c.title || c.name}</h4>
                        <p className="text-[11px] text-slate-400">{c.category || c.code || "General Studies"}</p>
                      </div>
                      <Badge className="bg-[#6C1D5F]/10 border border-[#6C1D5F]/20 text-[#6C1D5F] text-[10px] font-bold">
                        Active
                      </Badge>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>

        {/* Timeline / Recent Activity */}
        <Card className="lg:col-span-1 bg-white border-slate-200/70 shadow-sm p-6 flex flex-col justify-between space-y-6">
          <div>
            <h3 className="text-[16px] font-bold text-slate-800">Quick Links</h3>
            <p className="text-[11.5px] text-slate-400">Jump to student portals</p>
          </div>

          <div className="space-y-3 py-2 flex-1">
            <button
              onClick={() => navigate("/student/assessments")}
              className="w-full text-left p-3 rounded-xl border border-slate-100 hover:border-[#6C1D5F]/30 hover:bg-[#6C1D5F]/5 transition-all flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                  📋
                </div>
                <div>
                  <p className="text-[12.5px] font-bold text-slate-800">Assessments</p>
                  <p className="text-[10.5px] text-slate-400">View & take assessments</p>
                </div>
              </div>
              <ChevronRight size={14} className="text-slate-400 group-hover:translate-x-0.5 transition-transform" />
            </button>

            <button
              onClick={() => navigate("/student/assignments")}
              className="w-full text-left p-3 rounded-xl border border-slate-100 hover:border-teal-200 hover:bg-teal-50/30 transition-all flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
                  📝
                </div>
                <div>
                  <p className="text-[12.5px] font-bold text-slate-800">Assignments</p>
                  <p className="text-[10.5px] text-slate-400">Submit coursework</p>
                </div>
              </div>
              <ChevronRight size={14} className="text-slate-400 group-hover:translate-x-0.5 transition-transform" />
            </button>

            <button
              onClick={() => navigate("/student/quizzes")}
              className="w-full text-left p-3 rounded-xl border border-slate-100 hover:border-amber-200 hover:bg-amber-50/30 transition-all flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                  💡
                </div>
                <div>
                  <p className="text-[12.5px] font-bold text-slate-800">Quizzes</p>
                  <p className="text-[10.5px] text-slate-400">Practice knowledge tests</p>
                </div>
              </div>
              <ChevronRight size={14} className="text-slate-400 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}

