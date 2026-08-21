package com.lms.backend.learning.progress;

import com.lms.backend.learning.content.ContentRepository;
import com.lms.backend.learning.module.Module;
import com.lms.backend.learning.module.ModuleRepository;
import com.lms.backend.learning.submodule.SubModule;
import com.lms.backend.student.Student;
import com.lms.backend.student.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class LessonProgressService {

    @Autowired
    private LessonProgressRepository progressRepository;

    @Autowired
    private ModuleRepository moduleRepository;

    @Autowired
    private StudentRepository studentRepository;

    public LessonProgress markProgress(String studentId, Long courseId, Long contentId, boolean completed) {
        Optional<LessonProgress> existingOpt = progressRepository.findByStudentIdAndCourseIdAndContentId(studentId, courseId, contentId);

        LessonProgress progress;
        if (existingOpt.isPresent()) {
            progress = existingOpt.get();
            progress.setCompleted(completed);
            if (completed && progress.getCompletedAt() == null) {
                progress.setCompletedAt(LocalDateTime.now());
            }
        } else {
            progress = new LessonProgress(studentId, courseId, contentId, completed);
        }

        LessonProgress saved = progressRepository.save(progress);
        updateStudentOverallProgress(studentId);
        return saved;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getCourseProgress(String studentId, Long courseId) {
        List<LessonProgress> completedList = progressRepository.findByStudentIdAndCourseId(studentId, courseId)
                .stream()
                .filter(LessonProgress::isCompleted)
                .collect(Collectors.toList());

        Set<Long> completedContentIds = completedList.stream()
                .map(LessonProgress::getContentId)
                .collect(Collectors.toSet());

        List<Module> modules = moduleRepository.findByCourse_IdOrderBySortOrderAsc(courseId);

        long totalContents = 0;
        for (Module m : modules) {
            if (m.getSubModules() != null) {
                for (SubModule sm : m.getSubModules()) {
                    if (sm.getContents() != null) {
                        totalContents += sm.getContents().size();
                    }
                }
            }
        }

        long completedCount = completedContentIds.size();
        int percentage = totalContents > 0 ? (int) Math.round(((double) completedCount / totalContents) * 100) : 0;

        Map<String, Object> result = new HashMap<>();
        result.put("studentId", studentId);
        result.put("courseId", courseId);
        result.put("completedContentIds", completedContentIds);
        result.put("completedCount", completedCount);
        result.put("totalContents", totalContents);
        result.put("percentage", percentage);

        return result;
    }

    private void updateStudentOverallProgress(String studentId) {
        Optional<Student> studentOpt = studentRepository.findById(studentId);
        if (studentOpt.isPresent()) {
            Student student = studentOpt.get();
            // Recalculate average progress across all student's progress records
            List<LessonProgress> allProgress = progressRepository.findAll().stream()
                    .filter(p -> p.getStudentId().equalsIgnoreCase(studentId) && p.isCompleted())
                    .collect(Collectors.toList());

            if (!allProgress.isEmpty()) {
                int totalCompleted = allProgress.size();
                int overallPercent = Math.min(100, Math.max(student.getProgress(), (totalCompleted * 15)));
                student.setProgress(overallPercent);
                studentRepository.save(student);
            }
        }
    }
}
