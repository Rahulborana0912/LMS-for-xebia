package com.lms.backend.learning.progress;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface LessonProgressRepository extends JpaRepository<LessonProgress, Long> {
    List<LessonProgress> findByStudentIdAndCourseId(String studentId, Long courseId);
    Optional<LessonProgress> findByStudentIdAndCourseIdAndContentId(String studentId, Long courseId, Long contentId);
}
