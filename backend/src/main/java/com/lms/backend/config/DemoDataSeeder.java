package com.lms.backend.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.lms.backend.assignment.Assignment;
import com.lms.backend.assignment.AssignmentRepository;
import com.lms.backend.batch.Batch;
import com.lms.backend.batch.BatchRepository;
import com.lms.backend.learning.category.Category;
import com.lms.backend.learning.category.CategoryRepository;
import com.lms.backend.learning.course.Course;
import com.lms.backend.learning.course.CourseRepository;
import com.lms.backend.trainer.Trainer;
import com.lms.backend.trainer.TrainerRepository;

@Component
@Profile("demo-seed")
@Order(3)
public class DemoDataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DemoDataSeeder.class);

    private final CategoryRepository categoryRepository;
    private final CourseRepository courseRepository;
    private final TrainerRepository trainerRepository;
    private final BatchRepository batchRepository;
    private final AssignmentRepository assignmentRepository;

    public DemoDataSeeder(
            CategoryRepository categoryRepository,
            CourseRepository courseRepository,
            TrainerRepository trainerRepository,
            BatchRepository batchRepository,
            AssignmentRepository assignmentRepository) {
        this.categoryRepository = categoryRepository;
        this.courseRepository = courseRepository;
        this.trainerRepository = trainerRepository;
        this.batchRepository = batchRepository;
        this.assignmentRepository = assignmentRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        Category cloudCat = null;
        Category fullStackCat = null;

        if (categoryRepository.count() == 0) {
            log.info("Seeding default categories...");
            cloudCat = new Category();
            cloudCat.setName("Cloud & DevOps");
            cloudCat.setDescription("AWS, Docker, Kubernetes & CI/CD pipelines");
            cloudCat.setStatus("Active");
            cloudCat.setPublishState("Published");
            cloudCat.setSlug("cloud-devops");
            cloudCat = categoryRepository.save(cloudCat);

            fullStackCat = new Category();
            fullStackCat.setName("Full Stack Engineering");
            fullStackCat.setDescription("React, Spring Boot, Microservices & REST APIs");
            fullStackCat.setStatus("Active");
            fullStackCat.setPublishState("Published");
            fullStackCat.setSlug("full-stack");
            fullStackCat = categoryRepository.save(fullStackCat);

            Category aiCat = new Category();
            aiCat.setName("Data & AI Engineering");
            aiCat.setDescription("Python, Machine Learning & GenAI systems");
            aiCat.setStatus("Active");
            aiCat.setPublishState("Published");
            aiCat.setSlug("data-ai");
            categoryRepository.save(aiCat);
        }

        if (courseRepository.count() == 0 && fullStackCat != null && cloudCat != null) {
            log.info("Seeding default courses...");
            Course c1 = new Course();
            c1.setTitle("Enterprise Spring Boot & Microservices");
            c1.setDescription("Build scalable REST APIs with Java 21, Spring Boot 3.5 & JPA");
            c1.setDifficulty("Intermediate");
            c1.setDuration("24 Hours");
            c1.setStatus("PUBLISHED");
            c1.setSlug("spring-boot-microservices");
            c1.setCategory(fullStackCat);
            courseRepository.save(c1);

            Course c2 = new Course();
            c2.setTitle("React 19 & Modern Frontend Architecture");
            c2.setDescription("Component design, TanStack Query, Tailwind CSS & Vite");
            c2.setDifficulty("Intermediate");
            c2.setDuration("18 Hours");
            c2.setStatus("PUBLISHED");
            c2.setSlug("react-19-architecture");
            c2.setCategory(fullStackCat);
            courseRepository.save(c2);

            Course c3 = new Course();
            c3.setTitle("Kubernetes & Cloud Native DevOps");
            c3.setDescription("Container orchestration, Helm, and automated deployments");
            c3.setDifficulty("Advanced");
            c3.setDuration("20 Hours");
            c3.setStatus("PUBLISHED");
            c3.setSlug("kubernetes-devops");
            c3.setCategory(cloudCat);
            courseRepository.save(c3);
        }

        if (trainerRepository.count() == 0) {
            log.info("Seeding default trainers...");
            trainerRepository.save(new Trainer("t1", "Arjun Mehta", "arjun.mehta@xebia.com", "Principal Architect", "Full Stack", 5, 140, 4.9, "Active", ""));
            trainerRepository.save(new Trainer("t2", "Priya Sharma", "priya.sharma@xebia.com", "Lead Frontend Engineer", "Frontend", 4, 115, 4.8, "Active", ""));
            trainerRepository.save(new Trainer("t3", "Rohan Kapoor", "rohan.kapoor@xebia.com", "Cloud Solutions Architect", "Cloud & DevOps", 6, 160, 4.9, "Active", ""));
        }

        if (batchRepository.count() == 0) {
            log.info("Seeding default batches...");
            Batch b1 = new Batch();
            b1.setId("b1");
            b1.setName("Batch 2026-A (Full Stack)");
            b1.setCourse("Enterprise Spring Boot & Microservices");
            b1.setStatus("Active");
            batchRepository.save(b1);

            Batch b2 = new Batch();
            b2.setId("b2");
            b2.setName("Batch 2026-B (Cloud Native)");
            b2.setCourse("Kubernetes & Cloud Native DevOps");
            b2.setStatus("Active");
            batchRepository.save(b2);
        }

        if (assignmentRepository.count() == 0) {
            log.info("Seeding default assignments...");
            Assignment a1 = new Assignment();
            a1.setId("a1");
            a1.setTitle("Build a RESTful Category & Course API");
            a1.setCourse("Enterprise Spring Boot & Microservices");
            a1.setDescription("Implement CRUD endpoints with validation and GlobalExceptionHandler.");
            a1.setStatus("Published");
            assignmentRepository.save(a1);

            Assignment a2 = new Assignment();
            a2.setId("a2");
            a2.setTitle("React Analytics Dashboard with Recharts");
            a2.setCourse("React 19 & Modern Frontend Architecture");
            a2.setDescription("Build interactive dashboards using TanStack Query and Recharts.");
            a2.setStatus("Published");
            assignmentRepository.save(a2);
        }
    }
}
