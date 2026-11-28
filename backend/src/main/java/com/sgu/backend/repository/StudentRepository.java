package com.sgu.backend.repository;

import com.sgu.backend.entity.Student;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface StudentRepository extends JpaRepository<Student, Long> {

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);

    boolean existsByStudentCodeIgnoreCase(String studentCode);

    boolean existsByStudentCodeIgnoreCaseAndIdNot(String studentCode, Long id);

    Optional<Student> findByEmailIgnoreCase(String email);

    Optional<Student> findByStudentCodeIgnoreCase(String studentCode);

    Optional<Student> findByUserId(Long userId);

    @Query(
            """
            SELECT s FROM Student s
            WHERE LOWER(s.firstName) LIKE LOWER(CONCAT('%', :term, '%'))
               OR LOWER(s.lastName) LIKE LOWER(CONCAT('%', :term, '%'))
               OR LOWER(CONCAT(s.firstName, ' ', s.lastName)) LIKE LOWER(CONCAT('%', :term, '%'))
               OR LOWER(s.studentCode) LIKE LOWER(CONCAT('%', :term, '%'))
            ORDER BY s.id DESC
            """)
    List<Student> searchByTerm(@Param("term") String term);

    List<Student> findAllByOrderByIdDesc();
}
