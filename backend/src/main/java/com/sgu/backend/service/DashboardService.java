package com.sgu.backend.service;

import com.sgu.backend.dto.response.DashboardSummaryResponse;
import com.sgu.backend.entity.Grade;
import com.sgu.backend.entity.Role;
import com.sgu.backend.repository.CourseRepository;
import com.sgu.backend.repository.EnrollmentRepository;
import com.sgu.backend.repository.GradeRepository;
import com.sgu.backend.repository.StudentRepository;
import com.sgu.backend.repository.TeacherRepository;
import com.sgu.backend.security.UserPrincipal;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {

    private final StudentRepository studentRepository;
    private final TeacherRepository teacherRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final GradeRepository gradeRepository;

    public DashboardService(
            StudentRepository studentRepository,
            TeacherRepository teacherRepository,
            CourseRepository courseRepository,
            EnrollmentRepository enrollmentRepository,
            GradeRepository gradeRepository) {
        this.studentRepository = studentRepository;
        this.teacherRepository = teacherRepository;
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.gradeRepository = gradeRepository;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary(UserPrincipal principal) {
        if (principal.getRole() == Role.ADMIN) {
            List<Grade> allGrades = gradeRepository.findAll();
            return new DashboardSummaryResponse(
                    studentRepository.count(),
                    teacherRepository.count(),
                    courseRepository.count(),
                    allGrades.size(),
                    averageOf(allGrades));
        }

        if (principal.getRole() == Role.TEACHER) {
            return teacherRepository
                    .findByUserId(principal.getId())
                    .map(
                            teacher -> {
                                var courses =
                                        courseRepository.findByTeacherIdOrderByIdDesc(
                                                teacher.getId());
                                long enrolled =
                                        courses.stream()
                                                .mapToLong(
                                                        c ->
                                                                enrollmentRepository
                                                                        .countByCourseId(c.getId()))
                                                .sum();
                                List<Grade> grades =
                                        gradeRepository.findByCourseTeacherIdOrderByUpdatedAtDesc(
                                                teacher.getId());
                                return new DashboardSummaryResponse(
                                        enrolled,
                                        1,
                                        courses.size(),
                                        grades.size(),
                                        averageOf(grades));
                            })
                    .orElse(new DashboardSummaryResponse(0, 0, 0, 0, null));
        }

        return studentRepository
                .findByUserId(principal.getId())
                .map(
                        student -> {
                            long coursesCount =
                                    enrollmentRepository
                                            .findByStudentIdOrderByEnrolledAtDesc(student.getId())
                                            .size();
                            List<Grade> grades =
                                    gradeRepository.findByStudentIdOrderByUpdatedAtDesc(
                                            student.getId());
                            return new DashboardSummaryResponse(
                                    1, 0, coursesCount, grades.size(), averageOf(grades));
                        })
                .orElse(new DashboardSummaryResponse(0, 0, 0, 0, null));
    }

    private BigDecimal averageOf(List<Grade> grades) {
        if (grades.isEmpty()) {
            return null;
        }
        BigDecimal sum =
                grades.stream().map(Grade::getScore).reduce(BigDecimal.ZERO, BigDecimal::add);
        return sum.divide(BigDecimal.valueOf(grades.size()), 2, RoundingMode.HALF_UP);
    }
}
