package com.lms.backend.attendance;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    List<Attendance> findByStudentId(String studentId);
    List<Attendance> findByStudentIdAndCourseId(String studentId, String courseId);
    Optional<Attendance> findByStudentIdAndCourseIdAndDate(String studentId, String courseId, String date);
}
