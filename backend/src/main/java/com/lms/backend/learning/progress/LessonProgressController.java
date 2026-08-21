package com.lms.backend.learning.progress;

import com.lms.backend.common.ApiResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/progress")
@CrossOrigin(origins = "*")
public class LessonProgressController {

    @Autowired
    private LessonProgressService progressService;

    @PostMapping("/mark")
    public ResponseEntity<ApiResponse<LessonProgress>> markProgress(@RequestBody Map<String, Object> payload) {
        String studentId = payload.get("studentId") != null ? payload.get("studentId").toString() : "s4";
        Long courseId = payload.get("courseId") != null ? Long.parseLong(payload.get("courseId").toString()) : 1L;
        Long contentId = payload.get("contentId") != null ? Long.parseLong(payload.get("contentId").toString()) : 1L;
        boolean completed = payload.get("completed") != null && Boolean.parseBoolean(payload.get("completed").toString());

        LessonProgress saved = progressService.markProgress(studentId, courseId, contentId, completed);
        return ResponseEntity.ok(new ApiResponse<>(saved));
    }

    @GetMapping("/student/{studentId}/course/{courseId}")
    public ApiResponse<Map<String, Object>> getCourseProgress(
            @PathVariable String studentId,
            @PathVariable Long courseId) {
        return new ApiResponse<>(progressService.getCourseProgress(studentId, courseId));
    }
}
