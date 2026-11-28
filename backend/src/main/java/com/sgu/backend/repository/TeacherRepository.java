package com.sgu.backend.repository;

import com.sgu.backend.entity.Teacher;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TeacherRepository extends JpaRepository<Teacher, Long> {

    boolean existsByTeacherCodeIgnoreCase(String teacherCode);

    boolean existsByTeacherCodeIgnoreCaseAndIdNot(String teacherCode, Long id);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);

    Optional<Teacher> findByTeacherCodeIgnoreCase(String teacherCode);

    Optional<Teacher> findByUserId(Long userId);

    List<Teacher> findAllByOrderByIdDesc();
}
