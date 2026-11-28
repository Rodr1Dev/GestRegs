package com.sgu.backend.dto.response;

import com.sgu.backend.entity.Teacher;

public record TeacherResponse(
        Long id,
        String teacherCode,
        String firstName,
        String lastName,
        String fullName,
        String email,
        String department,
        String specialty,
        boolean active) {

    public static TeacherResponse fromEntity(Teacher teacher) {
        return new TeacherResponse(
                teacher.getId(),
                teacher.getTeacherCode(),
                teacher.getFirstName(),
                teacher.getLastName(),
                teacher.getFirstName() + " " + teacher.getLastName(),
                teacher.getEmail(),
                teacher.getDepartment(),
                teacher.getSpecialty(),
                teacher.isActive());
    }
}
