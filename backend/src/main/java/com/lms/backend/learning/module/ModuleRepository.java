package com.lms.backend.learning.module;

import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ModuleRepository extends JpaRepository<Module, Long> {

    @Override
    @EntityGraph(attributePaths = "course")
    List<Module> findAll();

    boolean existsByTitleAndCourse_Id(String title, Long courseId);

    @EntityGraph(attributePaths = "course")
    List<Module> findByCourse_IdOrderBySortOrderAsc(Long courseId);
}