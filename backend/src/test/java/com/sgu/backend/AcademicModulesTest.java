package com.sgu.backend;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sgu.backend.dto.request.CourseRequest;
import com.sgu.backend.dto.request.EnrollmentRequest;
import com.sgu.backend.dto.request.GradeRequest;
import com.sgu.backend.dto.request.LoginRequest;
import com.sgu.backend.dto.request.TeacherRequest;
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
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AcademicModulesTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private PasswordEncoder passwordEncoder;

    @Autowired private AppUserRepository userRepository;
    @Autowired private TeacherRepository teacherRepository;
    @Autowired private StudentRepository studentRepository;
    @Autowired private CourseRepository courseRepository;
    @Autowired private EnrollmentRepository enrollmentRepository;
    @Autowired private GradeRepository gradeRepository;

    private Teacher assignedTeacher;
    private Teacher otherTeacher;
    private Student linkedStudent;
    private Student otherStudent;
    private Course assignedCourse;
    private Course otherCourse;

    @BeforeEach
    void setUp() {
        cleanAll();

        createUser("admin@unmsm.edu.pe", "Admin123!", "Administradora SGU", Role.ADMIN);
        AppUser teacherUser =
                createUser("docente@unmsm.edu.pe", "Docente123!", "Carlos Paredes", Role.TEACHER);
        AppUser studentUser =
                createUser(
                        "estudiante@unmsm.edu.pe",
                        "Estudiante123!",
                        "Lucía Fernández",
                        Role.STUDENT);

        assignedTeacher =
                createTeacher(
                        "TCH-2026-001",
                        "Carlos",
                        "Paredes",
                        "docente@unmsm.edu.pe",
                        "Departamento de Ingeniería de Sistemas",
                        teacherUser);
        otherTeacher =
                createTeacher(
                        "TCH-2026-002",
                        "Elena",
                        "Morales",
                        "elena.morales@unmsm.edu.pe",
                        "Departamento de Ciencias",
                        null);

        linkedStudent =
                createStudent(
                        "STU-2026-001",
                        "Lucía",
                        "Fernández",
                        "estudiante@unmsm.edu.pe",
                        "Ingeniería de Sistemas",
                        studentUser);
        otherStudent =
                createStudent(
                        "STU-2026-002",
                        "Mateo",
                        "Quispe",
                        "mateo.quispe@unmsm.edu.pe",
                        "Ingeniería de Sistemas",
                        null);

        assignedCourse = createCourse("CS-201", "Arquitectura Web", 4, "2026-II", assignedTeacher);
        otherCourse = createCourse("MAT-101", "Cálculo II", 4, "2026-II", otherTeacher);

        enroll(linkedStudent, assignedCourse);
        enroll(otherStudent, assignedCourse);
    }

    @AfterEach
    void tearDown() {
        cleanAll();
    }

    private void cleanAll() {
        gradeRepository.deleteAll();
        enrollmentRepository.deleteAll();
        courseRepository.deleteAll();
        studentRepository.deleteAll();
        teacherRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void adminCrudForTeachersCoursesAndEnrollmentWorks() throws Exception {
        MockHttpSession adminSession = login("admin@unmsm.edu.pe", "Admin123!");

        TeacherRequest createTeacherReq =
                new TeacherRequest(
                        "TCH-2026-099",
                        "Roberto",
                        "Salazar",
                        "roberto.salazar@unmsm.edu.pe",
                        "Departamento de Electrónica",
                        "Sistemas Embebidos",
                        true);

        MvcResult createdTeacher =
                mockMvc.perform(
                                post("/api/teachers")
                                        .session(adminSession)
                                        .with(csrf())
                                        .contentType(MediaType.APPLICATION_JSON)
                                        .content(objectMapper.writeValueAsString(createTeacherReq)))
                        .andExpect(status().isCreated())
                        .andExpect(jsonPath("$.teacherCode").value("TCH-2026-099"))
                        .andExpect(jsonPath("$.fullName").value("Roberto Salazar"))
                        .andReturn();

        Long teacherId =
                objectMapper
                        .readTree(createdTeacher.getResponse().getContentAsString())
                        .get("id")
                        .asLong();

        mockMvc.perform(get("/api/teachers").session(adminSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(3)));

        TeacherRequest updateTeacherReq =
                new TeacherRequest(
                        "TCH-2026-099",
                        "Roberto",
                        "Salazar Vega",
                        "roberto.salazar@unmsm.edu.pe",
                        "Departamento de Electrónica",
                        "IoT Industrial",
                        true);

        mockMvc.perform(
                        put("/api/teachers/" + teacherId)
                                .session(adminSession)
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(updateTeacherReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.specialty").value("IoT Industrial"));

        CourseRequest createCourseReq =
                new CourseRequest("EL-301", "Microcontroladores", 3, "2026-II", teacherId);

        MvcResult createdCourse =
                mockMvc.perform(
                                post("/api/courses")
                                        .session(adminSession)
                                        .with(csrf())
                                        .contentType(MediaType.APPLICATION_JSON)
                                        .content(objectMapper.writeValueAsString(createCourseReq)))
                        .andExpect(status().isCreated())
                        .andExpect(jsonPath("$.courseCode").value("EL-301"))
                        .andExpect(jsonPath("$.teacherId").value(teacherId))
                        .andReturn();

        Long courseId =
                objectMapper
                        .readTree(createdCourse.getResponse().getContentAsString())
                        .get("id")
                        .asLong();

        CourseRequest updateCourseReq =
                new CourseRequest(
                        "EL-301", "Microcontroladores Avanzados", 4, "2026-II", teacherId);

        mockMvc.perform(
                        put("/api/courses/" + courseId)
                                .session(adminSession)
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(updateCourseReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Microcontroladores Avanzados"))
                .andExpect(jsonPath("$.credits").value(4));

        mockMvc.perform(
                        post("/api/courses/" + courseId + "/enrollments")
                                .session(adminSession)
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(
                                        objectMapper.writeValueAsString(
                                                new EnrollmentRequest(linkedStudent.getId()))))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/courses/" + courseId + "/students").session(adminSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].studentCode").value("STU-2026-001"));

        mockMvc.perform(
                        delete("/api/courses/" + courseId + "/enrollments/" + linkedStudent.getId())
                                .session(adminSession)
                                .with(csrf()))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/courses/" + courseId + "/students").session(adminSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));

        mockMvc.perform(delete("/api/courses/" + courseId).session(adminSession).with(csrf()))
                .andExpect(status().isNoContent());

        mockMvc.perform(delete("/api/teachers/" + teacherId).session(adminSession).with(csrf()))
                .andExpect(status().isNoContent());
    }

    @Test
    void teacherSeesAssignedCoursesRecordsGradeAndGets403OnAdminEndpoints() throws Exception {
        MockHttpSession teacherSession = login("docente@unmsm.edu.pe", "Docente123!");

        mockMvc.perform(get("/api/courses").session(teacherSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].courseCode").value("CS-201"));

        mockMvc.perform(
                        get("/api/courses/" + assignedCourse.getId() + "/students")
                                .session(teacherSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));

        mockMvc.perform(
                        get("/api/courses/" + otherCourse.getId() + "/students")
                                .session(teacherSession))
                .andExpect(status().isForbidden());

        GradeRequest validGrade =
                new GradeRequest(
                        linkedStudent.getId(),
                        assignedCourse.getId(),
                        "2026-II",
                        new BigDecimal("18.50"),
                        "Buen proyecto final");

        mockMvc.perform(
                        post("/api/grades")
                                .session(teacherSession)
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(validGrade)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.score").value(18.5))
                .andExpect(jsonPath("$.courseCode").value("CS-201"));

        GradeRequest outOfRangeGrade =
                new GradeRequest(
                        linkedStudent.getId(),
                        assignedCourse.getId(),
                        "2026-II",
                        new BigDecimal("21.00"),
                        "Inválida");

        mockMvc.perform(
                        post("/api/grades")
                                .session(teacherSession)
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(outOfRangeGrade)))
                .andExpect(status().isBadRequest());

        CourseRequest newCourse =
                new CourseRequest("CS-999", "Compiladores", 4, "2026-II", assignedTeacher.getId());

        mockMvc.perform(
                        post("/api/courses")
                                .session(teacherSession)
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(newCourse)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/teachers").session(teacherSession))
                .andExpect(status().isForbidden());

        TeacherRequest newTeacher =
                new TeacherRequest(
                        "TCH-2026-500",
                        "Luis",
                        "Campos",
                        "luis.campos@unmsm.edu.pe",
                        "Departamento de Ciencias",
                        null,
                        true);

        mockMvc.perform(
                        post("/api/teachers")
                                .session(teacherSession)
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(newTeacher)))
                .andExpect(status().isForbidden());
    }

    @Test
    void studentSeesEnrolledCoursesOwnGradesAndGets403OnForbiddenActions() throws Exception {
        createGrade(
                linkedStudent, assignedCourse, assignedTeacher, "2026-II", new BigDecimal("17.50"));
        createGrade(
                otherStudent, assignedCourse, assignedTeacher, "2026-II", new BigDecimal("15.00"));

        MockHttpSession studentSession = login("estudiante@unmsm.edu.pe", "Estudiante123!");

        mockMvc.perform(get("/api/courses").session(studentSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].courseCode").value("CS-201"));

        mockMvc.perform(get("/api/grades").session(studentSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].score").value(17.5));

        mockMvc.perform(get("/api/grades/student/" + linkedStudent.getId()).session(studentSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        mockMvc.perform(get("/api/grades/student/" + otherStudent.getId()).session(studentSession))
                .andExpect(status().isForbidden());

        GradeRequest forbiddenGrade =
                new GradeRequest(
                        linkedStudent.getId(),
                        assignedCourse.getId(),
                        "2026-II",
                        new BigDecimal("20.00"),
                        null);

        mockMvc.perform(
                        post("/api/grades")
                                .session(studentSession)
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(forbiddenGrade)))
                .andExpect(status().isForbidden());
    }

    @Test
    void dashboardSummaryReturnsAccurateCounts() throws Exception {
        createGrade(
                linkedStudent, assignedCourse, assignedTeacher, "2026-II", new BigDecimal("18.00"));
        createGrade(
                otherStudent, assignedCourse, assignedTeacher, "2026-II", new BigDecimal("16.00"));

        MockHttpSession adminSession = login("admin@unmsm.edu.pe", "Admin123!");
        mockMvc.perform(get("/api/dashboard/summary").session(adminSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalStudents").value(2))
                .andExpect(jsonPath("$.totalTeachers").value(2))
                .andExpect(jsonPath("$.totalCourses").value(2))
                .andExpect(jsonPath("$.totalGrades").value(2))
                .andExpect(jsonPath("$.averageScore").value(17.0));

        MockHttpSession teacherSession = login("docente@unmsm.edu.pe", "Docente123!");
        mockMvc.perform(get("/api/dashboard/summary").session(teacherSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalStudents").value(2))
                .andExpect(jsonPath("$.totalTeachers").value(1))
                .andExpect(jsonPath("$.totalCourses").value(1))
                .andExpect(jsonPath("$.totalGrades").value(2))
                .andExpect(jsonPath("$.averageScore").value(17.0));

        MockHttpSession studentSession = login("estudiante@unmsm.edu.pe", "Estudiante123!");
        mockMvc.perform(get("/api/dashboard/summary").session(studentSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalStudents").value(1))
                .andExpect(jsonPath("$.totalTeachers").value(0))
                .andExpect(jsonPath("$.totalCourses").value(1))
                .andExpect(jsonPath("$.totalGrades").value(1))
                .andExpect(jsonPath("$.averageScore").value(18.0));
    }

    private MockHttpSession login(String email, String password) throws Exception {
        LoginRequest req = new LoginRequest(email, password);
        MvcResult result =
                mockMvc.perform(
                                post("/api/auth/login")
                                        .contentType(MediaType.APPLICATION_JSON)
                                        .content(objectMapper.writeValueAsString(req)))
                        .andExpect(status().isOk())
                        .andReturn();
        return (MockHttpSession) result.getRequest().getSession(false);
    }

    private AppUser createUser(String email, String rawPassword, String fullName, Role role) {
        AppUser user = new AppUser();
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        user.setFullName(fullName);
        user.setRole(role);
        user.setActive(true);
        return userRepository.save(user);
    }

    private Teacher createTeacher(
            String code,
            String firstName,
            String lastName,
            String email,
            String department,
            AppUser user) {
        Teacher teacher = new Teacher();
        teacher.setTeacherCode(code);
        teacher.setFirstName(firstName);
        teacher.setLastName(lastName);
        teacher.setEmail(email);
        teacher.setDepartment(department);
        teacher.setActive(true);
        teacher.setUser(user);
        return teacherRepository.save(teacher);
    }

    private Student createStudent(
            String code,
            String firstName,
            String lastName,
            String email,
            String career,
            AppUser user) {
        Student student = new Student();
        student.setStudentCode(code);
        student.setFirstName(firstName);
        student.setLastName(lastName);
        student.setEmail(email);
        student.setCareer(career);
        student.setActive(true);
        student.setUser(user);
        return studentRepository.save(student);
    }

    private Course createCourse(
            String code, String name, int credits, String term, Teacher teacher) {
        Course course = new Course();
        course.setCourseCode(code);
        course.setName(name);
        course.setCredits(credits);
        course.setAcademicTerm(term);
        course.setTeacher(teacher);
        return courseRepository.save(course);
    }

    private void enroll(Student student, Course course) {
        Enrollment enrollment = new Enrollment();
        enrollment.setStudent(student);
        enrollment.setCourse(course);
        enrollmentRepository.save(enrollment);
    }

    private void createGrade(
            Student student, Course course, Teacher teacher, String term, BigDecimal score) {
        Grade grade = new Grade();
        grade.setStudent(student);
        grade.setCourse(course);
        grade.setRecordedBy(teacher);
        grade.setAcademicTerm(term);
        grade.setScore(score);
        gradeRepository.save(grade);
    }
}
