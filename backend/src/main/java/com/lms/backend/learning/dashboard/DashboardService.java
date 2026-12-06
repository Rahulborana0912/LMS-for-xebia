package com.lms.backend.learning.dashboard;

import java.util.List;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import com.lms.backend.learning.category.CategoryRepository;
import com.lms.backend.learning.content.ContentRepository;
import com.lms.backend.learning.course.CourseMapper;
import com.lms.backend.learning.course.CourseRepository;
import com.lms.backend.learning.course.dto.CourseResponse;
import com.lms.backend.learning.dashboard.dto.DashboardStatsResponse;
import com.lms.backend.learning.dashboard.dto.EnrollmentAnalyticsResponse;
import com.lms.backend.learning.module.ModuleRepository;
import com.lms.backend.learning.submodule.SubModuleRepository;
import com.lms.backend.student.StudentRepository;
import com.lms.backend.trainer.TrainerRepository;
import com.lms.backend.batch.BatchRepository;
import com.lms.backend.approval.ApprovalRequestRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {
    private final CategoryRepository categoryRepository;
    private final CourseRepository courseRepository;
    private final ModuleRepository moduleRepository;
    private final SubModuleRepository submoduleRepository;
    private final ContentRepository contentRepository;
    private final CourseMapper courseMapper;

    private final StudentRepository studentRepository;
    private final TrainerRepository trainerRepository;
    private final BatchRepository batchRepository;
    private final ApprovalRequestRepository approvalRequestRepository;
    private final JdbcTemplate jdbcTemplate;

    public DashboardStatsResponse getDashboardStats() {
        // Collect the dashboard's ten counters in one DB round-trip. This matters
        // when MySQL is reached over the remote Pinggy TCP tunnel.
        String sql = """
                SELECT
                    (SELECT COUNT(*) FROM categories) AS total_categories,
                    (SELECT COUNT(*) FROM courses) AS total_courses,
                    (SELECT COUNT(*) FROM modules) AS total_modules,
                    (SELECT COUNT(*) FROM sub_modules) AS total_submodules,
                    (SELECT COUNT(*) FROM contents) AS total_contents,
                    (SELECT COUNT(*) FROM student) AS total_students,
                    (SELECT COUNT(*) FROM student WHERE course IS NOT NULL AND TRIM(course) <> '') AS total_enrollments,
                    (SELECT COUNT(*) FROM trainer) AS total_instructors,
                    (SELECT COUNT(*) FROM batch) AS total_batches,
                    (SELECT COUNT(*) FROM approval_requests) AS pending_approvals
                """;

        return jdbcTemplate.queryForObject(sql, (rs, rowNum) -> new DashboardStatsResponse(
                rs.getLong("total_categories"),
                rs.getLong("total_courses"),
                rs.getLong("total_modules"),
                rs.getLong("total_submodules"),
                rs.getLong("total_contents"),
                rs.getLong("total_students"),
                rs.getLong("total_enrollments"),
                rs.getLong("total_instructors"),
                rs.getLong("total_batches"),
                rs.getLong("pending_approvals")));
    }
    public List<CourseResponse> getRecentCourses() {

    return courseRepository
            .findTop5ByOrderByIdDesc()
            .stream()
            .map(courseMapper::toResponse)
            .toList();
    }
    public List<EnrollmentAnalyticsResponse> getEnrollmentAnalytics(String period) {
        // The schema stores each student's assigned course, but no enrollment
        // timestamp. Group the real enrollment records by course rather than
        // returning fabricated week/month values.
        String sql = """
                SELECT COALESCE(NULLIF(TRIM(course), ''), 'Unassigned') AS label,
                       COUNT(*) AS enrollments
                FROM student
                GROUP BY COALESCE(NULLIF(TRIM(course), ''), 'Unassigned')
                ORDER BY enrollments DESC, label ASC
                """;

        return jdbcTemplate.query(sql, (rs, rowNum) ->
                new EnrollmentAnalyticsResponse(rs.getString("label"), rs.getLong("enrollments")));
    }
}




