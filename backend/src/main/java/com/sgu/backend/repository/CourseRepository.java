package com.sgu.backend.repository;

import com.sgu.backend.entity.Course;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CourseRepository extends JpaRepository<Course, Long> {

    boolean existsByCourseCodeIgnoreCase(String courseCode);

    boolean existsByCourseCodeIgnoreCaseAndIdNot(String courseCode, Long id);

    Optional<Course> findByCourseCodeIgnoreCase(String courseCode);

    @EntityGraph(attributePaths = {"teacher"})
    List<Course> findAllByOrderByIdDesc();

    @EntityGraph(attributePaths = {"teacher"})
    List<Course> findByTeacherIdOrderByIdDesc(Long teacherId);
}
