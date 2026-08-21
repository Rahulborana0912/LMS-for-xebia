package com.lms.backend.attendance;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
@Transactional
public class AttendanceService {

    @Autowired
    private AttendanceRepository attendanceRepository;

    public Attendance markAttendance(Attendance request) {
        if (request.getDate() == null || request.getDate().trim().isEmpty()) {
            request.setDate(LocalDate.now().toString());
        }

        Optional<Attendance> existingOpt = attendanceRepository.findByStudentIdAndCourseIdAndDate(
                request.getStudentId(), request.getCourseId(), request.getDate());

        if (existingOpt.isPresent()) {
            Attendance existing = existingOpt.get();
            existing.setStatus(request.getStatus());
            existing.setMarkedBy(request.getMarkedBy() != null ? request.getMarkedBy() : "Trainer");
            existing.setRemarks(request.getRemarks());
            return attendanceRepository.save(existing);
        }

        if (request.getMarkedBy() == null || request.getMarkedBy().trim().isEmpty()) {
            request.setMarkedBy("Trainer");
        }
        return attendanceRepository.save(request);
    }

    @Transactional(readOnly = true)
    public List<Attendance> getStudentAttendance(String studentId) {
        return attendanceRepository.findByStudentId(studentId);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getStudentAttendanceStats(String studentId) {
        List<Attendance> records = attendanceRepository.findByStudentId(studentId);

        long totalDays = records.size();
        long presentDays = records.stream().filter(a -> "PRESENT".equalsIgnoreCase(a.getStatus())).count();
        long absentDays = records.stream().filter(a -> "ABSENT".equalsIgnoreCase(a.getStatus())).count();
        long lateDays = records.stream().filter(a -> "LATE".equalsIgnoreCase(a.getStatus())).count();

        double attendancePercentage = 100.0;
        if (totalDays > 0) {
            // Count present as 1.0 and late as 0.5
            double weightedPresent = presentDays + (lateDays * 0.5);
            attendancePercentage = Math.round((weightedPresent / totalDays) * 1000.0) / 10.0;
        }

        Map<String, Object> stats = new HashMap<>();
        stats.put("studentId", studentId);
        stats.put("totalDays", totalDays);
        stats.put("presentDays", presentDays);
        stats.put("absentDays", absentDays);
        stats.put("lateDays", lateDays);
        stats.put("attendancePercentage", attendancePercentage);
        stats.put("history", records);

        return stats;
    }
}
