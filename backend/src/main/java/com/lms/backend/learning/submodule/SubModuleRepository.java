package com.lms.backend.learning.submodule;

import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SubModuleRepository extends JpaRepository<SubModule, Long> {

    @Override
    @EntityGraph(attributePaths = "module")
    List<SubModule> findAll();

    boolean existsByTitleAndModule_Id(String title, Long moduleId);

    @EntityGraph(attributePaths = "module")
    List<SubModule> findByModule_IdOrderBySortOrderAsc(Long moduleId);
}