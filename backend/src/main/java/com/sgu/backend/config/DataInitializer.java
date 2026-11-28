package com.sgu.backend.config;

import com.sgu.backend.entity.AppUser;
import com.sgu.backend.entity.Course;
import com.sgu.backend.entity.Enrollment;
import com.sgu.backend.entity.Grade;
import com.sgu.backend.entity.Role;
import com.sgu.backend.entity.Student;
import com.sgu.backend.entity.Teacher;
import com.sgu.backend.repository.AppUserRepository;
import com.sgu.backend.repository.CourseRepository;
import com.sgu.backend.repository.EnrollmentRepository;
import com.sgu.backend.repository.GradeRepository;
import com.sgu.backend.repository.StudentRepository;
import com.sgu.backend.repository.TeacherRepository;
import java.math.BigDecimal;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Seeds initial demo accounts and academic sample data for local evaluation only when enabled via
 * configuration and when records do not already exist.
 */
@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true")
public class DataInitializer implements ApplicationRunner {

    private final AppUserRepository userRepository;
    private final TeacherRepository teacherRepository;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final GradeRepository gradeRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            AppUserRepository userRepository,
            TeacherRepository teacherRepository,
            StudentRepository studentRepository,
            CourseRepository courseRepository,
            EnrollmentRepository enrollmentRepository,
            GradeRepository gradeRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.teacherRepository = teacherRepository;
        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.gradeRepository = gradeRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        seedUser("admin@unmsm.edu.pe", "Admin123!", "Administradora SGU", Role.ADMIN);
        AppUser teacherUser =
                seedUser("docente@unmsm.edu.pe", "Docente123!", "Carlos Paredes", Role.TEACHER);
        AppUser studentUser =
                seedUser(
                        "estudiante@unmsm.edu.pe",
                        "Estudiante123!",
                        "Lucía Fernández",
                        Role.STUDENT);

        Teacher carlos =
                seedTeacher(
                        "TCH-2026-001",
                        "Carlos",
                        "Paredes",
                        "docente@unmsm.edu.pe",
                        "Departamento de Ingeniería de Sistemas",
                        "Arquitectura de Software",
                        teacherUser);
        seedTeacher(
                "TCH-2026-002",
                "Elena",
                "Morales",
                "elena.morales@unmsm.edu.pe",
                "Departamento de Ciencias",
                "Ciencia de Datos",
                null);

        Student lucia =
                seedStudent(
                        "STU-2026-001",
                        "Lucía",
                        "Fernández",
                        "estudiante@unmsm.edu.pe",
                        "Ingeniería de Sistemas",
                        "987654321",
                        studentUser);
        Student mateo =
                seedStudent(
                        "STU-2026-002",
                        "Mateo",
                        "Quispe",
                        "mateo.quispe@unmsm.edu.pe",
                        "Ingeniería de Sistemas",
                        "987112233",
                        null);
        Student sofia =
                seedStudent(
                        "STU-2026-003",
                        "Sofía",
                        "Herrera",
                        "sofia.herrera@unmsm.edu.pe",
                        "Ingeniería Industrial",
                        "987445566",
                        null);

        Course cs201 = seedCourse("CS-201", "Arquitectura Web", 4, "2026-II", carlos);
        Course cs202 = seedCourse("CS-202", "Base de Datos II", 4, "2026-II", carlos);

        seedEnrollment(lucia, cs201);
        seedEnrollment(lucia, cs202);
        seedEnrollment(mateo, cs201);
        seedEnrollment(mateo, cs202);
        seedEnrollment(sofia, cs201);

        seedGrade(
                lucia,
                cs201,
                carlos,
                "2026-II",
                new BigDecimal("17.50"),
                "Desempeño sobresaliente en la evaluación parcial");
    }

    private AppUser seedUser(String email, String rawPassword, String fullName, Role role) {
        return userRepository
                .findByEmailIgnoreCase(email)
                .orElseGet(
                        () -> {
                            AppUser user = new AppUser();
                            user.setEmail(email);
                            user.setPasswordHash(passwordEncoder.encode(rawPassword));
                            user.setFullName(fullName);
                            user.setRole(role);
                            user.setActive(true);
                            return userRepository.save(user);
                        });
    }

    private Teacher seedTeacher(
            String teacherCode,
            String firstName,
            String lastName,
            String email,
            String department,
            String specialty,
            AppUser user) {
        return teacherRepository
                .findByTeacherCodeIgnoreCase(teacherCode)
                .orElseGet(
                        () -> {
                            Teacher teacher = new Teacher();
                            teacher.setTeacherCode(teacherCode);
                            teacher.setFirstName(firstName);
                            teacher.setLastName(lastName);
                            teacher.setEmail(email);
                            teacher.setDepartment(department);
                            teacher.setSpecialty(specialty);
                            teacher.setActive(true);
                            teacher.setUser(user);
                            return teacherRepository.save(teacher);
                        });
    }

    private Student seedStudent(
            String studentCode,
            String firstName,
            String lastName,
            String email,
            String career,
            String phone,
            AppUser user) {
        return studentRepository
                .findByStudentCodeIgnoreCase(studentCode)
                .orElseGet(
                        () -> {
                            Student student = new Student();
                            student.setStudentCode(studentCode);
                            student.setFirstName(firstName);
                            student.setLastName(lastName);
                            student.setEmail(email);
                            student.setCareer(career);
                            student.setPhone(phone);
                            student.setActive(true);
                            student.setUser(user);
                            return studentRepository.save(student);
                        });
    }

    private Course seedCourse(
            String courseCode, String name, int credits, String academicTerm, Teacher teacher) {
        return courseRepository
                .findByCourseCodeIgnoreCase(courseCode)
                .orElseGet(
                        () -> {
                            Course course = new Course();
                            course.setCourseCode(courseCode);
                            course.setName(name);
                            course.setCredits(credits);
                            course.setAcademicTerm(academicTerm);
                            course.setTeacher(teacher);
                            return courseRepository.save(course);
                        });
    }

    private void seedEnrollment(Student student, Course course) {
        if (enrollmentRepository.existsByStudentIdAndCourseId(student.getId(), course.getId())) {
            return;
        }
        Enrollment enrollment = new Enrollment();
        enrollment.setStudent(student);
        enrollment.setCourse(course);
        enrollmentRepository.save(enrollment);
    }

    private void seedGrade(
            Student student,
            Course course,
            Teacher recordedBy,
            String academicTerm,
            BigDecimal score,
            String observations) {
        if (gradeRepository
                .findByStudentIdAndCourseIdAndAcademicTerm(
                        student.getId(), course.getId(), academicTerm)
                .isPresent()) {
            return;
        }
        Grade grade = new Grade();
        grade.setStudent(student);
        grade.setCourse(course);
        grade.setRecordedBy(recordedBy);
        grade.setAcademicTerm(academicTerm);
        grade.setScore(score);
        grade.setObservations(observations);
        gradeRepository.save(grade);
    }
}
