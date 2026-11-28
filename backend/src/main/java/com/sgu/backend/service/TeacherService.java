package com.sgu.backend.service;

import com.sgu.backend.dto.request.TeacherRequest;
import com.sgu.backend.dto.response.TeacherResponse;
import com.sgu.backend.entity.Teacher;
import com.sgu.backend.exception.DuplicateResourceException;
import com.sgu.backend.exception.ResourceNotFoundException;
import com.sgu.backend.repository.TeacherRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TeacherService {

    private final TeacherRepository teacherRepository;

    public TeacherService(TeacherRepository teacherRepository) {
        this.teacherRepository = teacherRepository;
    }

    @Transactional(readOnly = true)
    public List<TeacherResponse> findAll() {
        return teacherRepository.findAllByOrderByIdDesc().stream()
                .map(TeacherResponse::fromEntity)
                .toList();
    }

    @Transactional
    public TeacherResponse create(TeacherRequest request) {
        String code = request.teacherCode().trim();
        String email = request.email().trim().toLowerCase();

        if (teacherRepository.existsByTeacherCodeIgnoreCase(code)) {
            throw new DuplicateResourceException("Ya existe un docente con el código " + code);
        }
        if (teacherRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("Ya existe un docente con el correo " + email);
        }

        Teacher teacher = new Teacher();
        applyRequest(teacher, request, code, email);
        return TeacherResponse.fromEntity(teacherRepository.save(teacher));
    }

    @Transactional
    public TeacherResponse update(Long id, TeacherRequest request) {
        Teacher teacher =
                teacherRepository
                        .findById(id)
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Docente no encontrado con ID " + id));

        String code = request.teacherCode().trim();
        String email = request.email().trim().toLowerCase();

        if (teacherRepository.existsByTeacherCodeIgnoreCaseAndIdNot(code, id)) {
            throw new DuplicateResourceException("Ya existe otro docente con el código " + code);
        }
        if (teacherRepository.existsByEmailIgnoreCaseAndIdNot(email, id)) {
            throw new DuplicateResourceException("Ya existe otro docente con el correo " + email);
        }

        applyRequest(teacher, request, code, email);
        return TeacherResponse.fromEntity(teacherRepository.save(teacher));
    }

    @Transactional
    public void delete(Long id) {
        if (!teacherRepository.existsById(id)) {
            throw new ResourceNotFoundException("Docente no encontrado con ID " + id);
        }
        teacherRepository.deleteById(id);
    }

    private void applyRequest(Teacher teacher, TeacherRequest request, String code, String email) {
        teacher.setTeacherCode(code);
        teacher.setFirstName(request.firstName().trim());
        teacher.setLastName(request.lastName().trim());
        teacher.setEmail(email);
        teacher.setDepartment(request.department().trim());
        teacher.setSpecialty(
                request.specialty() == null || request.specialty().isBlank()
                        ? null
                        : request.specialty().trim());
        teacher.setActive(request.active() == null || request.active());
    }
}
