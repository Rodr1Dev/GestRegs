package com.sgu.backend.repository;

import com.sgu.backend.entity.Enrollment;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {

    boolean existsByStudentIdAndCourseId(Long studentId, Long courseId);

    Optional<Enrollment> findByStudentIdAndCourseId(Long studentId, Long courseId);

    @EntityGraph(attributePaths = {"course", "course.teacher"})
    List<Enrollment> findByStudentIdOrderByEnrolledAtDesc(Long studentId);

    @EntityGraph(attributePaths = {"student"})
    List<Enrollment> findByCourseIdOrderByEnrolledAtAsc(Long courseId);

    long countByCourseId(Long courseId);
}
