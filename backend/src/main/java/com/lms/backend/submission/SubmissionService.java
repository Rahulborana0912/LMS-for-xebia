package com.lms.backend.submission;

import com.lms.backend.assignment.Assignment;
import com.lms.backend.assignment.AssignmentRepository;
import com.lms.backend.student.Student;
import com.lms.backend.student.StudentRepository;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import com.lms.backend.student.grade.Grade;
import com.lms.backend.student.grade.GradeRepository;
import com.lms.backend.notification.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@SuppressWarnings("null")
public class SubmissionService {

    @Autowired
    private SubmissionRepository submissionRepository;

    @Autowired
    private AssignmentRepository assignmentRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private GradeRepository gradeRepository;

    @Autowired
    private NotificationService notificationService;

    public List<Submission> getAllSubmissions() {
        return submissionRepository.findAll();
    }

    public Optional<Submission> getSubmissionById(String id) {
        return submissionRepository.findById(id);
    }

    public List<Submission> getStudentSubmissions(String studentId) {
        return submissionRepository.findByStudentId(studentId);
    }

    public Optional<Submission> gradeSubmission(String id, Submission gradeData) {

        return submissionRepository.findById(id).map(submission -> {

            submission.setStatus("Graded");

            submission.setScore(gradeData.getScore());

            submission.setFeedback(
                    gradeData.getFeedback() != null
                            ? gradeData.getFeedback()
                            : ""
            );

            submission.setPrivateNotes(
                    gradeData.getPrivateNotes() != null
                            ? gradeData.getPrivateNotes()
                            : ""
            );

            submission.setEvaluator(
                    gradeData.getEvaluator() != null &&
                            !gradeData.getEvaluator().trim().isEmpty()
                            ? gradeData.getEvaluator()
                            : "Dr. Sarah Jenkins"
            );

            DateTimeFormatter formatter =
                    DateTimeFormatter.ofPattern("MMM d, yyyy");

            submission.setEvaluatedDate(
                    LocalDate.now().format(formatter)
            );

            Submission saved = submissionRepository.save(submission);

            if (gradeRepository != null && saved.getStudentId() != null) {
                int scoreVal = saved.getScore() != null ? saved.getScore() : 0;
                String letterGrade = "A";
                if (scoreVal >= 95) letterGrade = "A+";
                else if (scoreVal >= 90) letterGrade = "A";
                else if (scoreVal >= 85) letterGrade = "A-";
                else if (scoreVal >= 80) letterGrade = "B+";
                else if (scoreVal >= 75) letterGrade = "B";
                else if (scoreVal >= 70) letterGrade = "C";
                else letterGrade = "F";

                String courseTitle = saved.getAssignmentTitle() != null ? saved.getAssignmentTitle() : "Course Assignment";
                Grade g = new Grade(
                    saved.getStudentId(),
                    courseTitle,
                    saved.getEvaluator() != null ? saved.getEvaluator() : "Dr. Sarah Jenkins",
                    letterGrade,
                    scoreVal,
                    4,
                    "Semester 5",
                    "2023-2024",
                    "Completed"
                );
                gradeRepository.save(g);
            }

            if (notificationService != null && saved.getStudentId() != null) {
                notificationService.createNotification(
                    saved.getStudentId(),
                    "student",
                    "reminder",
                    "ClipboardList",
                    "Assignment Graded: " + saved.getAssignmentTitle(),
                    "Your instructor has evaluated your submission. Score: " + (saved.getScore() != null ? saved.getScore() : 0) + "/100."
                );
            }

            return saved;
        });
    }

    public Optional<Submission> rejectSubmission(String id, Submission gradeData) {
        return submissionRepository.findById(id).map(submission -> {
            submission.setStatus("Rejected");
            submission.setScore(0);
            submission.setFeedback(gradeData.getFeedback() != null ? "[REJECTED] " + gradeData.getFeedback() : "[REJECTED]");
            submission.setPrivateNotes(gradeData.getPrivateNotes() != null ? gradeData.getPrivateNotes() : "");
            submission.setEvaluator(gradeData.getEvaluator() != null && !gradeData.getEvaluator().trim().isEmpty() 
                    ? gradeData.getEvaluator() 
                    : "Dr. Sarah Jenkins");
            
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM d, yyyy");
            submission.setEvaluatedDate(LocalDate.now().format(formatter));

            Submission saved = submissionRepository.save(submission);

            // Auto-update assignment status if needed
            assignmentRepository.findById(submission.getAssignmentId()).ifPresent(assignment -> {
                if ("Active".equalsIgnoreCase(assignment.getStatus())) {
                    List<Submission> allSubmissions = submissionRepository.findAll();
                    boolean remainingPending = allSubmissions.stream()
                            .anyMatch(s -> s.getAssignmentId().equals(submission.getAssignmentId()) 
                                    && "Submitted".equalsIgnoreCase(s.getStatus()) 
                                    && !s.getId().equals(id));
                    if (!remainingPending) {
                        assignment.setStatus("Completed");
                        assignmentRepository.save(assignment);
                    }
                }
            });

            return saved;
        });
    }

    public Submission submitAssignment(String studentId, Submission submissionData) {
        // Remove existing submission from the same student and assignment to simulate resubmission
        submissionRepository.findByStudentIdAndAssignmentId(studentId, submissionData.getAssignmentId())
                .ifPresent(existing -> submissionRepository.delete(existing));

        // Fetch student details from DB to enforce backend authority
        String studentName = "Jane Doe";
        String batch = "Batch 2023-A";
        Optional<Student> studentOpt = studentRepository.findById(studentId);
        if (studentOpt.isPresent()) {
            studentName = studentOpt.get().getName();
            batch = studentOpt.get().getBatch();
        }

        Submission submission = new Submission();

        submission.setId(
                "sub_" + System.currentTimeMillis()
        );

        submission.setAssignmentId(
                submissionData.getAssignmentId()
        );

        submission.setAssignmentTitle(
                submissionData.getAssignmentTitle()
        );

        submission.setStudentId(studentId);
        submission.setStudentName(studentName);
        submission.setStudentAvatar("");
        submission.setBatch(batch);
        submission.setSubmittedAt("Just now");

        submission.setSubmittedDateRaw(
                Instant.now().toString()
        );

        // Determine submission status
        final String[] submissionStatus = {"Submitted"};

        Optional<Assignment> assignmentOptional =
                assignmentRepository.findById(
                        submissionData.getAssignmentId()
                );

        if (assignmentOptional.isPresent()) {
            Assignment assignment = assignmentOptional.get();

            if (submission.getAssignmentTitle() == null || submission.getAssignmentTitle().trim().isEmpty()) {
                submission.setAssignmentTitle(assignment.getTitle());
            }

            // Set JPA relationship
            submission.setAssignment(assignment);

            try {
                if (assignment.getDueDate() != null && !assignment.getDueDate().trim().isEmpty()) {
                    String dueDateString = assignment.getDueDate().trim();
                    LocalDateTime dueDateTime = null;

                    if (dueDateString.contains("T")) {
                        try {
                            dueDateTime = Instant.parse(dueDateString).atZone(ZoneId.systemDefault()).toLocalDateTime();
                        } catch (Exception ex) {
                            dueDateTime = LocalDateTime.parse(dueDateString.substring(0, 19));
                        }
                    } else if (dueDateString.matches("\\d{4}-\\d{2}-\\d{2}")) {
                        dueDateTime = LocalDate.parse(dueDateString).atTime(23, 59, 59);
                    } else {
                        try {
                            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM d, yyyy", java.util.Locale.ENGLISH);
                            dueDateTime = LocalDate.parse(dueDateString, formatter).atTime(23, 59, 59);
                        } catch (Exception ex) {
                            // Fallback
                            dueDateTime = LocalDateTime.now().plusDays(1);
                        }
                    }

                    if (dueDateTime != null && LocalDateTime.now().isAfter(dueDateTime)) {
                        submissionStatus[0] = "Late Submitted";
                    }
                }
            } catch (Exception e) {
                System.err.println("[SubmissionService] Error parsing due date: " + e.getMessage());
            }
        }

        submission.setStatus(submissionStatus[0]);

        submission.setAttempt(
                submissionData.getAttempt() != null
                        ? submissionData.getAttempt()
                        : 1
        );

        List<SubmissionFile> files =
            submissionData.getFiles();

        if (files != null) {

            for (SubmissionFile file : files) {

                file.setSubmission(submission);
            }

            submission.setFiles(files);
        }

        submission.setStudentNote(
                submissionData.getStudentNote() != null
                        ? submissionData.getStudentNote()
                        : ""
        );

        submission.setScore(null);

        submission.setFeedback("");

        submission.setPrivateNotes("");

        submission.setEvaluator("");

        submission.setEvaluatedDate("");

        // Assignment statuses:
        // Draft / Active / Completed

        // Submission statuses:
        // Submitted / Late Submitted / Graded

        return submissionRepository.save(submission);
    }
    public java.util.Map<String, Object> getGradebookStats() {
        List<Submission> submissions = submissionRepository.findAll();
        long total = submissions.size();
        long pending = submissions.stream()
                .filter(s -> "Submitted".equalsIgnoreCase(s.getStatus()) || "Pending".equalsIgnoreCase(s.getStatus()))
                .count();
        List<Submission> graded = submissions.stream()
                .filter(s -> "Graded".equalsIgnoreCase(s.getStatus()) && s.getScore() != null)
                .collect(Collectors.toList());
        
        String average = "N/A";
        if (!graded.isEmpty()) {
            double avg = graded.stream().mapToInt(Submission::getScore).average().orElse(0.0);
            average = Math.round(avg) + "%";
        }

        java.util.Map<String, Object> stats = new java.util.HashMap<>();
        stats.put("total", total);
        stats.put("pending", pending);
        stats.put("average", average);
        return stats;
    }
}
