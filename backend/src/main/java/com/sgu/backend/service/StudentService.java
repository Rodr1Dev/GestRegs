package com.sgu.backend.service;

import com.sgu.backend.dto.request.StudentRequest;
import com.sgu.backend.dto.response.StudentResponse;
import com.sgu.backend.entity.Student;
import com.sgu.backend.exception.DuplicateResourceException;
import com.sgu.backend.exception.ResourceNotFoundException;
import com.sgu.backend.repository.StudentRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> findAll(String search) {
        List<Student> students =
                (search == null || search.isBlank())
                        ? studentRepository.findAllByOrderByIdDesc()
                        : studentRepository.searchByTerm(search.trim());
        return students.stream().map(StudentResponse::fromEntity).toList();
    }

    @Transactional(readOnly = true)
    public StudentResponse findById(Long id) {
        Student student =
                studentRepository
                        .findById(id)
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Estudiante no encontrado con ID " + id));
        return StudentResponse.fromEntity(student);
    }

    @Transactional
    public StudentResponse create(StudentRequest request) {
        String normalizedCode = request.studentCode().trim();
        String normalizedEmail = request.email().trim().toLowerCase();

        if (studentRepository.existsByStudentCodeIgnoreCase(normalizedCode)) {
            throw new DuplicateResourceException(
                    "Ya existe un estudiante con el código " + normalizedCode);
        }
        if (studentRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new DuplicateResourceException(
                    "Ya existe un estudiante con el correo " + normalizedEmail);
        }

        Student student = new Student();
        applyRequest(student, request, normalizedCode, normalizedEmail);
        Student saved = studentRepository.save(student);
        return StudentResponse.fromEntity(saved);
    }

    @Transactional
    public StudentResponse update(Long id, StudentRequest request) {
        Student student =
                studentRepository
                        .findById(id)
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Estudiante no encontrado con ID " + id));

        String normalizedCode = request.studentCode().trim();
        String normalizedEmail = request.email().trim().toLowerCase();

        if (studentRepository.existsByStudentCodeIgnoreCaseAndIdNot(normalizedCode, id)) {
            throw new DuplicateResourceException(
                    "Ya existe otro estudiante con el código " + normalizedCode);
        }
        if (studentRepository.existsByEmailIgnoreCaseAndIdNot(normalizedEmail, id)) {
            throw new DuplicateResourceException(
                    "Ya existe otro estudiante con el correo " + normalizedEmail);
        }

        applyRequest(student, request, normalizedCode, normalizedEmail);
        Student updated = studentRepository.save(student);
        return StudentResponse.fromEntity(updated);
    }

    @Transactional
    public void delete(Long id) {
        if (!studentRepository.existsById(id)) {
            throw new ResourceNotFoundException("Estudiante no encontrado con ID " + id);
        }
        studentRepository.deleteById(id);
    }

    private void applyRequest(
            Student student,
            StudentRequest request,
            String normalizedCode,
            String normalizedEmail) {
        student.setStudentCode(normalizedCode);
        student.setFirstName(request.firstName().trim());
        student.setLastName(request.lastName().trim());
        student.setEmail(normalizedEmail);
        student.setCareer(request.career().trim());
        student.setPhone(
                request.phone() == null || request.phone().isBlank()
                        ? null
                        : request.phone().trim());
        student.setActive(request.active() == null || request.active());
    }
}
