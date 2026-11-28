package com.sgu.backend.service;

import com.sgu.backend.dto.request.CourseRequest;
import com.sgu.backend.dto.response.CourseResponse;
import com.sgu.backend.dto.response.StudentResponse;
import com.sgu.backend.entity.Course;
import com.sgu.backend.entity.Enrollment;
import com.sgu.backend.entity.Role;
import com.sgu.backend.entity.Student;
import com.sgu.backend.entity.Teacher;
import com.sgu.backend.exception.DuplicateResourceException;
import com.sgu.backend.exception.ResourceNotFoundException;
import com.sgu.backend.repository.CourseRepository;
import com.sgu.backend.repository.EnrollmentRepository;
import com.sgu.backend.repository.StudentRepository;
import com.sgu.backend.repository.TeacherRepository;
import com.sgu.backend.security.UserPrincipal;
import java.util.List;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final TeacherRepository teacherRepository;
    private final StudentRepository studentRepository;
    private final EnrollmentRepository enrollmentRepository;

    public CourseService(
            CourseRepository courseRepository,
            TeacherRepository teacherRepository,
            StudentRepository studentRepository,
            EnrollmentRepository enrollmentRepository) {
        this.courseRepository = courseRepository;
        this.teacherRepository = teacherRepository;
        this.studentRepository = studentRepository;
        this.enrollmentRepository = enrollmentRepository;
    }

    @Transactional(readOnly = true)
    public List<CourseResponse> findForUser(UserPrincipal principal) {
        if (principal.getRole() == Role.ADMIN) {
            return courseRepository.findAllByOrderByIdDesc().stream()
                    .map(this::toResponse)
                    .toList();
        }
        if (principal.getRole() == Role.TEACHER) {
            return teacherRepository
                    .findByUserId(principal.getId())
                    .map(
                            teacher ->
                                    courseRepository
                                            .findByTeacherIdOrderByIdDesc(teacher.getId())
                                            .stream()
                                            .map(this::toResponse)
                                            .toList())
                    .orElseGet(List::of);
        }
        return studentRepository
                .findByUserId(principal.getId())
                .map(
                        student ->
                                enrollmentRepository
                                        .findByStudentIdOrderByEnrolledAtDesc(student.getId())
                                        .stream()
                                        .map(Enrollment::getCourse)
                                        .map(this::toResponse)
                                        .toList())
                .orElseGet(List::of);
    }

    @Transactional
    public CourseResponse create(CourseRequest request) {
        String code = request.courseCode().trim();
        if (courseRepository.existsByCourseCodeIgnoreCase(code)) {
            throw new DuplicateResourceException("Ya existe un curso con el código " + code);
        }

        Course course = new Course();
        applyRequest(course, request, code);
        return toResponse(courseRepository.save(course));
    }

    @Transactional
    public CourseResponse update(Long id, CourseRequest request) {
        Course course =
                courseRepository
                        .findById(id)
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Curso no encontrado con ID " + id));

        String code = request.courseCode().trim();
        if (courseRepository.existsByCourseCodeIgnoreCaseAndIdNot(code, id)) {
            throw new DuplicateResourceException("Ya existe otro curso con el código " + code);
        }

        applyRequest(course, request, code);
        return toResponse(courseRepository.save(course));
    }

    @Transactional
    public void delete(Long id) {
        if (!courseRepository.existsById(id)) {
            throw new ResourceNotFoundException("Curso no encontrado con ID " + id);
        }
        courseRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> listEnrolledStudents(Long courseId, UserPrincipal principal) {
        Course course =
                courseRepository
                        .findById(courseId)
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Curso no encontrado con ID " + courseId));

        if (principal.getRole() == Role.TEACHER) {
            Teacher teacher =
                    teacherRepository
                            .findByUserId(principal.getId())
                            .orElseThrow(
                                    () ->
                                            new AccessDeniedException(
                                                    "No tienes un perfil de docente asignado"));
            if (course.getTeacher() == null
                    || !course.getTeacher().getId().equals(teacher.getId())) {
                throw new AccessDeniedException(
                        "No tienes permiso para consultar los estudiantes de este curso");
            }
        } else if (principal.getRole() != Role.ADMIN) {
            throw new AccessDeniedException(
                    "No tienes permiso para consultar la lista de matrícula");
        }

        return enrollmentRepository.findByCourseIdOrderByEnrolledAtAsc(courseId).stream()
                .map(enrollment -> StudentResponse.fromEntity(enrollment.getStudent()))
                .toList();
    }

    @Transactional
    public void enrollStudent(Long courseId, Long studentId) {
        Course course =
                courseRepository
                        .findById(courseId)
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Curso no encontrado con ID " + courseId));
        Student student =
                studentRepository
                        .findById(studentId)
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Estudiante no encontrado con ID " + studentId));

        if (enrollmentRepository.existsByStudentIdAndCourseId(studentId, courseId)) {
            throw new DuplicateResourceException(
                    "El estudiante ya se encuentra matriculado en este curso");
        }

        Enrollment enrollment = new Enrollment();
        enrollment.setCourse(course);
        enrollment.setStudent(student);
        enrollmentRepository.save(enrollment);
    }

    @Transactional
    public void unenrollStudent(Long courseId, Long studentId) {
        Enrollment enrollment =
                enrollmentRepository
                        .findByStudentIdAndCourseId(studentId, courseId)
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "No se encontró la matrícula indicada"));
        enrollmentRepository.delete(enrollment);
    }

    private void applyRequest(Course course, CourseRequest request, String code) {
        course.setCourseCode(code);
        course.setName(request.name().trim());
        course.setCredits(request.credits());
        course.setAcademicTerm(request.academicTerm().trim());

        if (request.teacherId() != null) {
            Teacher teacher =
                    teacherRepository
                            .findById(request.teacherId())
                            .orElseThrow(
                                    () ->
                                            new ResourceNotFoundException(
                                                    "Docente no encontrado con ID "
                                                            + request.teacherId()));
            course.setTeacher(teacher);
        } else {
            course.setTeacher(null);
        }
    }

    private CourseResponse toResponse(Course course) {
        long count = enrollmentRepository.countByCourseId(course.getId());
        return CourseResponse.fromEntity(course, count);
    }
}
