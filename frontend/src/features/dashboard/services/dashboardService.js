import api from "@/shared/services/api";

const unwrapData = (response, endpoint) => {
  const payload = response?.data?.data;
  if (payload === undefined || payload === null) {
    throw new Error(`Invalid response from ${endpoint}: missing data payload`);
  }
  return payload;
};

const dashboardService = {
  async getDashboardStats() {
    const endpoint = "/dashboard/stats";
    const response = await api.get(endpoint);
    const stats = unwrapData(response, endpoint);
    const required = [
      "totalCategories", "totalCourses", "totalModules", "totalContents",
      "totalStudents", "totalEnrollments", "totalInstructors",
    ];
    if (!stats || typeof stats !== "object" || Array.isArray(stats) || required.some((key) =>
      typeof stats[key] !== "number" || !Number.isFinite(stats[key]))) {
      throw new Error(`Invalid statistics payload from ${endpoint}`);
    }
    return stats;
  },

  async getRecentCourses() {
    const endpoint = "/dashboard/recent-courses";
    const response = await api.get(endpoint);
    const courses = unwrapData(response, endpoint);
    if (!Array.isArray(courses)) {
      throw new Error(`Invalid courses payload from ${endpoint}`);
    }
    return courses;
  },

  async getEnrollmentAnalytics() {
    const endpoint = "/dashboard/analytics/enrollments";
    const response = await api.get(endpoint);
    const rows = unwrapData(response, endpoint);
    if (!Array.isArray(rows) || rows.some((row) =>
      typeof row?.label !== "string" || typeof row?.enrollments !== "number" || !Number.isFinite(row.enrollments))) {
      throw new Error(`Invalid enrollment analytics payload from ${endpoint}`);
    }
    return rows;
  },
};

export default dashboardService;