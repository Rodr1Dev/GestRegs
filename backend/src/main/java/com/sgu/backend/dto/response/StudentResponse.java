package com.sgu.backend.dto.response;

import com.sgu.backend.entity.Student;
import java.time.OffsetDateTime;

public record StudentResponse(
        Long id,
        String studentCode,
        String firstName,
        String lastName,
        String fullName,
        String email,
        String career,
        String phone,
        boolean active,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt) {

    public static StudentResponse fromEntity(Student student) {
        return new StudentResponse(
                student.getId(),
                student.getStudentCode(),
                student.getFirstName(),
                student.getLastName(),
                student.getFirstName() + " " + student.getLastName(),
                student.getEmail(),
                student.getCareer(),
                student.getPhone(),
                student.isActive(),
                student.getCreatedAt(),
                student.getUpdatedAt());
    }
}
