package com.lms.backend.attendance;

import com.lms.backend.common.ApiResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attendance")
@CrossOrigin(origins = "*")
public class AttendanceController {

    @Autowired
    private AttendanceService attendanceService;

    @PostMapping("/mark")
    public ResponseEntity<ApiResponse<Attendance>> markAttendance(@RequestBody Attendance request) {
        Attendance saved = attendanceService.markAttendance(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(new ApiResponse<>(saved));
    }

    @GetMapping("/student/{studentId}")
    public ApiResponse<List<Attendance>> getStudentAttendance(@PathVariable String studentId) {
        return new ApiResponse<>(attendanceService.getStudentAttendance(studentId));
    }

    @GetMapping("/student/{studentId}/stats")
    public ApiResponse<Map<String, Object>> getStudentAttendanceStats(@PathVariable String studentId) {
        return new ApiResponse<>(attendanceService.getStudentAttendanceStats(studentId));
    }
}
