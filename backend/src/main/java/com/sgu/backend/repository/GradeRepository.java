package com.sgu.backend.repository;

import com.sgu.backend.entity.Grade;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GradeRepository extends JpaRepository<Grade, Long> {

    Optional<Grade> findByStudentIdAndCourseIdAndAcademicTerm(
            Long studentId, Long courseId, String academicTerm);

    @EntityGraph(attributePaths = {"student", "course", "recordedBy"})
    List<Grade> findAllByOrderByUpdatedAtDesc();

    @EntityGraph(attributePaths = {"student", "course", "recordedBy"})
    List<Grade> findByStudentIdOrderByUpdatedAtDesc(Long studentId);

    @EntityGraph(attributePaths = {"student", "course", "recordedBy"})
    List<Grade> findByCourseIdOrderByUpdatedAtDesc(Long courseId);

    @EntityGraph(attributePaths = {"student", "course", "recordedBy"})
    List<Grade> findByCourseTeacherIdOrderByUpdatedAtDesc(Long teacherId);
}
