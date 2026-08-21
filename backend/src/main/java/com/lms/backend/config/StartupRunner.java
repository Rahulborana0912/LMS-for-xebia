package com.lms.backend.config;

import java.sql.Connection;
import java.util.List;

import javax.sql.DataSource;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.lms.backend.learning.course.Course;
import com.lms.backend.learning.course.CourseRepository;
import com.lms.backend.learning.module.Module;
import com.lms.backend.learning.submodule.SubModule;
import com.lms.backend.learning.content.Content;
import com.lms.backend.student.Student;
import com.lms.backend.student.StudentRepository;
import com.lms.backend.student.grade.Grade;
import com.lms.backend.student.grade.GradeRepository;
import com.lms.backend.student.certificate.Certificate;
import com.lms.backend.student.certificate.CertificateRepository;
import com.lms.backend.student.resource.Resource;
import com.lms.backend.student.resource.ResourceRepository;
import com.lms.backend.event.Event;
import com.lms.backend.event.EventRepository;
import com.lms.backend.event.TimelineEntry;
import com.lms.backend.attendance.Attendance;
import com.lms.backend.attendance.AttendanceRepository;
import com.lms.backend.learning.module.ModuleRepository;
import com.lms.backend.learning.submodule.SubModuleRepository;
import com.lms.backend.learning.content.ContentRepository;
import com.lms.backend.notification.NotificationService;
import java.time.LocalDateTime;

@Component
@Order(2)
public class StartupRunner implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(StartupRunner.class);

    private final DataSource dataSource;
    private final CourseRepository courseRepository;
    private final NotificationService notificationService;
    private final StudentRepository studentRepository;
    private final GradeRepository gradeRepository;
    private final CertificateRepository certificateRepository;
    private final ResourceRepository resourceRepository;
    private final EventRepository eventRepository;
    private final AttendanceRepository attendanceRepository;
    private final ModuleRepository moduleRepository;
    private final SubModuleRepository subModuleRepository;
    private final ContentRepository contentRepository;

    public StartupRunner(
            DataSource dataSource,
            CourseRepository courseRepository,
            NotificationService notificationService,
            StudentRepository studentRepository,
            GradeRepository gradeRepository,
            CertificateRepository certificateRepository,
            ResourceRepository resourceRepository,
            EventRepository eventRepository,
            AttendanceRepository attendanceRepository,
            ModuleRepository moduleRepository,
            SubModuleRepository subModuleRepository,
            ContentRepository contentRepository) {
        this.dataSource = dataSource;
        this.courseRepository = courseRepository;
        this.notificationService = notificationService;
        this.studentRepository = studentRepository;
        this.gradeRepository = gradeRepository;
        this.certificateRepository = certificateRepository;
        this.resourceRepository = resourceRepository;
        this.eventRepository = eventRepository;
        this.attendanceRepository = attendanceRepository;
        this.moduleRepository = moduleRepository;
        this.subModuleRepository = subModuleRepository;
        this.contentRepository = contentRepository;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        // Seed default students if empty
        if (studentRepository.count() == 0) {
            log.info("Seeding initial student records into database...");
            studentRepository.save(new Student("s1", "Srikar Patel", "Batch 2024-A", "Active", "srikar@xebia.com", "Computer Science", "Full Stack Development", 85, "120"));
            studentRepository.save(new Student("s2", "Rahul Sharma", "Batch 2024-A", "Active", "rahul@xebia.com", "Computer Science", "React Native Architecture", 78, "95"));
            studentRepository.save(new Student("s3", "Priya Verma", "Batch 2024-B", "Active", "priya@xebia.com", "Data Science", "Python & Machine Learning", 92, "140"));
            studentRepository.save(new Student("s4", "Jane Doe", "Batch 2024-A", "Active", "student@xebia.com", "Full Stack", "Advanced Web Development", 70, "84"));
        }

        // Seed default student grades if empty
        if (gradeRepository.count() == 0) {
            log.info("Seeding initial student grade records into database...");
            gradeRepository.save(new Grade("s4", "Advanced Web Development", "Dr. Sarah Jenkins", "A", 94, 4, "Fall 2024", "2024-2025", "Completed"));
            gradeRepository.save(new Grade("s4", "Data Structures & Algorithms", "Prof. Michael Chang", "A-", 89, 4, "Fall 2024", "2024-2025", "Completed"));
            gradeRepository.save(new Grade("s4", "Cloud Architecture & DevOps", "Elena Rostova", "B+", 85, 3, "Spring 2024", "2023-2024", "Completed"));

            gradeRepository.save(new Grade("s1", "Full Stack Development", "Dr. Sarah Jenkins", "A+", 98, 4, "Fall 2024", "2024-2025", "Completed"));
            gradeRepository.save(new Grade("s1", "UX & System Architecture", "Alex Riverdale", "A", 92, 3, "Fall 2024", "2024-2025", "Completed"));

            gradeRepository.save(new Grade("s2", "React Native Architecture", "Prof. Michael Chang", "B", 78, 4, "Fall 2024", "2024-2025", "Completed"));
        }

        // Seed default student certificates if empty
        if (certificateRepository.count() == 0) {
            log.info("Seeding initial student certificates into database...");
            certificateRepository.save(new Certificate("CERT-2024-001", "s4", "Full Stack Web Development Professional Track", "Oct 24, 2024", "Professional", java.util.List.of("React", "Spring Boot", "MySQL")));
            certificateRepository.save(new Certificate("CERT-2024-002", "s4", "Cloud Native Architecture & Kubernetes", "Jun 15, 2024", "Specialization", java.util.List.of("Docker", "Kubernetes", "DevOps")));
            certificateRepository.save(new Certificate("CERT-2024-003", "s1", "Advanced Algorithms & System Design", "Aug 10, 2024", "Professional", java.util.List.of("Java", "System Design", "Microservices")));
        }

        // Seed default student resources if empty
        if (resourceRepository.count() == 0) {
            log.info("Seeding initial student resource records into database...");
            resourceRepository.save(new Resource("React 18 Micro-frontend Architecture & State Management Guide", "Advanced Web Development", "React Core", "Dr. Sarah Jenkins", "2.4 MB", "PDF", "Nov 10, 2024", "Nov 12, 2024", 142, "Comprehensive architectural guide covering module federation, custom hooks design patterns, and Zustand state synchronization.", true));
            resourceRepository.save(new Resource("Spring Boot 3 Security & Microservices Best Practices", "Advanced Web Development", "Backend Architecture", "Elena Rostova", "4.8 MB", "PDF", "Oct 28, 2024", "Nov 01, 2024", 98, "Production-grade JWT authentication, OAuth2 authorization server setup, and Resilience4j circuit breakers implementation.", true));
            resourceRepository.save(new Resource("Docker & Kubernetes Containerization Cheat Sheet", "Cloud Architecture & DevOps", "Cloud Deployment", "Elena Rostova", "1.8 MB", "ZIP", "Nov 05, 2024", "Nov 06, 2024", 215, "Production K8s deployment manifests, Helm charts, and multi-stage Docker build pipeline configurations.", true));
            resourceRepository.save(new Resource("Python Data Science & Pandas Performance Scripts", "Python & Machine Learning", "Data Pipelines", "Prof. Michael Chang", "1.1 MB", "CODE", "Oct 18, 2024", "Oct 19, 2024", 67, "Optimized vectorized Pandas operations, Dask parallel processing notebooks, and memory benchmarking scripts.", true));
        }

        if (eventRepository.count() == 0) {
            log.info("Seeding initial LMS event into database...");
            Event ev1 = new Event();
            ev1.setId("e1");
            ev1.setTitle("Xebia Tech Symposium 2024");
            ev1.setDescription("Annual developer conference on Cloud Native Architecture, Microservices, and AI-assisted Coding.");
            ev1.setLocation("Auditorium Hall A & Virtual Stream");
            ev1.setTimelineStart(LocalDateTime.now().plusDays(5));
            ev1.setTimelineEnd(LocalDateTime.now().plusDays(5).plusHours(6));
            ev1.setRegistrationDeadline(LocalDateTime.now().plusDays(4));
            ev1.setCreatedBy("Admin");
            ev1.setCreatedAt(LocalDateTime.now());

            TimelineEntry te1 = new TimelineEntry();
            te1.setId("te1");
            te1.setEventId("e1");
            te1.setDayNumber("Day 1");
            te1.setTime("10:00 AM - 11:30 AM");
            te1.setTitle("Keynote: The Future of AI Coding");
            te1.setDescription("Opening keynote speech by Xebia CTO");
            te1.setSortOrder(0);

            ev1.getTimelineEntries().add(te1);
            eventRepository.save(ev1);
        }

        if (attendanceRepository.count() == 0) {
            log.info("Seeding initial attendance records into database...");
            String[] students = {"s1", "s2", "s3", "s4"};
            for (String stuId : students) {
                for (int day = 1; day <= 20; day++) {
                    String dateStr = String.format("2024-11-%02d", day);
                    String status = (stuId.equals("s4") && day == 5) ? "ABSENT" : (day == 12 ? "LATE" : "PRESENT");
                    attendanceRepository.save(new Attendance(stuId, "1", dateStr, status, "Dr. Sarah Jenkins", "Regular lecture session"));
                }
            }
        }

        if (moduleRepository.count() == 0) {
            log.info("Seeding initial Course Modules, SubModules, and Content into database...");
            Course c1 = courseRepository.findById(1L).orElse(null);
            if (c1 != null) {
                com.lms.backend.learning.module.Module m1 = new com.lms.backend.learning.module.Module();
                m1.setTitle("Module 1: React 18 & Modern Frontend Architecture");
                m1.setDescription("Deep dive into Concurrent React, state management, custom hooks, and micro-frontends.");
                m1.setSortOrder(1);
                m1.setCourse(c1);
                m1 = moduleRepository.save(m1);

                com.lms.backend.learning.submodule.SubModule sm1 = new com.lms.backend.learning.submodule.SubModule();
                sm1.setTitle("1.1 State Management & Custom Hooks Patterns");
                sm1.setDescription("Mastering custom hooks for state isolation and reusability.");
                sm1.setSortOrder(1);
                sm1.setModule(m1);
                sm1 = subModuleRepository.save(sm1);

                com.lms.backend.learning.content.Content cnt1 = new com.lms.backend.learning.content.Content();
                cnt1.setTitle("Lesson 1: React 18 Concurrent Features & Hooks Overview");
                cnt1.setBlockType("video");
                cnt1.setVideoUrl("https://www.youtube.com/embed/dQw4w9WgXcQ");
                cnt1.setContent("Explore React 18 concurrent rendering, automatic batching, useTransition, and useDeferredValue.");
                cnt1.setSubModule(sm1);
                contentRepository.save(cnt1);

                com.lms.backend.learning.content.Content cnt2 = new com.lms.backend.learning.content.Content();
                cnt2.setTitle("Lesson 2: Building Production Custom Hooks");
                cnt2.setBlockType("text");
                cnt2.setContent("Learn how to extract stateful component logic into clean, unit-testable custom React hooks.");
                cnt2.setSubModule(sm1);
                contentRepository.save(cnt2);

                com.lms.backend.learning.module.Module m2 = new com.lms.backend.learning.module.Module();
                m2.setTitle("Module 2: Spring Boot 3 Microservices & Security");
                m2.setDescription("Building scalable microservices with Spring Cloud, OAuth2, and Resilience4j.");
                m2.setSortOrder(2);
                m2.setCourse(c1);
                m2 = moduleRepository.save(m2);

                com.lms.backend.learning.submodule.SubModule sm2 = new com.lms.backend.learning.submodule.SubModule();
                sm2.setTitle("2.1 JWT Authentication & Security Filters");
                sm2.setDescription("Stateless security architecture in Spring Boot 3.");
                sm2.setSortOrder(1);
                sm2.setModule(m2);
                sm2 = subModuleRepository.save(sm2);

                com.lms.backend.learning.content.Content cnt3 = new com.lms.backend.learning.content.Content();
                cnt3.setTitle("Lesson 1: Spring Security 6 Filter Chain Configuration");
                cnt3.setBlockType("text");
                cnt3.setContent("Configure SecurityFilterChain bean, corsConfigurationSource, and stateless session management.");
                cnt3.setSubModule(sm2);
                contentRepository.save(cnt3);
            }
        }

        // Seed default notifications for initial testing
        if (notificationService.getUnreadCount("student", "s4") == 0) {
            notificationService.createNotification("s4", "student", "reminder", "ClipboardList", "Upcoming Deadline: Advanced Data Structures", "Your final project is due tomorrow at 11:59 PM. Don't forget to submit.");
            notificationService.createNotification("s4", "student", "system", "Megaphone", "Platform Maintenance Scheduled", "Lumina Learning will be down for scheduled maintenance on Sunday, 2 AM - 4 AM EST.");
            notificationService.createNotification("s4", "student", "community", "MessageSquare", "New Discussion Reply", "Sarah Jenkins replied to your post in 'Ethical AI Principles'.");
        }
        if (notificationService.getUnreadCount("student", "s1") == 0) {
            notificationService.createNotification("s1", "student", "reminder", "ClipboardList", "Quiz Reminder: React System Design", "Your React System Design quiz opens tomorrow at 10:00 AM.");
        }
        if (notificationService.getUnreadCount("trainer", "t1") == 0) {
            notificationService.createNotification("t1", "trainer", "reminder", "ClipboardList", "Batch 3 Submissions Pending", "There are 12 assignments pending grading in Advanced UI Design.");
            notificationService.createNotification("t1", "trainer", "system", "Megaphone", "New Trainer Portal Policy", "Please review the updated grading timeline guidelines in Trainer settings.");
        }
        if (notificationService.getUnreadCount("manager", "m1") == 0) {
            notificationService.createNotification("m1", "manager", "reminder", "ClipboardList", "Pending Enrollment Approvals", "You have 5 student enrollment requests awaiting your approval.");
            notificationService.createNotification("m1", "manager", "system", "Megaphone", "Quarterly Learning Review", "The Q3 learning progress report has been generated. Please review.");
        }
        if (notificationService.getUnreadCount("admin", "a1") == 0) {
            notificationService.createNotification("a1", "admin", "system", "Megaphone", "System Security Update", "All security protocols have been successfully updated. No action required.");
            notificationService.createNotification("a1", "admin", "reminder", "ClipboardList", "Sync Status Report", "Daily workspace sync was successfully completed.");
        }

        try (Connection connection = dataSource.getConnection()) {

            log.info("========================================");
            log.info("XEBIA LMS BACKEND STARTED");
            log.info("Database : {}", connection.getCatalog());
            log.info("Status   : RUNNING");
            log.info("URL      : http://localhost:8080");
            log.info("========================================");

            log.info("Verifying entity hierarchy and checking for N+1 query issue...");
            List<Course> courses = courseRepository.findAllWithCategory();
            
            int moduleCount = 0;
            int submoduleCount = 0;
            int contentCount = 0;

            for (Course course : courses) {
                List<Module> modules = course.getModules();
                if (modules != null) {
                    moduleCount += modules.size();
                    for (Module module : modules) {
                        List<SubModule> submodules = module.getSubModules();
                        if (submodules != null) {
                            submoduleCount += submodules.size();
                            for (SubModule submodule : submodules) {
                                List<Content> contents = submodule.getContents();
                                if (contents != null) {
                                    contentCount += contents.size();
                                }
                            }
                        }
                    }
                }
            }

            log.info("--- STARTUP VERIFICATION SUMMARY ---");
            log.info("Courses    : {}", courses.size());
            log.info("Modules    : {}", moduleCount);
            log.info("Submodules : {}", submoduleCount);
            log.info("Contents   : {}", contentCount);
            log.info("------------------------------------");

        } catch (Exception e) {

            log.error("DATABASE CONNECTION OR VERIFICATION FAILED");
            log.error(e.getMessage(), e);

        }

    }
}