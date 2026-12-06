package com.lms.backend.learning.content;

import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContentRepository extends JpaRepository<Content, Long> {

    @Override
    @EntityGraph(attributePaths = "subModule")
    List<Content> findAll();

    boolean existsByTitleAndSubModule_Id(String title, Long subModuleId);

    @EntityGraph(attributePaths = "subModule")
    List<Content> findBySubModule_IdOrderByIdAsc(Long subModuleId);
}