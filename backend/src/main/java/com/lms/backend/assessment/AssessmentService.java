package com.lms.backend.assessment;

import com.lms.backend.student.Student;
import com.lms.backend.student.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@SuppressWarnings("null")
public class AssessmentService {

    @Autowired
    private AssessmentRepository repository;

    @Autowired
    private StudentRepository studentRepository;

    public Page<Assessment> getAssessmentsPaginated(String query, Pageable pageable) {
        return repository.findAll((root, criteriaQuery, cb) -> {
            if (query == null || query.trim().isEmpty()) {
                return null;
            }
            String searchPattern = "%" + query.trim().toLowerCase() + "%";
            return cb.or(
                cb.like(cb.lower(root.get("name")), searchPattern),
                cb.like(cb.lower(root.get("course")), searchPattern)
            );
        }, pageable);
    }

    public Assessment createAssessment(Assessment assessment) {
        if (assessment.getStatus() == null || assessment.getStatus().trim().isEmpty()) {
            assessment.setStatus("Active");
        }
        if (assessment.getScope() == null || assessment.getScope().trim().isEmpty()) {
            assessment.setScope("Entire Course");
        }
        return repository.save(assessment);
    }

    public List<Assessment> getAssessmentsForStudent(String studentId) {
        Optional<Student> studentOpt = studentRepository.findById(studentId);
        Student student = studentOpt.orElse(null);

        List<Assessment> allAssessments = repository.findAll();

        List<Assessment> assigned = allAssessments.stream()
                .filter(a -> {
                    // Exclude draft assessments
                    if ("Draft".equalsIgnoreCase(a.getStatus())) {
                        return false;
                    }

                    String scope = a.getScope();
                    if (scope == null || scope.trim().isEmpty() || scope.equalsIgnoreCase("Entire Course")) {
                        return true;
                    }

                    if (student == null) {
                        return false;
                    }

                    String batchField = a.getBatch();
                    if (batchField == null || batchField.trim().isEmpty()) {
                        return false;
                    }

                    List<String> items = Arrays.stream(batchField.split(","))
                            .map(String::trim)
                            .collect(Collectors.toList());

                    if (scope.equalsIgnoreCase("Specific Batches")) {
                        return items.stream().anyMatch(b -> student.getBatch() != null && b.equalsIgnoreCase(student.getBatch()));
                    } else if (scope.equalsIgnoreCase("Individual Students")) {
                        return items.stream().anyMatch(name -> student.getName() != null && name.equalsIgnoreCase(student.getName()));
                    }

                    return false;
                })
                .collect(Collectors.toList());

        for (Assessment a : assigned) {
            if ("Active".equalsIgnoreCase(a.getStatus()) || "Pending".equalsIgnoreCase(a.getStatus())) {
                a.setDisplayStatus("Pending");
            } else {
                a.setDisplayStatus(a.getStatus());
            }
        }

        return assigned;
    }

    public Page<Assessment> getAssessmentsForStudentPaginated(String studentId, String query, String status, Pageable pageable) {
        List<Assessment> list = getAssessmentsForStudent(studentId);
        if (query != null && !query.trim().isEmpty()) {
            String qLower = query.trim().toLowerCase();
            list = list.stream().filter(a ->
                (a.getName() != null && a.getName().toLowerCase().contains(qLower)) ||
                (a.getCourse() != null && a.getCourse().toLowerCase().contains(qLower))
            ).collect(Collectors.toList());
        }
        if (status != null && !"All".equalsIgnoreCase(status)) {
            list = list.stream().filter(a -> {
                String disp = a.getDisplayStatus();
                if ("Pending".equalsIgnoreCase(status)) {
                    return "Pending".equalsIgnoreCase(disp) || "Active".equalsIgnoreCase(disp);
                } else if ("Completed".equalsIgnoreCase(status) || "Reviewed".equalsIgnoreCase(status)) {
                    return "Completed".equalsIgnoreCase(disp) || "Reviewed".equalsIgnoreCase(disp);
                } else if ("Overdue".equalsIgnoreCase(status)) {
                    return "Overdue".equalsIgnoreCase(disp);
                }
                return true;
            }).collect(Collectors.toList());
        }
        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), list.size());
        List<Assessment> subList = (start <= end && start < list.size()) ? list.subList(start, end) : Collections.emptyList();
        return new PageImpl<>(subList, pageable, list.size());
    }

    public Map<String, Object> getAssessmentStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalAssessments", repository.count());
        stats.put("activeCount", repository.countByStatus("Active"));
        stats.put("draftCount", repository.countByStatus("Draft"));
        stats.put("avgPassScore", 78.5); // static or derived
        return stats;
    }
}
