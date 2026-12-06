import { useState, useEffect, useCallback } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import dashboardService from "@/features/dashboard/services/dashboardService";

export default function EnrollmentChart() {
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [autoRetryCount, setAutoRetryCount] = useState(0);

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(false);
      const response = await dashboardService.getEnrollmentAnalytics();
      setChartData(Array.isArray(response) ? response : []);
    } catch (error) {
      console.error("Failed to load enrollment analytics:", error);
      setChartData([]);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics, autoRetryCount]);

  useEffect(() => {
    if (!loadError || autoRetryCount >= 2) return undefined;
    const timer = window.setTimeout(() => {
      setAutoRetryCount((count) => count + 1);
    }, 2500 * (autoRetryCount + 1));
    return () => window.clearTimeout(timer);
  }, [loadError, autoRetryCount]);

  return (
    <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 flex flex-col text-left">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-[13px] font-bold text-slate-900 tracking-tight">
            Enrollments by Course
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Current student assignments grouped by course
          </p>
        </div>
      </div>

      {/* Chart Section */}
      <div className="flex-1 min-h-[200px] pt-5">
        {loading ? (
          <div className="flex items-center justify-center h-[200px]">
            <p className="text-xs text-slate-400 font-medium">
              Loading analytics...
            </p>
          </div>
        ) : chartData.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 h-[200px]">
            <p className={`text-xs font-medium ${loadError ? "text-red-600" : "text-slate-400"}`}>
              {loadError ? "Could not load analytics from the server." : "No analytics data available"}
            </p>
            {loadError && (
              <button
                type="button"
                onClick={() => { setAutoRetryCount(0); loadAnalytics(); }}
                className="rounded-md bg-[#6C1D5F] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#4A1E47]"
              >
                Retry
              </button>
            )}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={chartData}
              margin={{
                top: 10,
                right: 5,
                left: -25,
                bottom: 0,
              }}
            >
              {/* Grid */}
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#f1f5f9"
              />

              {/* X Axis */}
              <XAxis
                dataKey="label"
                tick={{
                  fill: "#94a3b8",
                  fontSize: 10,
                  fontWeight: 600,
                }}
                axisLine={false}
                tickLine={false}
              />

              {/* Y Axis */}
              <YAxis
                tick={{
                  fill: "#94a3b8",
                  fontSize: 10,
                }}
                axisLine={false}
                tickLine={false}
              />

              {/* Tooltip */}
              <Tooltip
                cursor={{ fill: "rgba(108,29,95,0.04)" }}
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                  fontSize: "11px",
                  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)",
                }}
              />

              {/* Bars */}
              <Bar
                dataKey="enrollments"
                fill="#6C1D5F"
                radius={[4, 4, 0, 0]}
                barSize={24}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}