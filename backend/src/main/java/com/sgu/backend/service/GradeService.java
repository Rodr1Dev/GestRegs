package com.sgu.backend.service;

import com.sgu.backend.dto.request.GradeRequest;
import com.sgu.backend.dto.response.GradeResponse;
import com.sgu.backend.entity.Course;
import com.sgu.backend.entity.Grade;
import com.sgu.backend.entity.Role;
import com.sgu.backend.entity.Student;
import com.sgu.backend.entity.Teacher;
import com.sgu.backend.exception.ResourceNotFoundException;
import com.sgu.backend.repository.CourseRepository;
import com.sgu.backend.repository.EnrollmentRepository;
import com.sgu.backend.repository.GradeRepository;
import com.sgu.backend.repository.StudentRepository;
import com.sgu.backend.repository.TeacherRepository;
import com.sgu.backend.security.UserPrincipal;
import java.util.List;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class GradeService {

    private final GradeRepository gradeRepository;
    private final CourseRepository courseRepository;
    private final StudentRepository studentRepository;
    private final TeacherRepository teacherRepository;
    private final EnrollmentRepository enrollmentRepository;

    public GradeService(
            GradeRepository gradeRepository,
            CourseRepository courseRepository,
            StudentRepository studentRepository,
            TeacherRepository teacherRepository,
            EnrollmentRepository enrollmentRepository) {
        this.gradeRepository = gradeRepository;
        this.courseRepository = courseRepository;
        this.studentRepository = studentRepository;
        this.teacherRepository = teacherRepository;
        this.enrollmentRepository = enrollmentRepository;
    }

    @Transactional(readOnly = true)
    public List<GradeResponse> findForUser(UserPrincipal principal, Long courseId) {
        if (principal.getRole() == Role.STUDENT) {
            return studentRepository
                    .findByUserId(principal.getId())
                    .map(
                            student ->
                                    gradeRepository
                                            .findByStudentIdOrderByUpdatedAtDesc(student.getId())
                                            .stream()
                                            .map(GradeResponse::fromEntity)
                                            .toList())
                    .orElseGet(List::of);
        }

        if (principal.getRole() == Role.TEACHER) {
            Teacher teacher =
                    teacherRepository
                            .findByUserId(principal.getId())
                            .orElseThrow(
                                    () ->
                                            new AccessDeniedException(
                                                    "No tienes un perfil de docente vinculado"));
            if (courseId != null) {
                Course course =
                        courseRepository
                                .findById(courseId)
                                .orElseThrow(
                                        () ->
                                                new ResourceNotFoundException(
                                                        "Curso no encontrado con ID " + courseId));
                if (course.getTeacher() == null
                        || !course.getTeacher().getId().equals(teacher.getId())) {
                    throw new AccessDeniedException(
                            "No tienes permiso para consultar calificaciones de este curso");
                }
                return gradeRepository.findByCourseIdOrderByUpdatedAtDesc(courseId).stream()
                        .map(GradeResponse::fromEntity)
                        .toList();
            }
            return gradeRepository
                    .findByCourseTeacherIdOrderByUpdatedAtDesc(teacher.getId())
                    .stream()
                    .map(GradeResponse::fromEntity)
                    .toList();
        }

        return gradeRepository.findAllByOrderByUpdatedAtDesc().stream()
                .map(GradeResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<GradeResponse> findByStudentId(Long studentId, UserPrincipal principal) {
        if (principal.getRole() == Role.STUDENT) {
            Student currentStudent =
                    studentRepository
                            .findByUserId(principal.getId())
                            .orElseThrow(
                                    () ->
                                            new AccessDeniedException(
                                                    "No tienes un perfil de estudiante vinculado"));
            if (!currentStudent.getId().equals(studentId)) {
                throw new AccessDeniedException("Solo puedes consultar tus propias calificaciones");
            }
        } else if (principal.getRole() != Role.ADMIN) {
            throw new AccessDeniedException(
                    "No tienes permisos para consultar el historial de otro estudiante");
        }

        return gradeRepository.findByStudentIdOrderByUpdatedAtDesc(studentId).stream()
                .map(GradeResponse::fromEntity)
                .toList();
    }

    @Transactional
    public GradeResponse recordGrade(GradeRequest request, UserPrincipal principal) {
        if (principal.getRole() != Role.TEACHER) {
            throw new AccessDeniedException("Solo los docentes pueden registrar calificaciones");
        }

        Teacher teacher =
                teacherRepository
                        .findByUserId(principal.getId())
                        .orElseThrow(
                                () ->
                                        new AccessDeniedException(
                                                "No tienes un perfil de docente vinculado"));

        Course course =
                courseRepository
                        .findById(request.courseId())
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Curso no encontrado con ID "
                                                        + request.courseId()));

        if (course.getTeacher() == null || !course.getTeacher().getId().equals(teacher.getId())) {
            throw new AccessDeniedException(
                    "Solo puedes registrar calificaciones en cursos asignados a ti");
        }

        Student student =
                studentRepository
                        .findById(request.studentId())
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Estudiante no encontrado con ID "
                                                        + request.studentId()));

        if (!enrollmentRepository.existsByStudentIdAndCourseId(student.getId(), course.getId())) {
            throw new IllegalArgumentException(
                    "El estudiante no está matriculado en el curso seleccionado");
        }

        String term = request.academicTerm().trim();
        Grade grade =
                gradeRepository
                        .findByStudentIdAndCourseIdAndAcademicTerm(
                                student.getId(), course.getId(), term)
                        .orElseGet(Grade::new);

        grade.setStudent(student);
        grade.setCourse(course);
        grade.setRecordedBy(teacher);
        grade.setAcademicTerm(term);
        grade.setScore(request.score());
        grade.setObservations(
                request.observations() == null || request.observations().isBlank()
                        ? null
                        : request.observations().trim());

        return GradeResponse.fromEntity(gradeRepository.save(grade));
    }
}
